import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Canvas, Rect, Circle, Group, Text as SkText, useFont } from "@shopify/react-native-skia";
import type { Room } from "colyseus.js";
import { onSnapshot, sendMessage } from "../net/colyseus";
import type { GameSnapshot } from "@rsc/shared";

export function GameScreen({ room, onLeave }: { room: Room; onLeave: () => void }) {
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const snapshotRef = useRef<GameSnapshot | null>(null);
  const seq = useRef(0);
  const move = useRef({ x: 0, y: 0 });

  useEffect(() => {
    onSnapshot(room, (s) => { snapshotRef.current = s; setSnapshot(s); });
  }, [room]);

  useEffect(() => {
    const interval = setInterval(() => {
      sendMessage(room, { type: "inputMove", seq: ++seq.current, tick: snapshotRef.current?.tick ?? 0, move: move.current });
    }, 100);
    return () => clearInterval(interval);
  }, [room]);

  const setMove = (x: number, y: number) => { move.current = { x, y }; };
  const interact = (stationId: string, action: "pickup" | "drop" | "use") => {
    sendMessage(room, { type: "interact", seq: ++seq.current, stationId, action });
  };

  return (
    <View style={styles.root}>
      <View style={styles.hud}>
        <Text style={styles.hudText}>Room: {(room as any).__roomCode ?? "—"}  Score: {snapshot?.score ?? 0}  Stars: {snapshot?.stars ?? 0}  Time: {Math.ceil((snapshot?.timeRemainingMs ?? 0) / 1000)}s</Text>
        <Pressable onPress={onLeave}><Text style={styles.link}>Leave</Text></Pressable>
      </View>
      <Canvas style={styles.canvas}>
        <Rect x={0} y={0} width={800} height={500} color="#FFF3D9" />
        {snapshot && Object.values(snapshot.stations).map((s) => (
          <Group key={s.id}>
            <Rect x={s.x * 80} y={s.y * 80} width={56} height={56} color={stationColor(s.type)} />
          </Group>
        ))}
        {snapshot && Object.values(snapshot.players).map((p) => (
          <Group key={p.id}>
            <Circle cx={p.x * 80 + 28} cy={p.y * 80 + 28} r={18} color={p.connected ? "#4C8BF5" : "#999"} />
          </Group>
        ))}
      </Canvas>
      <View style={styles.controls}>
        <View style={styles.dpad}>
          <Pressable style={styles.btn} onPressIn={() => setMove(0, -1)} onPressOut={() => setMove(0, 0)}><Text>Up</Text></Pressable>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable style={styles.btn} onPressIn={() => setMove(-1, 0)} onPressOut={() => setMove(0, 0)}><Text>Left</Text></Pressable>
            <Pressable style={styles.btn} onPressIn={() => setMove(1, 0)} onPressOut={() => setMove(0, 0)}><Text>Right</Text></Pressable>
          </View>
          <Pressable style={styles.btn} onPressIn={() => setMove(0, 1)} onPressOut={() => setMove(0, 0)}><Text>Down</Text></Pressable>
        </View>
        <View style={styles.actions}>
          <Pressable style={styles.btn} onPress={() => interact("crate-lettuce", "pickup")}><Text>Pickup Lettuce</Text></Pressable>
          <Pressable style={styles.btn} onPress={() => interact("cut-1", "drop")}><Text>Drop Cut</Text></Pressable>
          <Pressable style={styles.btn} onPress={() => interact("cut-1", "use")}><Text>Use Cut</Text></Pressable>
          <Pressable style={styles.btn} onPress={() => interact("serve-1", "use")}><Text>Serve</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

function stationColor(type: string) {
  switch (type) {
    case "crate": return "#8BC34A";
    case "cutting_board": return "#BCAAA4";
    case "stove": return "#FF7043";
    case "plate_station": return "#90CAF9";
    case "serve": return "#FFD54F";
    case "trash": return "#9E9E9E";
    default: return "#D7CCC8";
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },
  hud: { padding: 10, flexDirection: "row", justifyContent: "space-between", backgroundColor: "#FFF8E1" },
  hudText: { fontWeight: "600" },
  link: { color: "#1565C0", fontWeight: "600" },
  canvas: { flex: 1 },
  controls: { flexDirection: "row", justifyContent: "space-between", padding: 10, backgroundColor: "#FAFAFA" },
  dpad: { gap: 8, alignItems: "center" },
  actions: { gap: 8, flex: 1, alignItems: "flex-end" },
  btn: { backgroundColor: "#FFE082", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
});
