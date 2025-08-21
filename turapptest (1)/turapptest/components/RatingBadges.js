import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
const STATES = ["Dårlig","God","Topp"];
export default function RatingBadges({ ratings = {}, onChange }) {
  const keys = ["fisk","sopp","bær","teltplass"];
  return (
    <View style={s.row}>
      {keys.map(k => (
        <TouchableOpacity key={k} onPress={()=>{
          const cur = ratings[k] || null;
          const idx = cur ? STATES.indexOf(cur) : -1;
          const next = STATES[(idx+1) % STATES.length];
          onChange?.(k, next);
        }} style={s.badge}>
          <Text style={s.txt}>{k}: {ratings[k] || "-"}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
const s = StyleSheet.create({
  row:{ flexDirection:"row", flexWrap:"wrap", gap:8, marginTop:8 },
  badge:{ backgroundColor:"#f2e6d3", borderWidth:1, borderColor:"#e1d4bf", paddingVertical:6, paddingHorizontal:10, borderRadius:12 },
  txt:{ fontWeight:"700", color:"#0f260f" }
});
