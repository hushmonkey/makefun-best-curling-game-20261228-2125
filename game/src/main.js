// Entry loop: boots the world, drives input, physics and rendering, and stages screenshot shots.
// One job: tie input -> game -> render together, plus the ?shot= staging used for screenshots.
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createGame, PHASE, startShot, releaseStone, aiShot, update, isPlayerTurn } from './game.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

window.onerror = (m) => { try { window.__err = String(m); } catch {}; return true; };

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '', 10) || 1;

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const world = createWorld(seed);
const game = createGame(world, seed);

let frameId = null;

function loop() {
  try {
    frameId = requestAnimationFrame(loop);
    input.tick();
    if (shot) { renderer.draw({ world, game, screen: shot }); return; }
    if (game.phase === PHASE.AIM && isPlayerTurn(game)) {
      game.aimAngle = input.aiming();
      game.power = input.pwr();
      if (input.released()) { releaseStone(game, game.aimAngle, game.power); }
      renderer.draw({ world, game, screen: 'aim', aim: game.aimAngle, power: game.power });
      return;
    }
    if (game.phase === PHASE.MOVING) {
      game.sweep = input.sweeping();
      update(game);
      renderer.draw({ world, game, screen: 'moving' });
      return;
    }
    if (game.phase === PHASE.RESULT) {
      renderer.draw({ world, game, screen: 'result' });
      return;
    }
    if (game.phase === PHASE.END || game.phase === PHASE.GAMEOVER) {
      renderer.draw({ world, game, screen: game.phase === PHASE.GAMEOVER ? 'gameover' : 'end' });
      return;
    }
    renderer.draw({ world, game, screen: 'aim' });
  } catch (e) { try { window.__err = String(e); } catch {}; }
}

if (shot) {
  try { stageShot(shot, world, game, seed); renderer.draw({ world, game, screen: shot }); window.__shotReady = true; } catch (e) { try { window.__err = String(e); } catch {}; }
} else {
  startShot(game);
  loop();
}
