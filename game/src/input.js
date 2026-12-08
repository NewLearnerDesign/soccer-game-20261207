// Garuda Derby — keyboard and pointer input.
// One job: turn keys and clicks into the intents the match reads.

export function createInput() {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    shootHeld: false,
    pass: false,
    mode1: false,
    mode2: false,
    pointer: { x: 0, y: 0, down: false },
  };
}

const KEYMAP = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
  Space: 'shootHeld',
  KeyZ: 'shootHeld',
  KeyX: 'pass',
  KeyK: 'pass',
  Digit1: 'mode1',
  Digit2: 'mode2',
  Numpad1: 'mode1',
  Numpad2: 'mode2',
};

export function bindInput(input, canvas) {
  const down = (e) => {
    const field = KEYMAP[e.code];
    if (!field) return;
    if (field === 'pass') input.pass = true;
    else input[field] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  };
  const up = (e) => {
    const field = KEYMAP[e.code];
    if (!field || field === 'pass') return;
    input[field] = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.pointer.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.pointer.y = (e.clientY - r.top) * (canvas.height / r.height);
    input.pointer.down = true;
    input.pass = true;
  });
  window.addEventListener('pointerup', () => {
    input.pointer.down = false;
  });
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}
