import React, { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import type { Room } from "colyseus.js";
import { useAuth } from "../src/auth/AuthContext";
import { AuthScreen } from "../src/ui/AuthScreen";
import { LobbyScreen } from "../src/ui/LobbyScreen";
import { GameScreen } from "../src/game/GameScreen";

const GUEST_MODE = process.env.EXPO_PUBLIC_GUEST_MODE !== "false";

export default function Index() {
  const { session, loading } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);

  if (loading) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><ActivityIndicator /></View>;
  if (!GUEST_MODE && !session) return <AuthScreen />;
  if (!room) return <LobbyScreen onJoined={setRoom} />;
  return <GameScreen room={room} onLeave={() => { room.leave(); setRoom(null); }} />;
}
