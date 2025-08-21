import React from "react";
import { View, StyleSheet } from "react-native";
export default function SkeletonPost() {
  return (
    <View style={s.card}>
      <View style={[s.shim, { width: 120, height: 16 }]} />
      <View style={{ height: 8 }} />
      <View style={[s.shim, { width: "100%", height: 180 }]} />
      <View style={{ height: 10 }} />
      <View style={[s.shim, { width: "80%", height: 12 }]} />
      <View style={{ height: 6 }} />
      <View style={[s.shim, { width: "60%", height: 12 }]} />
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor:"#f2e6d3", borderColor:"#e1d4bf", borderWidth:1, borderRadius:16, padding:12 },
  shim: { backgroundColor:"#e9e1cf", borderRadius:8 }
});
