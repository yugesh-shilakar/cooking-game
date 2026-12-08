import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { useAuth } from "../auth/AuthContext";

export function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (mode: "in" | "up") => {
    setBusy(true);
    const err = mode === "in" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (err) Alert.alert("Auth error", err);
    else if (mode === "up") Alert.alert("Check email", "Confirm your email if required, then sign in.");
  };

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Co-op Kitchen</Text>
      <Text style={styles.sub}>Sign in to play private matches</Text>
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Pressable style={styles.primary} disabled={busy} onPress={() => run("in")}><Text style={styles.primaryText}>Sign In</Text></Pressable>
      <Pressable style={styles.secondary} disabled={busy} onPress={() => run("up")}><Text>Sign Up</Text></Pressable>
      <Text style={styles.note}>OAuth providers can be added via Supabase Auth configuration.</Text>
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
  note: { color: "#8D6E63", fontSize: 12, marginTop: 8 },
});
