// Renderer: ice, lines, house, stones, brush trail, scoreboard, UI. One job: drawing.
import { WIDTH, HEIGHT, STONE_R, HOUSE_R, HOUSE_CENTER_X, TEE_Y_TOP, TEE_Y_BOT, HOG_Y_TOP, HOG_Y_BOT, BACK_Y_TOP, BACK_Y_BOT, SIDE_X, TEAMS, TEAM_NAMES, TEAM_COLORS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_AIM = 'aim';
export const SCREEN_MOVING = 'moving';
export const SCREEN_RESULT = 'result';
export const SCREEN_END = 'end';
export const SCREEN_GAMEOVER = 'gameover';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = WIDTH; canvas.height = HEIGHT;
  return {
    draw(state) {
      const { world, game, screen, aim, power } = state;
      ctx.fillStyle = '#eef7fb'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = '#b9c6d4';
      ctx.fillRect(0, 0, SIDE_X, HEIGHT);
      ctx.fillRect(WIDTH - SIDE_X, 0, SIDE_X, HEIGHT);
      ctx.strokeStyle = '#8fa3b8'; ctx.lineWidth = 2;
      [BACK_Y_TOP, BACK_Y_BOT].forEach(y => { ln(SIDE_X, y, WIDTH - SIDE_X, y); });
      [TEE_Y_TOP, TEE_Y_BOT].forEach(y => { ln(SIDE_X, y, WIDTH - SIDE_X, y); });
      [HOG_Y_TOP, HOG_Y_BOT].forEach(y => { ln(SIDE_X, y, WIDTH - SIDE_X, y); });
      ln(HOUSE_CENTER_X, 0, HOUSE_CENTER_X, HEIGHT);
      ctx.fillStyle = '#8fa3b8';
      pt(HOUSE_CENTER_X, TEE_Y_TOP); pt(HOUSE_CENTER_X, TEE_Y_BOT);
      house(TEE_Y_TOP); house(TEE_Y_BOT);
      if (game.brush && game.brush.length) brush(game.brush);
      world.stones.forEach(s => stone(s));
      if (game.activeStone && game.activeStone.inPlay) stone(game.activeStone, true);
      if (screen === 'aim' && game.activeStone && aim !== undefined) aimArrow(game.activeStone, aim, power || 0.5);
      scoreboard(game);
      ctx.fillStyle = '#243645'; ctx.font = '16px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(game.message, 24, 30);
      ctx.fillStyle = '#5a6b7c'; ctx.fillText((screen || '').toUpperCase(), WIDTH - 170, 30);
      function ln(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
      function pt(x, y) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
      function house(cy) {
        const cx = HOUSE_CENTER_X;
        ctx.strokeStyle = '#8fa3b8'; ctx.lineWidth = 3;
        HOUSE_R.forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
        ctx.fillStyle = 'rgba(200, 220, 240, 0.35)'; ctx.beginPath(); ctx.arc(cx, cy, HOUSE_R[0], 0, Math.PI * 2); ctx.fill();
      }
      function brush(b) {
        for (let i = 1; i < b.length; i++) {
          const p = b[i - 1], c = b[i];
          const a = 1 - i / b.length;
          ctx.strokeStyle = 'rgba(255, 255, 255, ' + (a * 0.45) + ')';
          ctx.lineWidth = 14; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke();
        }
      }
      function stone(s, active) {
        const c = TEAM_COLORS[s.team];
        const g = ctx.createRadialGradient(s.x - 5, s.y - 6, 2, s.x, s.y, STONE_R);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, c); g.addColorStop(1, '#6a2214');
        ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = active ? '#ffd700' : '#333'; ctx.lineWidth = active ? 3 : 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R * 0.5, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = s.team === 'gold' ? '#4a3a10' : '#ffffff';
        ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText((s.id % 8) + 1, s.x, s.y);
        if (active) { ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 6, 0, Math.PI * 2); ctx.stroke(); }
      }
      function aimArrow(s, a, p) {
        const l = 22 + p * 130;
        ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.sin(a) * l, s.y - Math.cos(a) * l); ctx.stroke();
        const h = 10;
        ctx.beginPath();
        ctx.moveTo(s.x + Math.sin(a) * l, s.y - Math.cos(a) * l);
        ctx.lineTo(s.x + Math.sin(a) * l - Math.sin(a + 0.35) * h, s.y - Math.cos(a) * l + Math.cos(a + 0.35) * h);
        ctx.lineTo(s.x + Math.sin(a) * l - Math.sin(a - 0.35) * h, s.y - Math.cos(a) * l + Math.cos(a - 0.35) * h);
        ctx.closePath(); ctx.fillStyle = '#ffd700'; ctx.fill();
      }
      function scoreboard(g) {
        const x = WIDTH - 250, y = 40, w = 226, h = 168;
        ctx.fillStyle = 'rgba(30, 46, 58, 0.84)'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
        ctx.fillStyle = '#eef7fb'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'left';
        ctx.fillText('CURLING', x + 14, y + 26);
        ctx.font = '13px system-ui';
        ctx.fillText('End ' + g.end + ' / 8', x + 14, y + 50);
        ctx.fillText('Hammer: ' + TEAM_NAMES[TEAMS[g.hammer]], x + 14, y + 70);
        ctx.fillStyle = TEAM_COLORS.gold; ctx.fillText(TEAM_NAMES.gold + ' ' + g.score[0], x + 14, y + 98);
        ctx.fillStyle = TEAM_COLORS.crimson; ctx.fillText(TEAM_NAMES.crimson + ' ' + g.score[1], x + 14, y + 120);
        ctx.fillStyle = '#b9c6d4';
        ctx.fillText('Now: ' + (g.team === 0 ? 'You (Gold)' : 'AI (Crimson)'), x + 14, y + 146);
        const short = (g.message || '').split('.')[0];
        ctx.fillText(short.length > 30 ? short.slice(0, 29) + '…' : short, x + 14, y + 166);
      }
    },
  };
}
