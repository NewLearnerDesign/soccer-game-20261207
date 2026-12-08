// Garuda Derby — penalty shootout mode (v3).
// One job: five kicks each, then sudden death; aim, keeper dive, resolve.
//
// The home side shoots at the right goal. The shooter aims with the arrow
// keys (or WASD); Space or a click strikes. The keeper dives to one of
// three zones, picked by a seeded roll so every kick is reproducible.
// Corners beat the keeper but risk missing the frame entirely.

import { PITCH, GOAL } from './config.js';
import { mulberry32 } from './random.js';

export const PENALTY_KICKS = 5;
const SPOT_DX = 105;
const AIM_Y_MAX = 90;
const FRAME = GOAL.half - 4;
const ZONE = 23;

function zoneOf(y) {
  const cy = PITCH.y + PITCH.h / 2;
  if (y < cy - ZONE) return -1;
  if (y > cy + ZONE) return 1;
  return 0;
}

function keeperFor(turn) {
  return turn === 'home' ? 'away' : 'home';
}

export function createShootout() {
  const cy = PITCH.y + PITCH.h / 2;
  return {
    round: 1,
    turn: 'home',
    phase: 'aim',
    aim: { x: PITCH.x + PITCH.w + 8, y: cy },
    aimT: 0,
    keeperDive: 0,
    keeper: { x: PITCH.x + PITCH.w - 14, y: cy },
    ball: { x: PITCH.x + PITCH.w - SPOT_DX, y: cy, sx: 0, sy: 0, tx: 0, ty: 0, f: 0 },
    flightT: 0,
    result: null,
    resultT: 0,
    banner: null,
    bannerT: 0,
    kicks: { home: [], away: [] },
    score: { home: 0, away: 0 },
    winner: null,
    crowd: 0.5,
    prevHeld: false,
    prevPointer: false,
    seed: 20261208,
  };
}

function rngFor(s) {
  const n = s.kicks.home.length + s.kicks.away.length;
  return mulberry32(s.seed + n * 7919);
}

function startFlight(s) {
  const rng = rngFor(s);
  s.keeperDive = Math.floor(rng() * 3) - 1;
  const cy = PITCH.y + PITCH.h / 2;
  s.ball.sx = s.ball.x;
  s.ball.sy = s.ball.y;
  s.ball.tx = s.aim.x;
  s.ball.ty = s.aim.y;
  s.ball.f = 0;
  s.flightT = 0;
  s.phase = 'flight';
  void cy;
}

function resolveKick(s) {
  const cy = PITCH.y + PITCH.h / 2;
  const kicker = s.turn;
  let outcome;
  if (Math.abs(s.aim.y - cy) > FRAME) {
    outcome = 'MISS';
    s.banner = kicker === 'home' ? 'MELESET! RAKA!' : 'MELESET! SAKA!';
  } else if (zoneOf(s.aim.y) === s.keeperDive) {
    outcome = 'SAVED';
    s.banner = kicker === 'home' ? 'DISELAMATKAN EKO!' : 'DISELAMATKAN YOGA!';
  } else {
    outcome = 'GOAL';
    s.banner = kicker === 'home' ? 'GOL! RAKA!' : 'GOL! SAKA!';
    s.score[kicker] += 1;
  }
  s.result = outcome;
  s.kicks[kicker].push(outcome);
  s.bannerT = 1.4;
  s.resultT = 0;
  s.phase = 'result';
  s.crowd = outcome === 'GOAL' ? 1 : 0.6;
}

function kicksLeft(s, team) {
  return PENALTY_KICKS - s.kicks[team].length;
}

function checkDone(s) {
  const { home, away } = s.score;
  if (s.round > PENALTY_KICKS) {
    if (s.kicks.home.length === s.kicks.away.length && home !== away) {
      s.winner = home > away ? 'home' : 'away';
      s.phase = 'done';
    }
    return;
  }
  if (home > away + kicksLeft(s, 'away')) {
    s.winner = 'home';
    s.phase = 'done';
  } else if (away > home + kicksLeft(s, 'home')) {
    s.winner = 'away';
    s.phase = 'done';
  } else if (s.kicks.home.length === PENALTY_KICKS && s.kicks.away.length === PENALTY_KICKS) {
    if (home !== away) {
      s.winner = home > away ? 'home' : 'away';
      s.phase = 'done';
    }
  }
}

function nextKick(s) {
  const cy = PITCH.y + PITCH.h / 2;
  s.result = null;
  s.banner = null;
  if (s.turn === 'home') {
    s.turn = 'away';
  } else {
    s.turn = 'home';
    s.round += 1;
  }
  s.aim = { x: PITCH.x + PITCH.w + 8, y: cy };
  s.aimT = 0;
  s.keeper = { x: PITCH.x + PITCH.w - 14, y: cy };
  s.ball = { x: PITCH.x + PITCH.w - SPOT_DX, y: cy, sx: 0, sy: 0, tx: 0, ty: 0, f: 0 };
  s.phase = 'aim';
  s.crowd = Math.max(0.4, s.crowd - 0.2);
  void keeperFor;
}

export function stepShootout(s, input, dt) {
  if (s.phase === 'done') return;
  const cy = PITCH.y + PITCH.h / 2;

  if (s.phase === 'aim') {
    if (s.turn === 'home') {
      const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      s.aim.y = Math.max(cy - AIM_Y_MAX, Math.min(cy + AIM_Y_MAX, s.aim.y + ay * 260 * dt));
      s.aim.x = Math.max(PITCH.x + PITCH.w - 4, Math.min(PITCH.x + PITCH.w + 22, s.aim.x + ax * 60 * dt));
      const held = input.shootHeld || input.pointer.down;
      const edge = held && !(s.prevHeld || s.prevPointer);
      s.prevHeld = input.shootHeld;
      s.prevPointer = input.pointer.down;
      if (edge) startFlight(s);
    } else {
      s.aimT += dt;
      if (s.aimT > 0.7) {
        const rng = rngFor(s);
        const pick = Math.floor(rng() * 3) - 1;
        s.aim.y = cy + pick * 46 + (rng() - 0.5) * 20;
        s.aim.x = PITCH.x + PITCH.w + 8;
        startFlight(s);
      }
    }
    return;
  }

  if (s.phase === 'flight') {
    s.flightT += dt;
    const f = Math.min(1, s.flightT / 0.35);
    s.ball.f = f;
    s.ball.x = s.ball.sx + (s.ball.tx - s.ball.sx) * f;
    s.ball.y = s.ball.sy + (s.ball.ty - s.ball.sy) * f;
    const diveY = cy + s.keeperDive * 46;
    s.keeper.y += (diveY - s.keeper.y) * Math.min(1, dt * 14);
    s.keeper.x = PITCH.x + PITCH.w - 14 + f * 10;
    if (f >= 1) resolveKick(s);
    return;
  }

  if (s.phase === 'result') {
    s.resultT += dt;
    s.bannerT -= dt;
    s.crowd = Math.max(0.4, s.crowd - dt * 0.15);
    if (s.resultT > 1.5) {
      checkDone(s);
      if (s.phase !== 'done') nextKick(s);
    }
  }
}
