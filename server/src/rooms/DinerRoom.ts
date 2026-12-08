import colyseus, { type Client } from "colyseus";
import { randomInt } from "crypto";
import { ClientMessageSchema, MAX_PLAYERS, ROOM_CODE_LENGTH, TICK_RATE, type GameSnapshot } from "@rsc/shared";
import { addPlayer, applyMove, createInitialState, interact, tick, type GameState } from "@rsc/game-logic";
import { DinerRoomState } from "../state/DinerRoomState.js";

interface JoinOptions {
  roomCode?: string;
  name?: string;
  create?: boolean;
  accessToken?: string;
}

export class DinerRoom extends colyseus.Room<DinerRoomState> {
  maxClients = MAX_PLAYERS;
  private game!: GameState;
  private roomCode!: string;
  private lastSeqByClient = new Map<string, number>();

  onCreate(options: JoinOptions) {
    this.roomCode = (options.roomCode || makeRoomCode()).toUpperCase();
    this.setMetadata({ roomCode: this.roomCode, mode: "diner_coop" });
    this.setState(new DinerRoomState());
    this.game = createInitialState(randomInt(1, 1_000_000));
    this.setSimulationInterval((dt) => this.onTick(dt), 1000 / TICK_RATE);

    this.onMessage("*", (client, type, message) => {
      const payload = typeof message === "object" && message ? { type, ...(message as any) } : { type, message };
      const parsed = ClientMessageSchema.safeParse(payload);
      if (!parsed.success) return;
      this.handleClientMessage(client, parsed.data);
    });

    console.log(`[DinerRoom] created ${this.roomCode}`);
  }

  onJoin(client: Client, options: JoinOptions) {
    const name = options.name?.slice(0, 20) || `Chef-${client.sessionId.slice(0, 4)}`;
    addPlayer(this.game, client.sessionId, name);
    client.send("welcome", { playerId: client.sessionId, roomCode: this.roomCode, seed: this.game.seed, tick: this.game.tick });
    this.broadcastSnapshot(client.sessionId);
  }

  onLeave(client: Client) {
    const p = this.game.players[client.sessionId];
    if (p) p.connected = false;
    this.lastSeqByClient.delete(client.sessionId);
  }

  private handleClientMessage(client: Client, msg: any) {
    if (msg.type === "inputMove") {
      this.lastSeqByClient.set(client.sessionId, msg.seq);
      applyMove(this.game, client.sessionId, msg.move, 1 / TICK_RATE);
    }
    if (msg.type === "interact") {
      this.lastSeqByClient.set(client.sessionId, msg.seq);
      const res = interact(this.game, client.sessionId, msg.stationId, msg.action);
      if (!res.ok) client.send("event", { name: "actionRejected", payload: res });
    }
  }

  private onTick(dtMs: number) {
    tick(this.game, dtMs);
    this.syncState();
    if (this.game.timeRemainingMs <= 0) {
      this.broadcast("matchEnd", { score: this.game.score, stars: this.game.stars });
      this.disconnect();
      return;
    }
    if (this.game.tick % 2 === 0) this.broadcastSnapshot();
  }

  private syncState() {
    this.state.tick = this.game.tick;
    this.state.timeRemainingMs = this.game.timeRemainingMs;
    this.state.score = this.game.score;
    this.state.stars = this.game.stars;
  }

  private broadcastSnapshot(targetClientId?: string) {
    const snapshot: GameSnapshot = {
      tick: this.game.tick,
      timeRemainingMs: this.game.timeRemainingMs,
      score: this.game.score,
      stars: this.game.stars,
      players: this.game.players,
      stations: this.game.stations,
      orders: this.game.orders,
    };
    const payload = (clientId?: string) => ({ snapshot, lastProcessedSeq: clientId ? this.lastSeqByClient.get(clientId) : undefined });
    if (targetClientId) {
      const c = this.clients.find((x) => x.sessionId === targetClientId);
      c?.send("snapshot", payload(targetClientId));
      return;
    }
    for (const c of this.clients) c.send("snapshot", payload(c.sessionId));
  }
}

function makeRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) out += chars[randomInt(chars.length)];
  return out;
}
