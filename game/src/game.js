// Game flow: ends, shots, turns, scoring, hammer, AI opponent. One job: the rules and the state machine.
import { TEAMS, ENDS, STONES_PER_TEAM, HOUSE_R, HOUSE_CENTER_X, TEE_Y_TOP, TEE_Y_BOT, STONE_R } from './config.js';
import { stepWorld } from './world.js';

export const PHASE = { AIM: 'aim', MOVING: 'moving', RESULT: 'result', END: 'end', GAMEOVER: 'gameover' };

function homeY(teamIndex) { return teamIndex === 0 ? TEE_Y_BOT + 30 : TEE_Y_TOP - 30; }

export function createGame(world, seed) {
  let s = seed >>> 0;
  function rand() { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 8) / 256; }
  return {
    world, seed, rand,
    end: 1, shot: 0,
    totalShots: ENDS * STONES_PER_TEAM * 2,
    team: 0,          // 0 = player (gold, bottom), 1 = AI (crimson, top)
    hammer: 1,
    turn: 1,          // handle/curl direction of the next shot, flips each shot
    phase: PHASE.AIM,
    aimAngle: -Math.PI / 2,
    power: 0.5,
    sweep: false,
    brush: [],        // {x,y,age} trail behind a swept stone
    message: 'Aim: left/right. Weight: up/down. Release: Enter. Sweep while moving: Space.',
    score: [0, 0],
    endScore: [0, 0],
    winner: null,
    over: false,
    lastResult: null,
    activeStone: null,
  };
}

export function startShot(game) {
  game.phase = PHASE.AIM;
  game.sweep = false;
  game.brush = [];
  game.lastResult = null;
  const t = TEAMS[game.team];
  const hy = homeY(game.team);
  game.activeStone = game.world.stones.find(s => s.team === t && s.stopped && Math.abs(s.y - hy) < 26 && Math.abs(s.x - HOUSE_CENTER_X) < 26);
  if (!game.activeStone) {
    game.activeStone = game.world.stones.find(s => s.team === t && s.stopped);
  }
  game.message = (game.team === 0 ? 'You (Gold)' : 'AI (Crimson)') + '. Aim: left/right. Weight: up/down. Release: Enter.';
}

export function releaseStone(game, angle, power) {
  const stone = game.activeStone;
  if (!stone || !stone.stopped) return;
  const speed = 4.6 + power * 6.4;
  stone.vx = Math.sin(angle) * speed;
  stone.vy = -Math.cos(angle) * speed;
  stone.turn = game.turn;
  stone.curlDir = game.turn;
  stone.stopped = false;
  stone.inPlay = true;
  stone.distance = 0;
  game.phase = PHASE.MOVING;
  game.sweep = false;
  game.brush = [];
  game.message = 'Stone moving. Sweep with Space to carry it farther and straighter.';
}

export function aiShot(game) {
  const stone = game.activeStone;
  if (!stone || !stone.stopped) return;
  const targetX = HOUSE_CENTER_X + (game.rand() - 0.5) * 150;
  const targetY = TEE_Y_TOP + (game.rand() - 0.5) * 70;
  const dx = targetX - stone.x, dy = targetY - stone.y;
  let angle = Math.atan2(dx, -dy);
  angle += (game.rand() - 0.5) * 0.2;
  const power = 0.45 + game.rand() * 0.45;
  game.turn = game.rand() < 0.5 ? -1 : 1;
  releaseStone(game, angle, power);
  game.message = 'AI is throwing...';
}

export function update(game) {
  const moving = stepWorld(game.world, game.sweep);
  if (game.phase === PHASE.MOVING) {
    if (game.sweep) {
      game.brush.push({ x: game.activeStone.x, y: game.activeStone.y, age: 0 });
      if (game.brush.length > 24) game.brush.shift();
      game.brush.forEach(b => b.age++);
    } else {
      game.brush = [];
    }
    if (!moving) {
      game.phase = PHASE.RESULT;
      game.lastResult = 'stopped';
      game.message = 'Stone came to rest.';
      setTimeout(() => nextShot(game), 700);
    }
  }
  return moving;
}

function nextShot(game) {
  game.shot++;
  game.turn = -game.turn;
  if (game.shot >= game.totalShots) { finishEnd(game); return; }
  game.team = 1 - game.team;
  if (game.team === 0) startShot(game);
  else { game.phase = PHASE.AIM; setTimeout(() => aiShot(game), 600); }
}

function finishEnd(game) {
  game.phase = PHASE.END;
  const es = scoreEnd(game.world.stones);
  game.endScore = es.scores;
  game.score[0] += es.scores[0];
  game.score[1] += es.scores[1];
  game.hammer = es.scores[0] === es.scores[1] ? game.hammer : (es.scores[0] > es.scores[1] ? 0 : 1);
  game.message = 'End ' + game.end + ': ' + TEAM_NAMES[TEAMS[0]] + ' ' + game.score[0] + ' - ' + TEAM_NAMES[TEAMS[1]] + ' ' + game.score[1] + '.';
  if (game.end >= ENDS) {
    game.over = true;
    game.winner = game.score[0] > game.score[1] ? 0 : (game.score[1] > game.score[0] ? 1 : null);
    game.phase = PHASE.GAMEOVER;
  } else {
    game.end++;
    game.shot = 0;
    game.team = game.hammer === 0 ? 1 : 0;
    setTimeout(() => startShot(game), 900);
  }
}

function scoreEnd(stones) {
  const near = stones.filter(s => s.inPlay && Math.hypot(s.x - HOUSE_CENTER_X, s.y - TEE_Y_BOT) <= HOUSE_R[0]);
  near.sort((a, b) => Math.hypot(a.x - HOUSE_CENTER_X, a.y - TEE_Y_BOT) - Math.hypot(b.x - HOUSE_CENTER_X, b.y - TEE_Y_BOT));
  const scores = [0, 0];
  if (near.length > 0) {
    const closestIsGold = near[0].team === TEAMS[0];
    const opp = near.find(s => s.team !== near[0].team);
    const oppDist = opp ? Math.hypot(opp.x - HOUSE_CENTER_X, opp.y - TEE_Y_BOT) : Infinity;
    near.forEach(s => {
      if (s.team === near[0].team) {
        const d = Math.hypot(s.x - HOUSE_CENTER_X, s.y - TEE_Y_BOT);
        if (d < oppDist) scores[closestIsGold ? 0 : 1]++;
      }
    });
  }
  return { scores };
}

export function isPlayerTurn(game) { return game.team === 0; }
export function shooterName(game) { return TEAM_NAMES[TEAMS[game.team]]; }
