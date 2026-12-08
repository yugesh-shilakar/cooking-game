import { Schema, type } from "@colyseus/schema";

export class DinerRoomState extends Schema {
  @type("number") tick = 0;
  @type("number") timeRemainingMs = 0;
  @type("number") score = 0;
  @type("number") stars = 0;
}
