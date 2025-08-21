import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from "react-native";
import * as Location from "expo-location";
import { pickFromLibrary, uploadImageToBucket } from "../services/storage";
import RatingBadges from "../components/RatingBadges";
const db = require("../services/db.js");

export default function CameraScreen() {
  const [asset, setAsset] = useState(null);
  const [ratings, setRatings] = useState({});
  const [uploading, setUploading] = useState(false);

  const onPick = async () => {
    try {
      const a = await pickFromLibrary();
      if (a) setAsset(a);
    } catch (e) { Alert.alert("Feil", e.message); }
  };

  const onPublish = async () => {
    if (!asset) return;
    try {
      setUploading(true);
      let loc = { coords: { latitude: null, longitude: null } };
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") loc = await Location.getCurrentPositionAsync();
      } catch {}
      const ext = (asset.fileName || asset.uri).split('.').pop() || 'jpg';
      const name = `${Date.now()}.${ext}`;
      const url = await uploadImageToBucket(asset, 'post-images', `posts/${name}`);
      await db.addPost({
        description: "Turpost",
        image_url: url,
        location_name: null,
        lat: typeof loc?.coords?.latitude === 'number' ? loc.coords.latitude : null,
        lng: typeof loc?.coords?.longitude === 'number' ? loc.coords.longitude : null,
        rating_fisk: ratings.fisk || null,
        rating_sopp: ratings.sopp || null,
        rating_baer: ratings['bær'] || null,
        rating_teltplass: ratings.teltplass || null,
      });
      setAsset(null);
      Alert.alert("Publisert", "Innlegget er publisert.");
    } catch (e) { Alert.alert("Kunne ikke publisere", e.message); }
    finally { setUploading(false); }
  };

  return (
    <View style={s.container}>
      {!asset ? (
        <TouchableOpacity style={s.btn} onPress={onPick}><Text style={s.btnText}>Velg bilde</Text></TouchableOpacity>
      ) : (
        <>
          <Image source={{ uri: asset.uri }} style={{ width: "100%", height: 260, borderRadius: 12 }} />
          <RatingBadges ratings={ratings} onChange={(k,v)=>setRatings((r)=>({ ...r, [k]: v }))} />
          <TouchableOpacity style={[s.btn, { marginTop: 12, opacity: uploading ? 0.6 : 1 }]} disabled={uploading} onPress={onPublish}>
            <Text style={s.btnText}>{uploading ? "Laster opp…" : "Publiser"}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e9dfc8", padding: 16 },
  btn: { backgroundColor: "#2f4f2f", paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "800" },
});
