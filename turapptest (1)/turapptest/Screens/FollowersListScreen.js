import React, { useEffect, useState } from "react";
import { View, FlatList, StyleSheet } from "react-native";
import UserRow from "../components/UserRow";
const db = require("../services/db.js");

export default function FollowersListScreen(){
  const [users, setUsers] = useState([]);
  useEffect(()=>{ (async()=>{
    const me = await db.getCurrentUser();
    setUsers(await db.getFollowers(me.id));
  })(); },[]);
  return <View style={s.c}><FlatList data={users} keyExtractor={i=>i.id} renderItem={({item})=> <UserRow user={item} />} /></View>
}
const s=StyleSheet.create({c:{flex:1, backgroundColor:"#e9dfc8", padding:16}});
