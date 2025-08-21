import React, { useState, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native";
import * as Device from "expo-device";
import Constants from "expo-constants";
const db = require("../services/db.js");

export default function ReportIssueScreen({ navigation }) {
  const [desc, setDesc] = useState("");
  const [sending, setSending] = useState(false);
  const [meta, setMeta] = useState({ device: "", app_version: "" });

  useEffect(() => {
    const info = `${Device.manufacturer || ""} ${Device.modelName || ""} (${Device.osName} ${Device.osVersion})`.trim();
    const av = Constants.expoConfig?.version || Constants.manifest?.version || "dev";
    setMeta({ device: info, app_version: av });
  }, []);

  const onSend = async () => {
    const text = desc.trim();
    if (!text) return;
    try {
      setSending(true);
      await db.createIssue({ description: text, device: meta.device, app_version: meta.app_version });
      setDesc("");
      Alert.alert("Takk!", "Vi har mottatt rapporten din.");
      navigation?.goBack?.();
    } catch (e) { Alert.alert("Kunne ikke sende", e.message); }
    finally { setSending(false); }
  };

  return (
    <View style={s.c}>
      <Text style={s.t}>Rapporter problem</Text>
      <TextInput style={s.input} placeholder="Beskriv hva som gikk galt…" value={desc} onChangeText={setDesc} multiline />
      <TouchableOpacity style={[s.btn, !desc.trim() && { opacity: 0.6 }]} onPress={onSend} disabled={!desc.trim() || sending}>
        <Text style={s.btnText}>{sending ? "Sender…" : "Send inn"}</Text>
      </TouchableOpacity>
      <Text style={s.meta}>Enhet: {meta.device || "-"}</Text>
      <Text style={s.meta}>App-versjon: {meta.app_version}</Text>
    </View>
  );
}
const s=StyleSheet.create({
  c:{ flex:1, backgroundColor:"#e9dfc8", padding:16 },
  t:{ fontSize:22, fontWeight:"800", marginBottom:8 },
  input:{ backgroundColor:"#fff", borderRadius:10, paddingHorizontal:14, paddingVertical:12, minHeight:120, borderWidth:1, borderColor:"#d9cdb6", textAlignVertical:"top" },
  btn:{ backgroundColor:"#2f4f2f", marginTop:12, paddingVertical:12, borderRadius:10, alignItems:"center" },
  btnText:{ color:"#fff", fontWeight:"800" },
  meta:{ marginTop:8, opacity:0.6 },
});
