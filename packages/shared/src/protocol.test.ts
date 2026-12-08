import test from "node:test";
import assert from "node:assert/strict";
import { RoomCodeSchema, ClientMessageSchema } from "./protocol.js";

test("room code validates 6-char uppercase alnum", () => {
  assert.equal(RoomCodeSchema.safeParse("ABC123").success, true);
  assert.equal(RoomCodeSchema.safeParse("abc123").success, false);
  assert.equal(RoomCodeSchema.safeParse("AB12").success, false);
});

test("client move message validates", () => {
  const res = ClientMessageSchema.safeParse({
    type: "inputMove",
    seq: 1,
    tick: 10,
    move: { x: 0, y: 1 },
  });
  assert.equal(res.success, true);
});
