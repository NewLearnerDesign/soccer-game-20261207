// Garuda Derby — deterministic screenshot scenes.
// One job: build the exact match states the screenshots show (?shot=start|play|goal|end).

import { createMatch, controlledPlayer } from './world.js';
import { createShootout } from './penalty.js';
import { PITCH } from './config.js';

function place(match, team, role, fx, fy) {
  const p = match.players.find((q) => q.team === team && q.role === role);
  p.x = PITCH.x + fx * PITCH.w;
  p.y = PITCH.y + fy * PITCH.h;
  return p;
}

export function buildShot(name) {
  const match = createMatch();
  const me = controlledPlayer(match);
  if (name === 'start') {
    match.clock = 0;
    match.score = { home: 0, away: 0 };
    match.ball.owner = me;
    match.ball.x = me.x + 18;
    match.ball.y = me.y + 10;
    match.crowd = 0.3;
    return match;
  }
  if (name === 'play') {
    match.clock = 72;
    match.score = { home: 1, away: 1 };
    place(match, 'home', 'MF', 0.42, 0.62);
    place(match, 'away', 'DF', 0.72, 0.42);
    place(match, 'away', 'MF', 0.62, 0.58);
    place(match, 'away', 'ST', 0.56, 0.34);
    me.x = PITCH.x + 0.66 * PITCH.w;
    me.y = PITCH.y + 0.52 * PITCH.h;
    me.stamina = 58;
    match.ball.owner = me;
    match.ball.x = me.x + 18;
    match.ball.y = me.y + 10;
    match.crowd = 0.45;
    return match;
  }
  if (name === 'goal') {
    match.clock = 107;
    match.score = { home: 2, away: 1 };
    match.phase = 'goal';
    match.banner = 'GOOOL! GARUDA!';
    match.bannerT = 2.6;
    match.crowd = 1;
    match.ball.owner = null;
    match.ball.x = PITCH.x + PITCH.w + 14;
    match.ball.y = PITCH.y + PITCH.h / 2 - 12;
    me.x = PITCH.x + 0.8 * PITCH.w;
    me.y = PITCH.y + 0.42 * PITCH.h;
    place(match, 'home', 'MF', 0.62, 0.6);
    place(match, 'away', 'GK', 0.94, 0.56);
    place(match, 'away', 'DF', 0.8, 0.66);
    return match;
  }
  if (name === 'end') {
    match.clock = 120;
    match.score = { home: 2, away: 1 };
    match.phase = 'fulltime';
    match.crowd = 0.8;
    match.stats = { shots: { home: 9, away: 6 }, saves: { home: 3, away: 2 } };
    return match;
  }
  return match;
}

// Penalty shootout scene (v3): third round, Garuda leads 2-1, Raka lining
// up the kick at the top corner while Eko waits on his line.
export function buildShootoutShot() {
  const s = createShootout();
  s.round = 3;
  s.kicks = { home: ['GOAL', 'GOAL'], away: ['GOAL', 'MISS'] };
  s.score = { home: 2, away: 1 };
  s.turn = 'home';
  s.phase = 'aim';
  s.aim = { x: PITCH.x + PITCH.w + 8, y: PITCH.y + PITCH.h / 2 - 52 };
  s.crowd = 0.7;
  return s;
}
