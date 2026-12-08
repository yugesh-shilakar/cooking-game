import { z } from "zod";

export const RoomCodeSchema = z.string().regex(/^[A-Z0-9]{6}$/);
export type RoomCode = z.infer<typeof RoomCodeSchema>;

export const Vector2Schema = z.object({ x: z.number(), y: z.number() });
export type Vector2 = z.infer<typeof Vector2Schema>;

export const InputMoveSchema = z.object({
  type: z.literal("inputMove"),
  seq: z.number().int().nonnegative(),
  tick: z.number().int().nonnegative(),
  move: Vector2Schema,
});

export const InteractSchema = z.object({
  type: z.literal("interact"),
  seq: z.number().int().nonnegative(),
  stationId: z.string(),
  action: z.enum(["pickup", "drop", "use"]),
});

export const JoinRoomSchema = z.object({
  type: z.literal("joinRoom"),
  roomCode: RoomCodeSchema,
  accessToken: z.string().optional(),
});

export const ClientMessageSchema = z.discriminatedUnion("type", [
  InputMoveSchema,
  InteractSchema,
  JoinRoomSchema,
]);

export type ClientMessage = z.infer<typeof ClientMessageSchema>;

export type ItemState = "raw" | "chopped" | "cooking" | "cooked" | "burnt" | "plated";

export interface Item {
  id: string;
  kind: string;
  state: ItemState;
}

export interface Station {
  id: string;
  type: "crate" | "counter" | "cutting_board" | "stove" | "plate_station" | "serve" | "trash";
  x: number;
  y: number;
  busyUntil?: number;
  item?: Item;
}

export interface PlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  heldItem?: Item;
  connected: boolean;
}

export interface Order {
  id: string;
  recipeId: string;
  expiresAt: number;
}

export interface GameSnapshot {
  tick: number;
  timeRemainingMs: number;
  score: number;
  stars: number;
  players: Record<string, PlayerState>;
  stations: Record<string, Station>;
  orders: Order[];
}

export type ServerEvent =
  | { type: "welcome"; playerId: string; roomCode: string; seed: number; tick: number }
  | { type: "snapshot"; snapshot: GameSnapshot; lastProcessedSeq?: number }
  | { type: "event"; name: string; payload?: unknown }
  | { type: "matchEnd"; score: number; stars: number };
