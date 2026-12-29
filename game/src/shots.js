// Screenshot staging: preset scenes for the cover, play and end screenshots.
// One job: composing a representative shot of a complete curling game.
import { TEAMS, HOUSE_CENTER_X, TEE_Y_TOP, TEE_Y_BOT } from './config.js';

export function stageShot(name, world, game, seed) {
  const { stones } = world;
  stones.forEach(s => { s.vx = 0; s.vy = 0; s.stopped = true; s.inPlay = true; s.curlDir = 0; s.distance = 0; });
  game.brush = [];
  game.end = 5;
  game.score = [4, 3];
  game.hammer = 0;
  if (name === 'start') {
    game.message = 'Curling — a complete sheet from above: house, stones of both teams, brush trail, end, hammer and score.';
    return;
  }
  if (name === 'play') {
    place(stones.find(s => s.team === TEAMS[0] && s.id % 8 === 0), HOUSE_CENTER_X, TEE_Y_BOT - 10);
    place(stones.find(s => s.team === TEAMS[1] && s.id % 8 === 0), HOUSE_CENTER_X + 24, TEE_Y_BOT - 42);
    place(stones.find(s => s.team === TEAMS[0] && s.id % 8 === 1), HOUSE_CENTER_X - 34, TEE_Y_BOT - 76);
    place(stones.find(s => s.team === TEAMS[1] && s.id % 8 === 1), HOUSE_CENTER_X + 12, TEE_Y_TOP + 34);
    place(stones.find(s => s.team === TEAMS[0] && s.id % 8 === 2), HOUSE_CENTER_X - 56, TEE_Y_TOP + 56);
    game.brush = [
      { x: HOUSE_CENTER_X + 40, y: TEE_Y_BOT - 50, age: 0 },
      { x: HOUSE_CENTER_X + 54, y: TEE_Y_BOT - 62, age: 1 },
      { x: HOUSE_CENTER_X + 66, y: TEE_Y_BOT - 72, age: 2 },
    ];
    game.message = 'End 5: Gold holds the shot stone; sweeping carries it toward the button.';
    return;
  }
  if (name === 'end') {
    game.score = [7, 5];
    game.end = 8;
    game.message = 'Final: Gold 7 - Crimson 5.';
    return;
  }
}
function place(s, x, y) { if (s) { s.x = x; s.y = y; s.stopped = true; s.inPlay = true; } }
