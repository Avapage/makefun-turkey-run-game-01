// The screenshot scenes behind ?shot=title|play|caught|escaped. Each one
// plays the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple autopilot, so the frame is what a real game
// looks like and the same seed always gives the same frame.
import { GROUND_Y, PLAYER, STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_HIT, EVENT_OVER } from './world.js';
import {
  SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE,
} from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 24;
const CAUGHT_LIMIT_SECONDS = 120;
const ESCAPED_LIMIT_SECONDS = 400;
const SAMPLE = STEP;

// The pilot looks at the nearest hazard ahead and decides. Jumpable hazards
// (fence, hay, oven) are jumped when their front edge is about one jump
// ahead; a swinging knife is passed only when its blade will be swung
// aside as the turkey crosses, otherwise the turkey eases off to wait.
function ruleAction(world) {
  const s = world.state;
  const t = s.turkey;
  const nose = t.x + PLAYER.width;
  let nearest = null;
  for (const obs of s.obstacles) {
    if (obs.x + obs.w < nose - 10) continue;
    if (obs.x > nose + 420) continue;
    if (!nearest || obs.x < nearest.x) nearest = obs;
  }
  if (!nearest) return { move: 0, jump: false, duck: false };
  const gap = nearest.x - nose;
  if (nearest.kind === 'knife') {
    // A carving knife hangs from a hook and swings, but its blade never
    // reaches above the turkey's jump: jump it like a fence, timed to the
    // blade's leftmost reach rather than the pivot.
    const bladeGap = (nearest.x - 45) - nose;
    const trigger = (s.speed || 250) * 0.3;
    if (t.onGround && bladeGap < trigger && bladeGap > -20) return { move: 0, jump: true, duck: false };
    if (!t.onGround && t.vy > 0 && t.flaps > 0 && bladeGap < 90 && bladeGap > -20) {
      return { move: 0, jump: true, duck: false };
    }
    return { move: 0, jump: false, duck: false };
  }
  if (nearest.kind === 'puddle') return { move: 0, jump: false, duck: false };
  // Jumpable: jump once, from the ground, as the edge comes into range.
  // The trigger scales with speed so the jump arc lands past the hazard
  // at any pace (about 0.3 s of travel ahead of the front edge).
  const trigger = (s.speed || 250) * 0.3;
  if (t.onGround && gap < trigger && gap > -20) return { move: 0, jump: true, duck: false };
  // Mid-air flap: descending onto a hazard with a flap left, flap over it.
  if (!t.onGround && t.vy > 0 && t.flaps > 0 && gap < 110 && gap > -20) {
    return { move: 0, jump: true, duck: false };
  }
  return { move: 0, jump: false, duck: false };
}

const LOOKAHEAD_SECONDS = 0.9;

// Try `first` for one step, then the rule pilot for the rest of the window,
// on a rewound copy of the world. Returns whether the turkey gets hit and
// how far it gets: a jump that lands on the next fence scores a hit here,
// so the pilot waits instead of jumping into it.
function tryAhead(world, first) {
  const snap = world.snapshot();
  let hit = false;
  let events = world.step(STEP, first.move, first.jump, first.duck);
  if (events & (EVENT_HIT | EVENT_OVER)) hit = true;
  const steps = Math.floor(LOOKAHEAD_SECONDS / STEP);
  for (let i = 1; i < steps && !hit; i += 1) {
    const act = ruleAction(world);
    events = world.step(STEP, act.move, act.jump, act.duck);
    if (events & (EVENT_HIT | EVENT_OVER)) hit = true;
  }
  const metres = world.state.metres;
  world.restore(snap);
  return { hit, metres };
}

// The autopilot: the rule pilot, checked by a lookahead whenever a hazard
// is near. When the rule says jump, the jump is only taken when the
// lookahead says it lands safely; otherwise the turkey waits or eases off.
function autopilot(world) {
  const s = world.state;
  const t = s.turkey;
  const nose = t.x + PLAYER.width;
  let hazardNear = false;
  for (const obs of s.obstacles) {
    if (obs.x + obs.w > nose - 10 && obs.x < nose + 340) { hazardNear = true; break; }
  }
  if (!hazardNear) return { move: 0, jump: false, duck: false };
  const rule = ruleAction(world);
  if (!rule.jump) return rule;
  // A mid-air flap is the sim's own escape: take it ungated, since the
  // lookahead's survival already counts on it happening.
  if (!t.onGround) return rule;
  // A ground jump is only taken when the lookahead says it lands safely;
  // otherwise the turkey waits or eases off.
  const jumped = tryAhead(world, { move: 0, jump: true, duck: false });
  if (!jumped.hit) return rule;
  const waited = tryAhead(world, { move: -1, jump: false, duck: false });
  if (!waited.hit && waited.metres >= jumped.metres - 1) return { move: -1, jump: false, duck: false };
  const stood = tryAhead(world, { move: 0, jump: false, duck: false });
  if (!stood.hit) return { move: 0, jump: false, duck: false };
  return rule;
}

// A pilot that never jumps and never ducks: it runs into the farm until
// the farmer catches it. That is the caught scene.
function carelessPilot() {
  return { move: 0, jump: false, duck: false };
}

// Set `world` to the named scene and return the screen to draw over it
// and the best score to show. The world is stepped with the real rules,
// so the frame is a genuine moment of play, not a pose.
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'caught' && name !== 'escaped') {
    // Title: the turkey runs the farm on autopilot in safe mode, so the
    // title frame shows it mid-stride, jumping a fence, unharmed.
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) {
      const act = autopilot(world);
      world.step(STEP, act.move, act.jump, act.duck, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const pilot = name === 'caught' ? carelessPilot : autopilot;
  const limit = name === 'caught' ? CAUGHT_LIMIT_SECONDS
    : name === 'escaped' ? ESCAPED_LIMIT_SECONDS : PLAY_SECONDS;
  let events = 0;
  for (let i = 0; i < limit / STEP; i += 1) {
    const act = pilot(world);
    events = world.step(STEP, act.move, act.jump, act.duck);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
  if (name === 'play' && !world.state.over) {
    // Freeze on a jump: keep playing until the turkey is mid-air over a
    // hazard, so the frame shows the game doing its thing.
    for (let i = 0; i < 6 / STEP; i += 1) {
      const t = world.state.turkey;
      const nose = t.x + PLAYER.width;
      let near = false;
      for (const obs of world.state.obstacles) {
        if (obs.kind !== 'puddle' && obs.x > nose - 20 && obs.x < nose + 120) { near = true; break; }
      }
      // Clearly airborne (30 px above the ground) over a hazard.
      if (!t.onGround && t.y < GROUND_Y - PLAYER.height - 30 && near) break;
      const act = autopilot(world);
      events = world.step(STEP, act.move, act.jump, act.duck);
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
  }
  if (world.state.escaped) return { screen: SCREEN_ESCAPED, best: Math.floor(world.state.metres) };
  if (world.state.over) return { screen: SCREEN_CAUGHT, best: Math.floor(world.state.metres) };
  return { screen: SCREEN_PLAY, best: Math.floor(world.state.metres) };
}

// Exported for headless tests: the same pilot the screenshots use.
export { autopilot };
