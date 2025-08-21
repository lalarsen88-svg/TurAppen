import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator, ScrollView } from "react-native";
const db = require("../services/db.js");

export default function PostDetailScreen({ route }){
  const { postId } = route.params || {};
  const [post, setPost] = useState(null);
  useEffect(()=>{ (async()=> {
    const list = await db.fetchPosts();
    setPost(list.find(p => String(p.id) === String(postId)));
  })(); },[postId]);
  if (!post) return <ActivityIndicator style={{flex:1}} />;
  return (
    <ScrollView style={s.c} contentContainerStyle={{ padding:16 }}>
      <Text style={s.t}>{post.location_name || "Turpost"}</Text>
      {post.image_url ? <Image source={{ uri: post.image_url }} style={{ width:"100%", height:260, borderRadius:12 }} /> : null}
      {post.description ? <Text style={{ marginTop:10 }}>{post.description}</Text> : null}
    </ScrollView>
  );
}
const s=StyleSheet.create({c:{flex:1, backgroundColor:"#e9dfc8"}, t:{fontWeight:"800", fontSize:20, marginBottom:10}});
