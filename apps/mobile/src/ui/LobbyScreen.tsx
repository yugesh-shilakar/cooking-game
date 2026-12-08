import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { createOrJoinRoom } from "../net/colyseus";
import type { Room } from "colyseus.js";
import { useAuth } from "../auth/AuthContext";

export function LobbyScreen({ onJoined }: { onJoined: (room: Room) => void }) {
  const { session, signOut } = useAuth();
  const [roomCode, setRoomCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const name = session?.user.email?.split("@")[0] || "Chef";

  const join = async (code?: string) => {
    try {
      setBusy(true);
      setStatus("Connecting to server… (first time can take up to 60s to wake)");
      const room = await createOrJoinRoom(code, name);
      setStatus("Connected!");
      onJoined(room);
    } catch (e: any) {
      setStatus(null);
      Alert.alert("Join failed", e?.message || "Could not join room");
    } finally { setBusy(false); }
  };

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Co-op Kitchen</Text>
      <Text style={styles.sub}>Signed in as {session?.user.email ?? "Guest"}</Text>
      <Pressable style={styles.primary} disabled={busy} onPress={() => join(undefined)}><Text style={styles.primaryText}>Create Private Room</Text></Pressable>
      <TextInput value={roomCode} onChangeText={(t) => setRoomCode(t.toUpperCase())} placeholder="ROOM CODE" style={styles.input} autoCapitalize="characters" maxLength={6} />
      <Pressable style={styles.secondary} disabled={busy || roomCode.length !== 6} onPress={() => join(roomCode)}><Text>Join by Code</Text></Pressable>
      {busy && <ActivityIndicator />}
      {status && <Text style={styles.status}>{status}</Text>}
      <Pressable onPress={signOut}><Text style={styles.link}>Sign out</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", padding: 24, gap: 12, backgroundColor: "#FFFDF7" },
  title: { fontSize: 32, fontWeight: "800", color: "#5D4037" },
  sub: { color: "#6D4C41", marginBottom: 8 },
  input: { borderWidth: 1, borderColor: "#D7CCC8", padding: 12, borderRadius: 10, backgroundColor: "#fff" },
  primary: { backgroundColor: "#FF7043", padding: 14, borderRadius: 10, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "700" },
  secondary: { backgroundColor: "#FFE0B2", padding: 14, borderRadius: 10, alignItems: "center" },
  link: { color: "#1565C0", marginTop: 8 },
  status: { color: "#6D4C41", textAlign: "center" },
});
