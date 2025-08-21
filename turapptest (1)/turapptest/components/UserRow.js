import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
export default function UserRow({ user, onPress }){
  return (
    <TouchableOpacity style={s.row} onPress={onPress}>
      {user?.avatar_url ? <Image source={{ uri: user.avatar_url }} style={s.ava} /> : <View style={[s.ava, s.avaEmpty]} />}
      <Text style={s.name}>{user?.username || "Bruker"}</Text>
    </TouchableOpacity>
  );
}
const s = StyleSheet.create({
  row:{ flexDirection:"row", alignItems:"center", gap:12, paddingVertical:10, borderBottomWidth:1, borderBottomColor:"#eee" },
  ava:{ width:36, height:36, borderRadius:10, backgroundColor:"#ddd" },
  avaEmpty:{ borderWidth:1, borderColor:"#e1d4bf" },
  name:{ fontWeight:"700", color:"#0f260f" }
});
