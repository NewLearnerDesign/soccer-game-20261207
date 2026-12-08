// Garuda Derby — the match state and its rules.
// One job: hold every player, the ball, the score and the clock, and step them.

import { PITCH, GOAL, MATCH_SECONDS, SPEED, STAMINA, BALL, SHOOT_CHARGE_SECONDS } from './config.js';

const HOME_SQUAD = [
  { role: 'GK', num: 1, name: 'Yoga', x: 0.06, y: 0.5 },
  { role: 'DF', num: 2, name: 'Dedi', x: 0.24, y: 0.22 },
  { role: 'DF', num: 4, name: 'Agus', x: 0.24, y: 0.78 },
  { role: 'MF', num: 7, name: 'Bima', x: 0.42, y: 0.5 },
  { role: 'ST', num: 10, name: 'Raka', x: 0.5, y: 0.5 },
];
const AWAY_SQUAD = [
  { role: 'GK', num: 1, name: 'Eko', x: 0.94, y: 0.5 },
  { role: 'DF', num: 3, name: 'Tono', x: 0.76, y: 0.22 },
  { role: 'DF', num: 5, name: 'Fajar', x: 0.76, y: 0.78 },
  { role: 'MF', num: 8, name: 'Rian', x: 0.58, y: 0.5 },
  { role: 'ST', num: 9, name: 'Saka', x: 0.5, y: 0.34 },
];

function squad(team, defs) {
  return defs.map((d) => ({
    team,
    role: d.role,
    num: d.num,
    name: d.name,
    hx: d.x,
    hy: d.y,
    x: PITCH.x + d.x * PITCH.w,
    y: PITCH.y + d.y * PITCH.h,
    vx: 0,
    vy: 0,
    stamina: STAMINA.max,
    face: team === 'home' ? 1 : -1,
  }));
}

export function createMatch() {
  return {
    clock: 0,
    score: { home: 0, away: 0 },
    phase: 'play',
    banner: null,
    bannerT: 0,
    crowd: 0.25,
    charge: 0,
    charging: false,
    stats: { shots: { home: 0, away: 0 }, saves: { home: 0, away: 0 } },
    players: [...squad('home', HOME_SQUAD), ...squad('away', AWAY_SQUAD)],
    ball: { x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2, vx: 0, vy: 0, owner: null, lastTouch: 'home', passTarget: null, freeUntil: 0 },
  };
}

export function controlledPlayer(match) {
  return match.players.find((p) => p.team === 'home' && p.role === 'ST');
}

function kickoffPositions(match, attacking) {
  for (const p of match.players) {
    p.x = PITCH.x + p.hx * PITCH.w;
    p.y = PITCH.y + p.hy * PITCH.h;
    p.vx = 0;
    p.vy = 0;
  }
  match.ball.x = PITCH.x + PITCH.w / 2;
  match.ball.y = PITCH.y + PITCH.h / 2;
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.ball.owner = attacking === 'home' ? controlledPlayer(match) : match.players.find((p) => p.team === 'away' && p.role === 'ST');
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) return;
  const s = Math.min(speed, d / dt);
  p.x += (dx / d) * s * dt;
  p.y += (dy / d) * s * dt;
  p.face = dx >= 0 ? 1 : -1;
}

