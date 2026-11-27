// Every picture in the game is drawn from shapes: the turkey, the farmer,
// the oven, the carving knife, fences, hay bales, corn and the three stages'
// scenery. No image files, so the game loads nothing over the network.
import { GROUND_Y, VIEW } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// The hero: a plump brown turkey with a fanned tail, red wattle and a
// determined beak. `run` is the animation phase; `duck` squashes it low.
export function drawTurkey(ctx, x, y, w, h, run, duck, facing = 1) {
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(facing, 1);
  const squash = duck ? 0.62 : 1;
  const bob = duck ? 0 : Math.sin(run * 10) * 2;
  // Tail fan.
  ctx.fillStyle = '#8b5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-14, -h * 0.42 * squash + bob * 0.4);
    ctx.rotate(i * 0.32);
    ellipse(ctx, 0, -h * 0.34 * squash, 7, h * 0.34 * squash);
    ctx.restore();
  }
  ctx.fillStyle = '#c98a4b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-14, -h * 0.42 * squash + bob * 0.4);
    ctx.rotate(i * 0.32);
    ellipse(ctx, 0, -h * 0.34 * squash, 4, h * 0.26 * squash);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#a06838';
  ellipse(ctx, 0, -h * 0.42 * squash + bob * 0.4, w * 0.42, h * 0.42 * squash);
  ctx.fillStyle = '#c98a4b';
  ellipse(ctx, 6, -h * 0.36 * squash + bob * 0.4, w * 0.3, h * 0.3 * squash);
  // Wing.
  ctx.fillStyle = '#7a4a22';
  ctx.save();
  ctx.translate(-2, -h * 0.42 * squash + bob * 0.4);
  ctx.rotate(Math.sin(run * 10) * 0.25 - 0.3);
  ellipse(ctx, 0, 0, 16, 9);
  ctx.restore();
  // Head and neck.
  ctx.fillStyle = '#a06838';
  ctx.fillRect(14, -h * 0.95 * squash + bob * 0.4, 10, h * 0.5 * squash);
  ctx.fillStyle = '#e8b48a';
  circle(ctx, 20, -h * 0.98 * squash + bob * 0.4, 11);
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8a020';
  ctx.beginPath();
  ctx.moveTo(28, -h * 1.0 * squash + bob * 0.4);
  ctx.lineTo(40, -h * 0.94 * squash + bob * 0.4);
  ctx.lineTo(28, -h * 0.88 * squash + bob * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 26, -h * 0.86 * squash + bob * 0.4, 3.5, 6);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, 22, -h * 1.02 * squash + bob * 0.4, 2.2);
  // Legs, mid-stride.
  ctx.strokeStyle = '#e8a020';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const stride = duck ? 0 : Math.sin(run * 10) * 8;
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(-6 + stride, 0);
  ctx.moveTo(6, -6);
  ctx.lineTo(6 - stride, 0);
  ctx.stroke();
  ctx.restore();
}

// The farmer: overalls, straw hat, red shirt, and a very determined walk.
export function drawFarmer(ctx, x, y, w, h, run) {
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  const bob = Math.sin(run * 9) * 2;
  const stride = Math.sin(run * 9) * 10;
  // Legs and boots.
  ctx.strokeStyle = '#3b3b3b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -h * 0.42 + bob * 0.4);
  ctx.lineTo(-8 + stride, 0);
  ctx.moveTo(8, -h * 0.42 + bob * 0.4);
  ctx.lineTo(8 - stride, 0);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#2f5d8a';
  ctx.fillRect(-13, -h * 0.78 + bob * 0.4, 26, h * 0.4);
  // Shirt and arms.
  ctx.fillStyle = '#b8322a';
  ctx.fillRect(-15, -h * 0.94 + bob * 0.4, 30, h * 0.2);
  ctx.strokeStyle = '#b8322a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-13, -h * 0.9 + bob * 0.4);
  ctx.lineTo(-22 - stride * 0.5, -h * 0.6 + bob * 0.4);
  ctx.moveTo(13, -h * 0.9 + bob * 0.4);
  ctx.lineTo(24 + stride * 0.5, -h * 0.62 + bob * 0.4);
  ctx.stroke();
  // Head, hat, moustache.
  ctx.fillStyle = '#e8b48a';
  circle(ctx, 0, -h * 1.0 + bob * 0.4, 12);
  ctx.fillStyle = '#d8b25a';
  ellipse(ctx, 0, -h * 1.06 + bob * 0.4, 20, 5);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-11, -h * 1.2 + bob * 0.4, 22, 10);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-7, -h * 0.98 + bob * 0.4, 14, 3);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -4, -h * 1.02 + bob * 0.4, 1.8);
  circle(ctx, 5, -h * 1.02 + bob * 0.4, 1.8);
  ctx.restore();
}

