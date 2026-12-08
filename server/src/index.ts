import http from "http";
import express from "express";
import cors from "cors";
import colyseus from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { DinerRoom } from "./rooms/DinerRoom.js";

const port = Number(process.env.PORT || 2567);
const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "rsc-server" });
});

const httpServer = http.createServer(app);
const gameServer = new colyseus.Server({
  transport: new WebSocketTransport({ server: httpServer }),
});

gameServer.define("diner", DinerRoom).filterBy(["roomCode"]);

gameServer.listen(port, process.env.HOST || "0.0.0.0").then(() => {
  console.log(`[rsc-server] listening on :${port}`);
});