function stepAI(match, dt) {
  const ball = match.ball;
  for (const p of match.players) {
    if (p.team === 'home' && p.role === 'ST') continue;
    const isKeeper = p.role === 'GK';
    const attackDir = p.team === 'home' ? 1 : -1;
    if (isKeeper) {
      const gx = p.team === 'home' ? PITCH.x + 14 : PITCH.x + PITCH.w - 14;
      const gy = PITCH.y + PITCH.h / 2 + Math.max(-GOAL.half, Math.min(GOAL.half, (ball.y - (PITCH.y + PITCH.h / 2)) * 0.5));
      moveToward(p, gx, gy, SPEED.keeper, dt);
      // Distribution: a keeper with the ball plays it out to the nearest mate.
      if (ball.owner === p) {
        const mates = match.players.filter((q) => q.team === p.team && q.role !== 'GK');
        const target = mates.reduce((a, b) => (Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b));
        const dx = target.x - ball.x;
        const dy = target.y - ball.y;
        const d = Math.hypot(dx, dy) || 1;
        ball.owner = null;
        ball.vx = (dx / d) * 520;
        ball.vy = (dy / d) * 520;
        ball.passTarget = target;
        ball.lastTouch = p.team;
      }
      continue;
    }
    // Loose ball: the closest outfield player of each team chases it.
    if (ball.owner === null) {
      const chasers = match.players.filter((q) => q.team === p.team && q.role !== 'GK');
      const closest = chasers.reduce((a, b) => (Math.hypot(a.x - ball.x, a.y - ball.y) < Math.hypot(b.x - ball.x, b.y - ball.y) ? a : b));
      if (p === closest) {
        moveToward(p, ball.x, ball.y, SPEED.ai + 10, dt);
      } else {
        const sx = PITCH.x + (p.hx + attackDir * 0.08) * PITCH.w;
        const sy = PITCH.y + p.hy * PITCH.h;
        moveToward(p, sx, sy, SPEED.ai * 0.7, dt);
      }
      continue;
    }
    // The carrier dribbles at the opponent's goal and shoots when close,
    // veering around the nearest defender instead of running through him.
    if (ball.owner === p) {
      const goalX = p.team === 'home' ? PITCH.x + PITCH.w - 30 : PITCH.x + 30;
      const foes = match.players.filter((q) => q.team !== p.team && q.role !== 'GK');
      const nearest = foes.reduce((a, b) => (Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b));
      const nearDist = Math.hypot(nearest.x - p.x, nearest.y - p.y);
      const goalY =
        nearDist < 150
          ? PITCH.y + PITCH.h / 2 + (nearest.y > p.y ? -52 : 52)
          : PITCH.y + PITCH.h / 2 + (p.y > PITCH.y + PITCH.h / 2 ? -24 : 24);
      moveToward(p, goalX, goalY, SPEED.ai + 13, dt);
      const distGoal = p.team === 'home' ? PITCH.x + PITCH.w - p.x : p.x - PITCH.x;
      if (distGoal < 200) {
        const gy = PITCH.y + PITCH.h / 2 + (p.y > PITCH.y + PITCH.h / 2 ? -48 : 48);
        const dx = goalX - ball.x;
        const dy = gy - ball.y;
        const d = Math.hypot(dx, dy) || 1;
        ball.owner = null;
        ball.vx = (dx / d) * 540;
        ball.vy = (dy / d) * 540;
        ball.lastTouch = p.team;
        match.stats.shots[p.team] += 1;
      }
      continue;
    }
    const carrier = ball.owner;
    const myTeamHasBall = carrier !== null && carrier.team === p.team;
    if (!myTeamHasBall && carrier !== null) {
      // Press: the closest outfield player chases the carrier, the rest hold shape.
      const closest = match.players
        .filter((q) => q.team === p.team && q.role !== 'GK')
        .reduce((a, b) => (Math.hypot(a.x - carrier.x, a.y - carrier.y) < Math.hypot(b.x - carrier.x, b.y - carrier.y) ? a : b));
      if (p === closest) {
        // The presser hunts the controlled striker harder than an AI carrier.
        const chase = carrier.team === 'home' && carrier.role === 'ST' ? SPEED.ai + 18 : SPEED.ai + 7;
        moveToward(p, carrier.x, carrier.y, chase, dt);
      } else {
        const sx = PITCH.x + (p.hx + attackDir * 0.08) * PITCH.w;
        const sy = PITCH.y + p.hy * PITCH.h + (ball.y - (PITCH.y + PITCH.h / 2)) * 0.12;
        moveToward(p, sx, sy, SPEED.ai * 0.7, dt);
      }
    } else {
      // Support: drift to a spot ahead of the ball, ready for a pass.
      const sx = PITCH.x + (p.hx + attackDir * 0.1 + (ball.x - (PITCH.x + PITCH.w / 2)) / PITCH.w * 0.15) * PITCH.w;
      const sy = PITCH.y + p.hy * PITCH.h;
      moveToward(p, sx, sy, SPEED.ai * 0.75, dt);
    }
  }
}

