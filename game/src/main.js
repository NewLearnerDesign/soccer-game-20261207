// Garuda Derby — boot and game loop (v3: menu + penalty shootout).
// One job: pick a mode, run it, and render one fixed scene for ?shot= screenshots.

import { VIEW } from './config.js';
import { createMatch, stepMatch } from './world.js';
import { createShootout, stepShootout } from './penalty.js';
import { createInput, bindInput } from './input.js';
import { render, renderMenu, renderPenalty } from './render.js';
import { buildShot, buildShootoutShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  if (shot === 'penalty') {
    const s = buildShootoutShot();
    renderPenalty(ctx, s, 0.4);
  } else {
    const match = buildShot(shot);
    render(ctx, match, shot === 'goal' ? 1.2 : 0.4);
    if (shot === 'start') renderMenu(ctx, 0.4);
  }
} else {
  const input = createInput();
  bindInput(input, canvas);
  let screen = 'menu';
  let match = createMatch();
  let shootout = createShootout();
  const menuCards = [
    { x0: 220, x1: 560, y0: 250, y1: 480, mode: 'match' },
    { x0: 680, x1: 1020, y0: 250, y1: 480, mode: 'penalty' },
  ];
  const pickMode = (mode) => {
    screen = mode;
    input.pass = false;
    input.pointer.down = false;
    if (mode === 'match') match = createMatch();
    if (mode === 'penalty') shootout = createShootout();
  };
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (screen === 'menu') {
      if (input.mode1) {
        input.mode1 = false;
        pickMode('match');
      } else if (input.mode2) {
        input.mode2 = false;
        pickMode('penalty');
      } else if (input.pointer.down) {
        const card = menuCards.find(
          (c) => input.pointer.x >= c.x0 && input.pointer.x <= c.x1 && input.pointer.y >= c.y0 && input.pointer.y <= c.y1,
        );
        input.pointer.down = false;
        if (card) pickMode(card.mode);
      }
      render(ctx, match, now / 1000);
      renderMenu(ctx, now / 1000);
    } else if (screen === 'match') {
      stepMatch(match, input, dt);
      render(ctx, match, now / 1000);
      if (match.phase === 'fulltime' && (input.mode1 || input.mode2)) {
        input.mode1 = false;
        input.mode2 = false;
        screen = 'menu';
      }
    } else {
      stepShootout(shootout, input, dt);
      renderPenalty(ctx, shootout, now / 1000);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
