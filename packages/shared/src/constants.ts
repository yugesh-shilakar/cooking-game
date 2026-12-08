export const TICK_RATE = 20;
export const MAX_PLAYERS = 4;
export const ROOM_CODE_LENGTH = 6;
export const RECONNECT_WINDOW_MS = 60_000;
export const MATCH_DURATION_MS = 180_000;

export const PLAYER_SPEED = 2.4; // tiles/sec, server authoritative
export const INTERACT_RADIUS = 0.9;

export const STATION_TYPES = [
  "crate",
  "counter",
  "cutting_board",
  "stove",
  "plate_station",
  "serve",
  "trash",
] as const;

export type StationType = (typeof STATION_TYPES)[number];
