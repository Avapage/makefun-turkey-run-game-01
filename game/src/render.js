// The renderer: paints the world, the HUD and the four screens (title,
// play, paused, caught, escaped) on one canvas. It also owns the menu
// buttons, so mouse clicks can be hit-tested against them.
import { GROUND_Y, LIVES, PLAYER, VIEW } from './config.js';
import {
  drawCorn, drawFarmer, drawFence, drawGate, drawHay, drawKnife, drawOven,
  drawPuddle, drawScenery, drawTurkey,
} from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function button(ctx, x, y, w, h, label, accent) {
  ctx.fillStyle = accent ? '#c0392b' : '#2f5d23';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  return { x, y, w, h, label };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hearts(ctx, lives) {
  for (let i = 0; i < LIVES; i += 1) {
    const x = 24 + i * 34;
    const y = 26;
    ctx.fillStyle = i < lives ? '#c0392b' : 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 12, x, y - 4);
    ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }
}

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');
  let buttons = [];

  function drawWorld(state, stage) {
    drawScenery(ctx, stage, state.distance, state.time);
    // Gate, once the turkey is close to escaping.
    if (state.escaped && state.gateX !== null) {
      drawGate(ctx, state.gateX, GROUND_Y, 170);
    }
    // Corn.
    for (const c of state.corn) {
      if (!c.taken) drawCorn(ctx, c.x, c.y, c.r, state.time);
    }
    // Obstacles.
    for (const obs of state.obstacles) {
      if (obs.kind === 'fence') drawFence(ctx, obs.x, obs.y, obs.w, obs.h);
      else if (obs.kind === 'hay') drawHay(ctx, obs.x, obs.y, obs.w, obs.h);
      else if (obs.kind === 'puddle') drawPuddle(ctx, obs.x, obs.y, obs.w, obs.h, state.time);
      else if (obs.kind === 'oven') drawOven(ctx, obs.x, obs.y, obs.w, obs.h, state.time);
      else if (obs.kind === 'knife') {
        drawKnife(ctx, obs.x, obs.y, obs.w, obs.h, Math.sin(obs.swing) * 0.55);
      }
    }
    // The farmer, trailing behind by the gap (never off the left edge).
    const farmerX = Math.max(8, state.turkey.x - state.farmerGap - 46);
    drawFarmer(ctx, farmerX, GROUND_Y - 78, 46, 78, state.run);
    // The turkey, flashing red just after a hit.
    if (!(state.hitFlash > 0 && Math.floor(state.time * 14) % 2 === 0)) {
      const t = state.turkey;
      drawTurkey(ctx, t.x, t.y, PLAYER.width, PLAYER.height, state.run, t.duck);
    }
  }

  function drawHud(state, stage, best) {
    // Top bar.
    ctx.fillStyle = 'rgba(20,33,61,0.82)';
    ctx.fillRect(0, 0, VIEW.width, 46);
    hearts(ctx, state.lives);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 140, 31);
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(state.metres)} m / 800 m`, VIEW.width / 2, 31);
    ctx.textAlign = 'right';
    ctx.fillText(stage.name, VIEW.width - 24, 31);
    // Farmer gap bar: how close the farmer is.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(24, 54, 220, 10);
    const gapRatio = Math.max(0, Math.min(1, state.farmerGap / 190));
    ctx.fillStyle = gapRatio < 0.3 ? '#c0392b' : '#e8a020';
    ctx.fillRect(24, 54, 220 * gapRatio, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', 24, 78);
    if (best > 0) {
      ctx.textAlign = 'right';
      ctx.font = '13px sans-serif';
      ctx.fillText(`BEST ${best} m`, VIEW.width - 24, 78);
    }
  }

  function drawTitle(state, best) {
    drawWorld(state, { sky: ['#ffd98a', '#fff3cf'], ground: '#c98f4e', grass: '#7fae4c' });
    ctx.fillStyle = 'rgba(20,33,61,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('GOBBLE RUN', VIEW.width / 2, 150);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('The Great Turkey Escape', VIEW.width / 2, 192);
    ctx.font = '17px sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW.width / 2, 226);
    ctx.fillText('Jump the fences, dodge the oven and the carving knife,', VIEW.width / 2, 252);
    ctx.fillText('grab the corn — and reach the forest gate at 800 m.', VIEW.width / 2, 276);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('SPACE / CLICK — jump (again mid-air to flap)   •   ↓ — duck   •   P — pause   •   M — mute', VIEW.width / 2, 316);
    if (best > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px sans-serif';
      ctx.fillText(`Best escape so far: ${best} m`, VIEW.width / 2, 344);
    }
    buttons = [button(ctx, VIEW.width / 2 - 110, 380, 220, 52, '▶  START RUN', true)];
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20,33,61,0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('PAUSED', VIEW.width / 2, 230);
    ctx.font = '17px sans-serif';
    ctx.fillText('The farmer waits. The oven stays hot.', VIEW.width / 2, 266);
    buttons = [button(ctx, VIEW.width / 2 - 110, 300, 220, 52, '▶  KEEP RUNNING')];
  }

  function drawCaught(state, best) {
    ctx.fillStyle = 'rgba(90,10,10,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 160);
    ctx.font = '22px Georgia, serif';
    ctx.fillText('The farmer got his Thanksgiving dinner.', VIEW.width / 2, 204);
    ctx.font = '18px sans-serif';
    ctx.fillText(`You ran ${Math.floor(state.metres)} m and scored ${Math.floor(state.score)} points.`, VIEW.width / 2, 244);
    if (Math.floor(state.metres) > best) {
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('A new best escape!', VIEW.width / 2, 272);
    } else if (best > 0) {
      ctx.fillText(`Best escape: ${best} m`, VIEW.width / 2, 272);
    }
    buttons = [button(ctx, VIEW.width / 2 - 110, 310, 220, 52, '↻  RUN AGAIN', true)];
  }

  function drawEscaped(state, best) {
    ctx.fillStyle = 'rgba(20,80,30,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 160);
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('800 metres of farm, barn and kitchen — behind you.', VIEW.width / 2, 204);
    ctx.font = '18px sans-serif';
    ctx.fillText(`The turkey lives to gobble another day. Score: ${Math.floor(state.score)}.`, VIEW.width / 2, 244);
    buttons = [button(ctx, VIEW.width / 2 - 110, 300, 220, 52, '↻  RUN AGAIN', true)];
  }

  return {
    // Paint one frame for `screen`, with the HUD on the play screens.
    draw(state, stage, screen, best) {
      buttons = [];
      if (screen === SCREEN_TITLE) {
        drawTitle(state, best);
        return;
      }
      drawWorld(state, stage);
      drawHud(state, stage, best);
      if (screen === SCREEN_PAUSED) drawPaused();
      else if (screen === SCREEN_CAUGHT) drawCaught(state, best);
      else if (screen === SCREEN_ESCAPED) drawEscaped(state, best);
    },
    // The button the point (canvas coordinates) falls on, if any.
    buttonAt(point) {
      if (!point) return null;
      for (const b of buttons) {
        if (point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) return b;
      }
      return null;
    },
  };
}
