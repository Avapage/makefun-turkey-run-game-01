// Keyboard and mouse input, read as actions the game loop consumes.
// Space / ArrowUp / W jumps (and confirms menus), ArrowDown / S ducks,
// P pauses, M mutes. Clicking a menu button does the same as its key.
export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  const held = new Set();
  let queued = 0;
  let duckHeld = false;

  function press(action) {
    queued |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      press(ACTION_JUMP | ACTION_CONFIRM);
      held.add('jump');
      event.preventDefault();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      held.add('duck');
      event.preventDefault();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      press(ACTION_PAUSE);
    } else if (key === 'm' || key === 'M') {
      press(ACTION_MUTE);
    } else if (key === 'Enter') {
      press(ACTION_CONFIRM);
    }
  }

  function onKeyUp(event) {
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') held.delete('jump');
    if (key === 'ArrowDown' || key === 's' || key === 'S') held.delete('duck');
  }

  // Mouse: a click anywhere confirms a menu; during play it jumps. Buttons
  // on the screens are hit-tested by the game loop through clickPoint().
  let click = null;
  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // The held duck state, read every physics step.
    ducking() {
      return held.has('duck');
    },
    // Actions queued since the last call; reading clears them.
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    // The last click point (canvas coordinates), if any, then cleared.
    takeClick() {
      const point = click;
      click = null;
      return point;
    },
    // True while the jump key is held (for a higher jump on a longer press).
    jumpHeld() {
      return held.has('jump');
    },
  };
}
