// Keyboard and mouse input: aim, weight, sweep, release. One job: turn raw events into game actions.
const KEY_LEFT = 'ArrowLeft';
const KEY_RIGHT = 'ArrowRight';
const KEY_UP = 'ArrowUp';
const KEY_DOWN = 'ArrowDown';

export function createInput(canvas) {
  const keys = {};
  const mouse = { x: 0, y: 0, down: false };
  let aimAngle = -Math.PI / 2;
  let power = 0.5;

  canvas.addEventListener('keydown', (e) => { if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key)) e.preventDefault(); keys[e.key] = true; });
  canvas.addEventListener('keyup', (e) => { keys[e.key] = false; });
  canvas.addEventListener('mousedown', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.down = true; });
  canvas.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('mousemove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  canvas.focusable = true; canvas.tabIndex = 0;
  canvas.addEventListener('click', () => canvas.focus());

  return {
    tick() {},
    aiming() {
      if (keys[KEY_LEFT]) aimAngle -= 0.022;
      if (keys[KEY_RIGHT]) aimAngle += 0.022;
      return aimAngle;
    },
    weighting(dir) {
      if (keys[KEY_UP]) power = Math.min(1, power + 0.006);
      if (keys[KEY_DOWN]) power = Math.max(0, power - 0.006);
      return power;
    },
    sweeping() { return keys[' '] || mouse.down; },
    released() { return keys['Enter']; },
    pointer() { return { x: mouse.x, y: mouse.y, down: mouse.down }; },
    angle() { return aimAngle; },
    pwr() { return power; },
    resetPower() { power = 0.5; },
  };
}
