import { Client, Room } from "colyseus.js";
import type { ClientMessage, GameSnapshot } from "@rsc/shared";

const endpoint = process.env.EXPO_PUBLIC_COLYSEUS_URL || "wss://rsc-colyseus.onrender.com";
export const colyseusClient = new Client(endpoint);

export async function createOrJoinRoom(roomCode: string | undefined, name: string): Promise<Room> {
  if (roomCode) {
    const room = await colyseusClient.join("diner", { roomCode, name });
    (room as any).__roomCode = roomCode;
    return room;
  }
  const code = generateRoomCode();
  const room = await colyseusClient.joinOrCreate("diner", { roomCode: code, name, create: true });
  (room as any).__roomCode = code;
  return room;
}

export function sendMessage(room: Room, msg: ClientMessage) {
  room.send(msg.type, msg);
}

export function onSnapshot(room: Room, cb: (snapshot: GameSnapshot, lastProcessedSeq?: number) => void) {
  room.onMessage("snapshot", (payload: { snapshot: GameSnapshot; lastProcessedSeq?: number }) => {
    cb(payload.snapshot, payload.lastProcessedSeq);
  });
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
