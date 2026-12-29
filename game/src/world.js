// Stone physics: sliding, curling, friction, sweeping, collisions, coming to rest.
import { FRICTION, SWEEP_FRICTION, CURL, CURL_MAX, REST_SPEED, BOUNCE, COLLISION_RADIUS, STONE_R, TEAMS, BACK_Y_TOP, BACK_Y_BOT, SIDE_X, WIDTH, HEIGHT } from './config.js';

export function createStone(id, team, x, y) {
  return { id, team, x, y, vx: 0, vy: 0, inPlay: true, stopped: true, turn: 0, curlDir: 0, distance: 0 };
}

export function createWorld(seed) {
  let s = seed >>> 0;
  function rand() { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 8) / 256; }
  const stones = [];
  let id = 0;
  for (let t = 0; t < 2; t++) {
    const homeY = t === 0 ? HEIGHT - 130 : 130;
    for (let i = 0; i < 8; i++) {
      stones.push(createStone(id++, TEAMS[t], WIDTH * 0.5, homeY));
    }
  }
  return { stones, rand };
}

function applyPhysics(stone, sweeping, dt) {
  if (stone.stopped || !stone.inPlay) return;
  const f = sweeping ? SWEEP_FRICTION : FRICTION;
  stone.vx *= f; stone.vy *= f;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (stone.curlDir !== 0 && speed > 0.06) {
    const p = perp({ x: stone.vx, y: stone.vy });
    const push = Math.min(CURL * speed * stone.curlDir, CURL_MAX);
    stone.vx += p.x * push; stone.vy += p.y * push;
  }
  stone.x += stone.vx; stone.y += stone.vy;
  stone.distance += speed;
  if (speed < REST_SPEED) { stone.vx = 0; stone.vy = 0; stone.stopped = true; }
  if (stone.y < BACK_Y_TOP || stone.y > BACK_Y_BOT || stone.x < SIDE_X || stone.x > WIDTH - SIDE_X) stone.inPlay = false;
}

function collide(stones) {
  for (let i = 0; i < stones.length; i++) {
    const a = stones[i]; if (!a.inPlay || a.stopped) continue;
    for (let j = i + 1; j < stones.length; j++) {
      const b = stones[j]; if (!b.inPlay) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < COLLISION_RADIUS && d > 0) {
        const nx = (a.x - b.x) / d, ny = (a.y - b.y) / d;
        const relVx = a.vx - b.vx, relVy = a.vy - b.vy;
        const velAlong = relVx * nx + relVy * ny;
        if (velAlong < 0) {
          const jmag = (1 + BOUNCE) * velAlong / 2;
          a.vx -= jmag * nx; a.vy -= jmag * ny;
          b.vx += jmag * nx; b.vy += jmag * ny;
          const overlap = COLLISION_RADIUS - d;
          a.x += nx * overlap * 0.5; a.y += ny * overlap * 0.5;
          b.x -= nx * overlap * 0.5; b.y -= ny * overlap * 0.5;
        }
      }
    }
  }
}

export function stepWorld(world, sweeping) {
  const { stones } = world;
  stones.forEach(s => applyPhysics(s, sweeping, 1));
  collide(stones);
  return stones.some(s => s.inPlay && !s.stopped);
}

export function launch(stone, angle, power, turn) {
  const speed = 4.6 + power * 6.4;
  stone.vx = Math.sin(angle) * speed;
  stone.vy = -Math.cos(angle) * speed;
  stone.turn = turn;
  stone.curlDir = turn;
  stone.stopped = false;
  stone.inPlay = true;
}
