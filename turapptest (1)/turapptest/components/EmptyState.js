import React from "react";
import { View, Text, StyleSheet } from "react-native";
export default function EmptyState({ title="Ingenting her ennå", subtitle="Kom tilbake senere" }){
  return (
    <View style={s.wrap}>
      <Text style={s.emoji}>🌲</Text>
      <Text style={s.title}>{title}</Text>
      <Text style={s.sub}>{subtitle}</Text>
    </View>
  )
}
const s = StyleSheet.create({
  wrap:{ alignItems:"center", paddingVertical: 40 },
  emoji:{ fontSize: 40, marginBottom: 8 },
  title:{ fontWeight:"800", color: "#0f260f" },
  sub:{ color:"#5a6a5a", marginTop: 6 }
});
