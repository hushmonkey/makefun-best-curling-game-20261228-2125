// Tuning constants for the sheet, stones and physics. One file, one job:
// the numbers everything else reads, named for what they are.
export const WIDTH = 960;
export const HEIGHT = 640;
export const STONE_R = 15;
export const COLLISION_RADIUS = STONE_R * 2.05;
export const FRICTION = 0.986;
export const SWEEP_FRICTION = 0.993;
export const CURL = 0.0016;
export const CURL_MAX = 0.45;
export const REST_SPEED = 0.10;
export const BOUNCE = 0.30;
export const ENDS = 8;
export const STONES_PER_TEAM = 8;
export const HOUSE_R = [110, 72, 34];      // outer ring, middle ring, button
export const HOUSE_CENTER_X = WIDTH * 0.5;
export const TEE_Y_TOP = 110;
export const TEE_Y_BOT = HEIGHT - 110;
export const HOG_Y_TOP = 170;
export const HOG_Y_BOT = HEIGHT - 170;
export const BACK_Y_TOP = 56;
export const BACK_Y_BOT = HEIGHT - 56;
export const SIDE_X = 40;
export const TEAMS = ['gold', 'crimson'];
export const TEAM_NAMES = { gold: 'Gold', crimson: 'Crimson' };
export const TEAM_COLORS = { gold: '#e8c547', crimson: '#c0392b' };
