// Garuda Derby — configuration: pitch, teams, match rules.
// One job: every number the game balances on lives here.

export const VIEW = { w: 1280, h: 800 };
export const PITCH = { x: 90, y: 110, w: 1100, h: 560 };
export const GOAL = { half: 70, depth: 26 };
export const MATCH_SECONDS = 120;
export const PLAYER_R = 14;
export const BALL_R = 8;

export const TEAMS = {
  home: {
    key: 'home',
    name: 'GARUDA FC',
    short: 'GAR',
    color: '#d21f2b',
    trim: '#ffffff',
    keeper: '#f5c518',
  },
  away: {
    key: 'away',
    name: 'KOMODO UTD',
    short: 'KOM',
    color: '#0e7a3d',
    trim: '#e8f5e9',
    keeper: '#ff8c00',
  },
};

export const SPEED = { walk: 175, sprint: 265, ai: 165, keeper: 230 };
export const STAMINA = { max: 100, drain: 32, regen: 16 };
export const BALL = { friction: 2.2, pass: 430, shotMin: 460, shotMax: 640, capture: 26 };
export const SHOOT_CHARGE_SECONDS = 0.9;
