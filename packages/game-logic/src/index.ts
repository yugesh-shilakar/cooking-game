import { INTERACT_RADIUS, MATCH_DURATION_MS, PLAYER_SPEED, type GameSnapshot, type Item, type Order, type PlayerState, type Station } from "@rsc/shared";

export interface GameState extends GameSnapshot {
  seed: number;
  nextOrderAt: number;
}

export function createInitialState(seed: number): GameState {
  return {
    seed,
    tick: 0,
    timeRemainingMs: MATCH_DURATION_MS,
    score: 0,
    stars: 0,
    players: {},
    stations: createDinerStations(),
    orders: [],
    nextOrderAt: 5_000,
  };
}

export function createDinerStations(): Record<string, Station> {
  const stations: Station[] = [
    { id: "crate-lettuce", type: "crate", x: 1, y: 1, item: { id: "i-lettuce-src", kind: "lettuce", state: "raw" } },
    { id: "crate-patty", type: "crate", x: 1, y: 2, item: { id: "i-patty-src", kind: "patty", state: "raw" } },
    { id: "cut-1", type: "cutting_board", x: 3, y: 1 },
    { id: "stove-1", type: "stove", x: 4, y: 1 },
    { id: "plate-1", type: "plate_station", x: 5, y: 1 },
    { id: "serve-1", type: "serve", x: 6, y: 2 },
    { id: "trash-1", type: "trash", x: 6, y: 1 },
    { id: "counter-1", type: "counter", x: 3, y: 3 },
  ];
  return Object.fromEntries(stations.map((s) => [s.id, s]));
}

export function addPlayer(state: GameState, id: string, name: string): void {
  const idx = Object.keys(state.players).length;
  state.players[id] = { id, name, x: 2 + idx * 0.8, y: 3, connected: true };
}

export function applyMove(state: GameState, playerId: string, move: { x: number; y: number }, dtSec: number): void {
  const p = state.players[playerId];
  if (!p) return;
  const len = Math.hypot(move.x, move.y) || 1;
  const nx = move.x / Math.max(1, len);
  const ny = move.y / Math.max(1, len);
  p.x = clamp(p.x + nx * PLAYER_SPEED * dtSec, 0.5, 7.5);
  p.y = clamp(p.y + ny * PLAYER_SPEED * dtSec, 0.5, 5.5);
}

export function canInteract(p: PlayerState, s: Station): boolean {
  return Math.hypot(p.x - s.x, p.y - s.y) <= INTERACT_RADIUS;
}

export function interact(state: GameState, playerId: string, stationId: string, action: "pickup" | "drop" | "use"): { ok: boolean; reason?: string } {
  const p = state.players[playerId];
  const s = state.stations[stationId];
  if (!p || !s) return { ok: false, reason: "not_found" };
  if (!canInteract(p, s)) return { ok: false, reason: "too_far" };

  if (action === "pickup") {
    if (p.heldItem || !s.item) return { ok: false, reason: "invalid_pickup" };
    p.heldItem = s.item;
    if (s.type !== "crate") s.item = undefined;
    else s.item = { ...s.item, id: `${s.item.kind}-${state.tick}-${Math.random().toString(36).slice(2, 6)}` };
    return { ok: true };
  }

  if (action === "drop") {
    if (!p.heldItem || s.item) return { ok: false, reason: "invalid_drop" };
    if (s.type === "trash") { p.heldItem = undefined; return { ok: true }; }
    s.item = p.heldItem;
    p.heldItem = undefined;
    return { ok: true };
  }

  if (action === "use") {
    if (s.type === "cutting_board" && s.item && s.item.state === "raw") { s.item.state = "chopped"; return { ok: true }; }
    if (s.type === "stove" && s.item && (s.item.state === "raw" || s.item.state === "chopped")) { s.item.state = "cooked"; return { ok: true }; }
    if (s.type === "plate_station" && s.item && s.item.state === "cooked") { s.item.state = "plated"; return { ok: true }; }
    if (s.type === "serve" && s.item && s.item.state === "plated") {
      const orderIdx = state.orders.findIndex((o) => recipeMatches(o.recipeId, s.item!.kind));
      if (orderIdx >= 0) {
        state.orders.splice(orderIdx, 1);
        state.score += 25;
        s.item = undefined;
        return { ok: true };
      }
      return { ok: false, reason: "no_matching_order" };
    }
  }
  return { ok: false, reason: "invalid_action" };
}

function recipeMatches(recipeId: string, kind: string): boolean {
  if (recipeId === "salad") return kind === "lettuce";
  if (recipeId === "burger") return kind === "patty";
  return false;
}

export function tick(state: GameState, dtMs: number): void {
  state.tick += 1;
  state.timeRemainingMs = Math.max(0, state.timeRemainingMs - dtMs);
  if (state.timeRemainingMs <= 0) { state.stars = calcStars(state.score); return; }

  state.nextOrderAt -= dtMs;
  if (state.nextOrderAt <= 0 && state.orders.length < 3) {
    state.orders.push(spawnOrder(state));
    state.nextOrderAt = 12_000;
  }

  const now = MATCH_DURATION_MS - state.timeRemainingMs;
  state.orders = state.orders.filter((o) => o.expiresAt > now);
  state.stars = calcStars(state.score);
}

function spawnOrder(state: GameState): Order {
  const recipeId = state.tick % 2 === 0 ? "salad" : "burger";
  const now = MATCH_DURATION_MS - state.timeRemainingMs;
  return { id: `ord-${state.tick}`, recipeId, expiresAt: now + 30_000 };
}

export function calcStars(score: number): number {
  if (score >= 100) return 3;
  if (score >= 60) return 2;
  if (score >= 30) return 1;
  return 0;
}

function clamp(v: number, min: number, max: number): number { return Math.max(min, Math.min(max, v)); }
