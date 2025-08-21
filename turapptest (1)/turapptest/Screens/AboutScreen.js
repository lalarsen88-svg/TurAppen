import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
export default function AboutScreen(){
  return (<View style={s.c}><Text style={s.t}>Om Turappen</Text><Text>Versjon 1.0</Text></View>);
}
const s=StyleSheet.create({c:{flex:1,backgroundColor:'#e9dfc8',padding:16},t:{fontWeight:'800',fontSize:22,marginBottom:8}});
