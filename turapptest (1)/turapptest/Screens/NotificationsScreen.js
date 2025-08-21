import React, { useEffect, useState } from "react";
import { View, FlatList, Text, StyleSheet } from "react-native";
import { timeAgo } from "../utils/timeAgo";
const db = require("../services/db.js");

export default function NotificationsScreen(){
  const [items, setItems] = useState([]);
  useEffect(()=>{ (async()=> setItems(await db.fetchMyNotifications()))(); },[]);
  const Row = ({n}) => (
    <View style={s.row}>
      <Text style={s.title}>
        {n.type === 'like' && 'Noen likte innlegget ditt'}
        {n.type === 'comment' && 'Ny kommentar på innlegget ditt'}
        {n.type === 'follow' && 'Ny følger'}
      </Text>
      <Text style={s.meta}>{timeAgo(n.created_at)}</Text>
    </View>
  );
  return <View style={s.c}><FlatList data={items} keyExtractor={i=>i.id} renderItem={({item})=> <Row n={item} />} /></View>;
}
const s=StyleSheet.create({c:{flex:1, backgroundColor:"#e9dfc8", padding:16}, row:{ paddingVertical:10, borderBottomWidth:1, borderBottomColor:"#eee"}, title:{fontWeight:"700"}, meta:{ opacity:0.6, marginTop:4 }});