// A brick oven with a glowing mouth and a wisp of smoke.
export function drawOven(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#9c4a35';
  ctx.fillRect(x + 6, y + 6, w - 12, 10);
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h - 6, w * 0.32, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h - 6, w * 0.22, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h - 6, w * 0.11, Math.PI, 0);
  ctx.fill();
  // Smoke wisps.
  ctx.strokeStyle = 'rgba(120,120,120,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i += 1) {
    const sx = x + w * (0.3 + i * 0.4) + Math.sin(t * 2 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(sx, y - 2);
    ctx.quadraticCurveTo(sx + 8, y - 18, sx - 2, y - 32);
    ctx.stroke();
  }
  // "HOT" warning.
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, y + 22);
}

// A carving knife swinging from a hook: blade + handle, angled by `angle`.
export function drawKnife(ctx, x, y, w, h, angle) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(-2, 0, 4, 14);
  ctx.fillStyle = '#3b2a1a';
  ctx.fillRect(-6, 12, 12, 18);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-7, 30);
  ctx.lineTo(7, 30);
  ctx.lineTo(2, 30 + h - 30);
  ctx.lineTo(-3, 30 + h - 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5ab';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-7, 30);
  ctx.lineTo(7, 30);
  ctx.stroke();
  ctx.restore();
}

// A wooden fence the turkey jumps.
export function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x, y + h * 0.28, w, 8);
  ctx.fillRect(x, y + h * 0.62, w, 8);
  ctx.fillStyle = '#6e4525';
  for (let i = 0; i < 3; i += 1) {
    const px = x + 6 + i * ((w - 12) / 2);
    ctx.fillRect(px, y, 10, h);
  }
}

// A round hay bale.
export function drawHay(ctx, x, y, w, h) {
  ctx.fillStyle = '#d8a83c';
  circle(ctx, x + w / 2, y + h / 2, Math.min(w, h) / 2);
  ctx.strokeStyle = '#b8892a';
  ctx.lineWidth = 3;
  circle(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.32);
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.32, 0, Math.PI * 2);
  ctx.stroke();
}

// A mud puddle that slows the turkey.
export function drawPuddle(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#6b4a2f';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ellipse(ctx, x + w * 0.35 + Math.sin(t * 3) * 3, y + h * 0.42, w * 0.16, h * 0.18);
}

// A corn kernel worth points, with a little glow.
export function drawCorn(ctx, x, y, r, t) {
  const glow = 0.7 + Math.sin(t * 5 + x) * 0.3;
  ctx.fillStyle = `rgba(255, 210, 63, ${0.35 * glow})`;
  circle(ctx, x, y, r + 6);
  ctx.fillStyle = '#ffd23f';
  ellipse(ctx, x, y, r * 0.72, r);
  ctx.fillStyle = '#e8a020';
  ctx.fillRect(x - r * 0.72, y - r * 0.4, r * 1.44, 2);
  ctx.fillRect(x - r * 0.72, y + r * 0.1, r * 1.44, 2);
}

// The forest gate: the finish line, two trees and a "FREEDOM!" banner.
export function drawGate(ctx, x, y, h) {
  ctx.fillStyle = '#5a7a3a';
  ctx.fillRect(x - 8, y - h, 16, h);
  ctx.fillRect(x + 92, y - h, 16, h);
  ctx.fillStyle = '#2f5d23';
  circle(ctx, x, y - h - 10, 26);
  circle(ctx, x + 100, y - h - 10, 26);
  ctx.fillStyle = '#fff3cf';
  ctx.fillRect(x - 8, y - h - 52, 116, 30);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 8, y - h - 52, 116, 30);
  ctx.fillStyle = '#2f5d23';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', x + 50, y - h - 31);
}

// Stage scenery: sky gradient, sun, clouds, hills and ground.
export function drawScenery(ctx, stage, scroll, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // Sun.
  ctx.fillStyle = '#fff2b0';
  circle(ctx, 830, 70, 34);
  ctx.fillStyle = '#ffe27a';
  circle(ctx, 830, 70, 26);
  // Clouds drift with time.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 340 - scroll * 0.08 - t * 6) % (VIEW.width + 240) + VIEW.width + 240) % (VIEW.width + 240) - 120;
    ellipse(ctx, cx, 70 + i * 36, 46, 16);
    ellipse(ctx, cx + 30, 78 + i * 36, 34, 13);
  }
  // Rolling hills.
  ctx.fillStyle = stage.grass;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 40);
  for (let x = 0; x <= VIEW.width; x += 20) {
    ctx.lineTo(x, GROUND_Y - 40 - Math.sin((x + scroll * 0.3) * 0.008) * 22 - 8);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 5);
}
