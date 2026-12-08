// Garuda Derby — boot and game loop.
// One job: start the match, run it, and render one fixed scene for ?shot= screenshots.

import { VIEW } from './config.js';
import { createMatch, stepMatch } from './world.js';
import { createInput, bindInput } from './input.js';
import { render } from './render.js';
import { buildShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const match = buildShot(shot);
  render(ctx, match, shot === 'goal' ? 1.2 : 0.4);
} else {
  const match = createMatch();
  const input = createInput();
  bindInput(input, canvas);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepMatch(match, input, dt);
    render(ctx, match, now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
