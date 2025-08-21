import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
const BG = "#f2e6d3", BORDER="#e1d4bf", TEXT="#0f260f", MUTED="#5a6a5a";
export default function PostRow({ post, onPress }) {
  return (
    <TouchableOpacity style={s.row} onPress={onPress}>
      {post.image_url ? <Image source={{ uri: post.image_url }} style={s.thumb} /> : <View style={[s.thumb, s.thumbEmpty]} />}
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={s.title}>{post.location_name || "Turpost"}</Text>
        {post.description ? <Text numberOfLines={2} style={s.desc}>{post.description}</Text> : null}
        <Text style={s.meta}>{new Date(post.created_at).toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  )
}
const s = StyleSheet.create({
  row:{ flexDirection:"row", gap:10, alignItems:"center", backgroundColor:BG, borderWidth:1, borderColor:BORDER, borderRadius:12, padding:8 },
  thumb:{ width:56, height:56, borderRadius:8, backgroundColor:"#ddd" },
  thumbEmpty:{ borderWidth:1, borderColor:BORDER },
  title:{ color:TEXT, fontWeight:"800" },
  desc:{ color:TEXT, marginTop:2 },
  meta:{ color:MUTED, fontSize:12, marginTop:2 }
});