function stepBall(match, dt) {
  const ball = match.ball;
  if (ball.owner) {
    const o = ball.owner;
    ball.x = o.x + o.face * 18;
    ball.y = o.y + 10;
    ball.vx = 0;
    ball.vy = 0;
    return;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const damp = Math.exp(-BALL.friction * dt);
  ball.vx *= damp;
  ball.vy *= damp;
  if (Math.hypot(ball.vx, ball.vy) < 12) {
    ball.vx = 0;
    ball.vy = 0;
  }
  // Walls: bounce off the touchlines, goals handled by goal detection.
  const top = PITCH.y;
  const bottom = PITCH.y + PITCH.h;
  if (ball.y < top + 6) {
    ball.y = top + 6;
    ball.vy = Math.abs(ball.vy);
  }
  if (ball.y > bottom - 6) {
    ball.y = bottom - 6;
    ball.vy = -Math.abs(ball.vy);
  }
  // Capture: a slow ball near a player is trapped; a pass reaches its target;
  // a keeper can smother even a fast shot when it is right on him.
  if (match.clock >= (ball.freeUntil ?? 0)) {
    for (const p of match.players) {
      const speed = Math.hypot(ball.vx, ball.vy);
      const dist = Math.hypot(p.x - ball.x, p.y - ball.y);
      const isPass = ball.passTarget === p && dist < 42;
      const keeperSave = p.role === 'GK' && speed > 260 && dist < 44;
      if (!isPass && !keeperSave && speed > 260) continue;
      if (isPass || keeperSave || dist < BALL.capture) {
        ball.owner = p;
        ball.lastTouch = p.team;
        ball.passTarget = null;
        match.possessionSince = match.clock;
        if (keeperSave) match.stats.saves[p.team] += 1;
        break;
      }
    }
  }
}

function checkGoal(match) {
  const ball = match.ball;
  const cy = PITCH.y + PITCH.h / 2;
  const left = PITCH.x;
  const right = PITCH.x + PITCH.w;
  if (ball.owner) return;
  if (ball.x < left - 4 && Math.abs(ball.y - cy) < GOAL.half) {
    match.score.away += 1;
    celebrate(match, 'away');
  } else if (ball.x > right + 4 && Math.abs(ball.y - cy) < GOAL.half) {
    match.score.home += 1;
    celebrate(match, 'home');
  } else if (ball.x < left - 30 || ball.x > right + 30) {
    // Out behind the goal but wide: goal kick, ball back to the keeper.
    match.ball.x = PITCH.x + PITCH.w / 2;
    match.ball.y = PITCH.y + PITCH.h / 2;
    match.ball.vx = 0;
    match.ball.vy = 0;
    match.ball.owner = match.players.find((p) => p.role === 'GK' && p.team === match.ball.lastTouch) ?? null;
  }
}

function celebrate(match, team) {
  match.phase = 'goal';
  match.banner = team === 'home' ? 'GOOOL! GARUDA!' : 'GOAL KOMODO';
  match.bannerT = 2.6;
  match.crowd = 1;
  match.ball.vx = 0;
  match.ball.vy = 0;
}

export function stepMatch(match, input, dt) {
  if (match.phase === 'fulltime') return;
  if (match.phase === 'goal') {
    match.bannerT -= dt;
    match.crowd = Math.max(0.25, match.crowd - dt * 0.2);
    if (match.bannerT <= 0) {
      match.phase = 'play';
      match.banner = null;
      kickoffPositions(match, match.ball.lastTouch === 'home' ? 'away' : 'home');
    }
    return;
  }

  match.clock += dt;
  if (match.clock >= MATCH_SECONDS) {
    match.clock = MATCH_SECONDS;
    match.phase = 'fulltime';
    match.banner = null;
    return;
  }

  const me = controlledPlayer(match);
  const ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const moving = ix !== 0 || iy !== 0;
  const wantSprint = input.sprint && me.stamina > 1 && moving;
  if (wantSprint) me.stamina = Math.max(0, me.stamina - STAMINA.drain * dt);
  else me.stamina = Math.min(STAMINA.max, me.stamina + STAMINA.regen * dt);
  const speed = wantSprint ? SPEED.sprint : SPEED.walk;
  if (moving) {
    const d = Math.hypot(ix, iy);
    me.x += (ix / d) * speed * dt;
    me.y += (iy / d) * speed * dt;
    me.face = ix !== 0 ? Math.sign(ix) : me.face;
  }
  me.x = Math.max(PITCH.x + 10, Math.min(PITCH.x + PITCH.w - 10, me.x));
  me.y = Math.max(PITCH.y + 10, Math.min(PITCH.y + PITCH.h - 10, me.y));

  // Pass: to the teammate best placed ahead of the ball.
  if (input.pass && match.ball.owner === me) {
    const mates = match.players.filter((p) => p.team === 'home' && p !== me && p.role !== 'GK');
    const target = mates.reduce((a, b) => (b.x > a.x ? b : a));
    const dx = target.x - match.ball.x;
    const dy = target.y - match.ball.y;
    const d = Math.hypot(dx, dy);
    match.ball.owner = null;
    match.ball.vx = (dx / d) * BALL.pass;
    match.ball.vy = (dy / d) * BALL.pass;
    match.ball.passTarget = target;
    match.ball.lastTouch = 'home';
    input.pass = false;
  }

  // Shoot: hold to charge, release to strike at the far goal.
  if (match.ball.owner === me) {
    if (input.shootHeld) {
      match.charging = true;
      match.charge = Math.min(1, match.charge + dt / SHOOT_CHARGE_SECONDS);
    } else if (match.charging) {
      const gy = PITCH.y + PITCH.h / 2 + (me.y > PITCH.y + PITCH.h / 2 ? -44 : 44);
      const dx = PITCH.x + PITCH.w - match.ball.x;
      const dy = gy - match.ball.y;
      const d = Math.hypot(dx, dy);
      const power = BALL.shotMin + (BALL.shotMax - BALL.shotMin) * match.charge;
      match.ball.owner = null;
      match.ball.vx = (dx / d) * power;
      match.ball.vy = (dy / d) * power;
      match.ball.lastTouch = 'home';
      match.stats.shots.home += 1;
      match.charging = false;
      match.charge = 0;
    }
  } else {
    match.charging = false;
    match.charge = 0;
  }

  // Tackle: nearest opponent can steal a slow ball from the carrier.
  if (match.ball.owner && match.ball.owner.team === 'away') {
    const carrier = match.ball.owner;
    if (Math.hypot(me.x - carrier.x, me.y - carrier.y) < 30 && input.pass) {
      match.ball.owner = me;
      match.ball.lastTouch = 'home';
      input.pass = false;
    }
  }

  stepAI(match, dt);
  // Tackle: only the closest defender (the presser) can poke the ball loose,
  // and never in the first breath after a player gains possession.
  if (match.ball.owner && match.clock - (match.possessionSince ?? 0) > 0.8) {
    const carrier = match.ball.owner;
    const presser = match.players
      .filter((q) => q.team !== carrier.team && q.role !== 'GK' && !(q.team === 'home' && q.role === 'ST'))
      .reduce((a, b) => (Math.hypot(a.x - carrier.x, a.y - carrier.y) < Math.hypot(b.x - carrier.x, b.y - carrier.y) ? a : b));
    if (Math.hypot(presser.x - carrier.x, presser.y - carrier.y) < 22) {
      const dx = carrier.x - presser.x;
      const dy = carrier.y - presser.y;
      const d = Math.hypot(dx, dy) || 1;
      match.ball.owner = null;
      match.ball.vx = (dx / d) * 240 + 60;
      match.ball.vy = (dy / d) * 240;
      match.ball.lastTouch = presser.team;
      match.ball.passTarget = null;
      match.ball.freeUntil = match.clock + 0.7;
    }
  }
  stepBall(match, dt);
  checkGoal(match);
  match.crowd = Math.max(0.25, match.crowd - dt * 0.05);
}
