// The world: the turkey, the farmer, the hazards and the corn, stepped in
// fixed 1/60 s ticks. No DOM here, so the same code runs in the browser
// and in a headless test. A step returns an event bitmask.
import {
  FARMER, GOAL_METRES, GROUND_Y, LIVES, PLAYER, PX_PER_METRE, SCORE,
  STAGES, TURKEY_X,
} from './config.js';
import { createRandom, pick, range } from './rng.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_STAGE = 16;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_PUDDLE = 'puddle';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';

function obstacleSize(kind) {
  switch (kind) {
    case KIND_FENCE: return { w: 46, h: 52 };
    case KIND_HAY: return { w: 58, h: 58 };
    case KIND_PUDDLE: return { w: 84, h: 16 };
    case KIND_OVEN: return { w: 56, h: 88 };
    case KIND_KNIFE: return { w: 30, h: 96 };
    default: return { w: 40, h: 40 };
  }
}

export function stageAt(metres) {
  let stage = STAGES[0];
  for (const s of STAGES) if (metres >= s.from) stage = s;
  return stage;
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      distance: 0,
      metres: 0,
      score: 0,
      lives: LIVES,
      farmerGap: FARMER.startGap,
      speed: PLAYER.baseSpeed,
      turkey: {
        x: TURKEY_X, y: GROUND_Y - PLAYER.height,
        vy: 0, onGround: true, duck: false, stumble: 0, flaps: 1,
      },
      obstacles: [],
      corn: [],
      time: 0,
      run: 0,
      stageIndex: 0,
      spawnIn: 1.0,
      over: false,
      escaped: false,
      hitFlash: 0,
      gateX: null,
    };
  }

  function reset() {
    Object.assign(state, freshState());
  }

  // Snapshot and restore the whole world (state and the farm generator),
  // so the autopilot can try a move, look ahead, and rewind.
  function snapshot() {
    return { state: structuredClone(state), rng: random.getState() };
  }

  function restore(snap) {
    Object.assign(state, structuredClone(snap.state));
    random.setState(snap.rng);
  }

  function speed() {
    const base = Math.min(
      PLAYER.maxSpeed,
      PLAYER.baseSpeed + state.metres * PLAYER.speedPerMetre,
    );
    return state.turkey.stumble > 0 ? base * PLAYER.stumbleSlow : base;
  }

  function spawnObstacle() {
    const stage = stageAt(state.metres);
    const kind = pick(random, stage.hazards);
    const size = obstacleSize(kind);
    const x = 960 + range(random, 0, 120);
    const obs = { kind, x, y: GROUND_Y - size.h, w: size.w, h: size.h, hit: false };
    if (kind === KIND_KNIFE) {
      obs.swing = range(random, 0, Math.PI * 2);
      obs.swingSpeed = range(random, 1.6, 2.4);
      obs.y = GROUND_Y - 150;
      obs.h = 150;
    }
    if (kind === KIND_PUDDLE) obs.y = GROUND_Y - size.h;
    state.obstacles.push(obs);
    // Corn often arcs over a jumpable hazard, so jumping pays.
    if (kind === KIND_FENCE || kind === KIND_HAY) {
      const n = 3 + Math.floor(random() * 3);
      for (let i = 0; i < n; i += 1) {
        state.corn.push({
          x: x - 30 + i * 30, y: GROUND_Y - 150 + Math.abs(i - (n - 1) / 2) * 26,
          r: 9, taken: false,
        });
      }
    } else if (random() < 0.5) {
      const n = 3;
      for (let i = 0; i < n; i += 1) {
        state.corn.push({ x: x + 100 + i * 34, y: GROUND_Y - 90, r: 9, taken: false });
      }
    }
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function turkeyBox() {
    const t = state.turkey;
    // A forgiving hitbox: the body, not the head or the tail feathers.
    const h = t.duck ? PLAYER.duckHeight : PLAYER.height;
    return { x: t.x + 8, y: t.y + (PLAYER.height - h) + 10, w: PLAYER.width - 16, h: h - 10 };
  }

  function knifeBox(obs) {
    // The blade hangs below the swing pivot; its danger box follows the angle.
    const angle = Math.sin(obs.swing) * 0.55;
    const bladeY = obs.y + 30 + Math.cos(angle) * 60;
    const bladeX = obs.x + obs.w / 2 + Math.sin(angle) * 60 - 8;
    return { x: bladeX, y: bladeY, w: 16, h: 66, angle };
  }

  // One fixed step. `move` is -1 (slow), 0 or 1 (hurry); `jump` and `duck`
  // are the held inputs; `attract` is the title screen's safe mode, where
  // nothing can hit the turkey and the farmer never gains. Returns an
  // event bitmask.
  function step(dt, move, jump, duck, attract = false) {
    if (state.over || state.escaped) return 0;
    let events = 0;
    const t = state.turkey;
    state.time += dt;
    state.run += dt;

    // Vertical physics: a held jump key stretches the jump a little, and
    // the turkey gets one mid-air flap (a second, smaller jump) per leap.
    if (jump && t.onGround) {
      t.vy = PLAYER.jumpVelocity;
      t.onGround = false;
      t.flaps = 1;
    } else if (jump && !t.onGround && t.flaps > 0 && t.vy > -100) {
      t.vy = -950;
      t.flaps -= 1;
    }
    if (!t.onGround) {
      t.vy += PLAYER.gravity * dt * (jump && t.vy < 0 ? 0.82 : 1);
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y - PLAYER.height) {
        t.y = GROUND_Y - PLAYER.height;
        t.vy = 0;
        t.onGround = true;
      }
    }
    t.duck = duck && t.onGround;

    // Forward motion and distance.
    const sp = speed() * (move < 0 ? 0.82 : move > 0 ? 1.1 : 1);
    state.speed = sp;
    state.distance += sp * dt;
    const prevMetres = state.metres;
    state.metres = state.distance / PX_PER_METRE;
    state.score += (state.metres - prevMetres) * SCORE.metre;
    if (state.hitFlash > 0) state.hitFlash -= dt;
    if (t.stumble > 0) t.stumble -= dt;

    // The farmer gains on every stumble and loses ground on clean running.
    state.farmerGap += FARMER.cleanPerMetre * (state.metres - prevMetres) * 4;
    state.farmerGap = Math.min(state.farmerGap, FARMER.startGap + 60);

    // Stage changes.
    const stage = stageAt(state.metres);
    const stageIndex = STAGES.indexOf(stage);
    if (stageIndex !== state.stageIndex) {
      state.stageIndex = stageIndex;
      events |= EVENT_STAGE;
    }

    // Spawning.
    state.spawnIn -= dt;
    if (state.spawnIn <= 0) {
      spawnObstacle();
      const [lo, hi] = stage.spawnEvery;
      state.spawnIn = range(random, lo, hi);
    }

    // Move obstacles and corn with the world.
    for (const obs of state.obstacles) {
      obs.x -= sp * dt;
      if (obs.kind === KIND_KNIFE) obs.swing += obs.swingSpeed * dt;
    }
    for (const c of state.corn) c.x -= sp * dt;
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -80);
    state.corn = state.corn.filter((c) => c.x > -20 && !c.taken);

    // Puddles slow the turkey while it stands in one.
    const box = turkeyBox();
    for (const obs of state.obstacles) {
      if (obs.kind === KIND_PUDDLE && overlaps(box, obs)) {
        state.distance -= sp * dt * 0.35;
        state.metres = state.distance / PX_PER_METRE;
      }
    }

    // Corn pickup.
    for (const c of state.corn) {
      if (!c.taken && Math.abs(c.x - (t.x + PLAYER.width / 2)) < 34
        && Math.abs(c.y - (t.y + PLAYER.height / 2)) < 44) {
        c.taken = true;
        state.score += SCORE.corn;
        state.farmerGap += FARMER.cornPush;
        events |= EVENT_CORN;
      }
    }

    // Hazard hits (once per obstacle). Puddles never cost a life: they only
    // slow the turkey (handled above). In attract mode nothing can hit.
    // Each hazard's danger box is inset a little from its drawing, so a
    // jump that looks clear plays clear.
    for (const obs of state.obstacles) {
      if (obs.hit || obs.kind === KIND_PUDDLE || attract) continue;
      const danger = obs.kind === KIND_KNIFE ? knifeBox(obs) : obs;
      const inset = { x: danger.x + 8, y: danger.y + 6, w: danger.w - 16, h: danger.h - 6 };
      const hitBox = obs.kind === KIND_OVEN
        ? { x: obs.x + 10, y: obs.y + 12, w: obs.w - 20, h: obs.h - 12 }
        : inset;
      if (overlaps(box, hitBox)) {
        obs.hit = true;
        state.lives -= 1;
        state.farmerGap -= FARMER.hitGain;
        state.hitFlash = 0.35;
        t.stumble = 0.7;
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          events |= EVENT_OVER;
          return events;
        }
      }
    }

    // The farmer catches up (never in attract mode).
    if (!attract && state.farmerGap <= 0) {
      state.over = true;
      events |= EVENT_OVER;
      return events;
    }

    // The forest gate: escape!
    if (state.metres >= GOAL_METRES) {
      state.escaped = true;
      state.gateX = TURKEY_X + 320;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  return { state, reset, step, snapshot, restore, stageAt: () => stageAt(state.metres) };
}
