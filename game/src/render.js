// Garuda Derby — everything the eye sees.
// One job: draw the pitch, the crowd, the players, the ball and the HUD.

import { VIEW, PITCH, GOAL, MATCH_SECONDS, PLAYER_R, BALL_R, TEAMS } from './config.js';
import { mulberry32 } from './random.js';

function fmtClock(seconds) {
  const s = Math.floor(seconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawCrowd(ctx, excitement, t) {
  const rng = mulberry32(20261207);
  const dots = [];
  for (let i = 0; i < 260; i++) {
    const side = i % 4;
    let x;
    let y;
    if (side === 0) {
      x = PITCH.x + rng() * PITCH.w;
      y = 34 + rng() * 44;
    } else if (side === 1) {
      x = PITCH.x + rng() * PITCH.w;
      y = PITCH.y + PITCH.h + 26 + rng() * 40;
    } else if (side === 2) {
      x = 16 + rng() * 44;
      y = PITCH.y + rng() * PITCH.h;
    } else {
      x = PITCH.x + PITCH.w + 16 + rng() * 44;
      y = PITCH.y + rng() * PITCH.h;
    }
    dots.push({ x, y, c: rng() });
  }
  const palette = ['#f5d76e', '#e74c3c', '#3498db', '#f5f5f5', '#2ecc71', '#e67e22'];
  for (const d of dots) {
    const jump = excitement > 0.6 ? Math.abs(Math.sin(t * 9 + d.x * 0.05)) * 10 * excitement : 0;
    ctx.fillStyle = palette[Math.floor(d.c * palette.length)];
    ctx.beginPath();
    ctx.arc(d.x, d.y - jump, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d7ead9';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STADION GARUDA  •  DERBY FINAL  •  38.412 PENONTON', VIEW.w / 2, 24);
}

function drawPitch(ctx) {
  const { x, y, w, h } = PITCH;
  ctx.fillStyle = '#2f9e44';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2a8f3c';
  for (let i = 0; i < 10; i++) {
    if (i % 2 === 0) ctx.fillRect(x + (i * w) / 10, y, w / 10, h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 80, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes and six-yard boxes.
  for (const side of [0, 1]) {
    const bx = side === 0 ? x : x + w - 150;
    ctx.strokeRect(bx, y + h / 2 - 130, 150, 260);
    const sx = side === 0 ? x : x + w - 60;
    ctx.strokeRect(sx, y + h / 2 - 70, 60, 140);
    ctx.beginPath();
    ctx.arc(side === 0 ? x + 105 : x + w - 105, y + h / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Goals.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - GOAL.depth, y + h / 2 - GOAL.half, GOAL.depth, GOAL.half * 2);
  ctx.fillRect(x + w, y + h / 2 - GOAL.half, GOAL.depth, GOAL.half * 2);
  ctx.strokeStyle = '#dfe6e9';
  ctx.lineWidth = 2;
  for (let i = -GOAL.half; i <= GOAL.half; i += 12) {
    ctx.beginPath();
    ctx.moveTo(x - GOAL.depth, y + h / 2 + i);
    ctx.lineTo(x, y + h / 2 + i);
    ctx.moveTo(x + w, y + h / 2 + i);
    ctx.lineTo(x + w + GOAL.depth, y + h / 2 + i);
    ctx.stroke();
  }
}

function drawPlayers(ctx, match, t) {
  for (const p of match.players) {
    const team = TEAMS[p.team];
    const isMe = p.team === 'home' && p.role === 'ST';
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + PLAYER_R + 3, PLAYER_R, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isMe) {
      ctx.strokeStyle = '#ffe600';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, PLAYER_R + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = p.role === 'GK' ? team.keeper : team.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = team.trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), p.x, p.y + 0.5);
    ctx.textBaseline = 'alphabetic';
    if (isMe) {
      ctx.fillStyle = '#ffe600';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('RAKA ★', p.x, p.y - PLAYER_R - 10);
    }
  }
  void t;
}

function drawBall(ctx, match) {
  const b = match.ball;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(b.x + 2, b.y + BALL_R + 2, BALL_R, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(b.x - 2, b.y - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHud(ctx, match) {
  const bw = 460;
  const bx = (VIEW.w - bw) / 2;
  const by = 56;
  ctx.fillStyle = 'rgba(10,20,14,0.92)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${TEAMS.home.short}  ${match.score.home} — ${match.score.away}  ${TEAMS.away.short}`, VIEW.w / 2, by + 24);
  ctx.fillStyle = '#ffe600';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(fmtClock(match.clock), VIEW.w / 2, by + 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('▲ FINAL • 2:00', bx + 12, by + 42);
  ctx.textAlign = 'right';
  ctx.fillText(match.phase === 'fulltime' ? 'FULL TIME' : '2 x 60 DETIK', bx + bw - 12, by + 42);
  ctx.textAlign = 'center';
  // Stamina bar for the controlled striker, below the pitch.
  const me = match.players.find((p) => p.team === 'home' && p.role === 'ST');
  const sw = 200;
  const sx = (VIEW.w - sw) / 2;
  const sy = VIEW.h - 52;
  ctx.fillStyle = 'rgba(10,20,14,0.85)';
  ctx.beginPath();
  ctx.roundRect(sx - 8, sy - 4, sw + 16, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(sx, sy, sw, 10);
  ctx.fillStyle = me.stamina > 30 ? '#2ecc71' : '#e74c3c';
  ctx.fillRect(sx, sy, sw * (me.stamina / 100), 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('STAMINA RAKA  •  SHIFT = SPRINT', VIEW.w / 2, sy + 24);
  // Charge bar while shooting.
  if (match.charging) {
    const cw = 160;
    const cx = me.x - cw / 2;
    const cy = me.y - PLAYER_R - 26;
    ctx.fillStyle = 'rgba(10,20,14,0.85)';
    ctx.fillRect(cx - 2, cy - 2, cw + 4, 12);
    ctx.fillStyle = '#ff9f1a';
    ctx.fillRect(cx, cy, cw * match.charge, 8);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('TEMBAKAN…', me.x, cy - 6);
  }
}

function drawBanner(ctx, match) {
  if (!match.banner) return;
  ctx.fillStyle = 'rgba(210,31,43,0.95)';
  const bw = 520;
  const bx = (VIEW.w - bw) / 2;
  const by = VIEW.h / 2 - 44;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 88, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(match.banner, VIEW.w / 2, by + 58);
}

function drawEndScreen(ctx, match) {
  ctx.fillStyle = 'rgba(8,18,12,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FULL TIME', VIEW.w / 2, 300);
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`${TEAMS.home.name}  ${match.score.home} — ${match.score.away}  ${TEAMS.away.name}`, VIEW.w / 2, 380);
  const winner =
    match.score.home > match.score.away
      ? 'GARUDA FC MENANG DERBY!'
      : match.score.home < match.score.away
        ? 'KOMODO UTD MENANG DERBY'
        : 'DERBY BERAKHIR IMBANG';
  ctx.fillStyle = '#ffe600';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(winner, VIEW.w / 2, 450);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Terima kasih sudah main — Garuda Derby, final menit akhir.', VIEW.w / 2, 500);
}

export function render(ctx, match, t) {
  ctx.fillStyle = '#123f22';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawCrowd(ctx, match.crowd, t);
  drawPitch(ctx);
  drawPlayers(ctx, match, t);
  drawBall(ctx, match);
  drawHud(ctx, match);
  drawBanner(ctx, match);
  if (match.phase === 'fulltime') drawEndScreen(ctx, match);
  // Controls hint, bottom of the screen.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD / Panah = gerak   •   X = oper   •   tahan SPASI = tembak   •   SHIFT = sprint   •   klik = oper', VIEW.w / 2, VIEW.h - 14);
}
