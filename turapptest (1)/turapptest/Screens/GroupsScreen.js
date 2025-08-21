import React from "react";
import { View, Text, StyleSheet } from "react-native";
export default function GroupsScreen(){
  return (<View style={s.c}><Text style={s.t}>Grupper</Text><Text>Liste + opprettelse kan legges til senere.</Text></View>);
}
const s=StyleSheet.create({c:{flex:1, backgroundColor:"#e9dfc8", padding:16}, t:{fontWeight:"800", fontSize:22, marginBottom:8}});
