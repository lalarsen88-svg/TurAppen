import React, { useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator, Text, Image } from "react-native";
import MapView, { Marker, Callout } from "react-native-maps";
const db = require("../services/db.js");

export default function MapScreen() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState({ latitude: 59.9139, longitude: 10.7522, latitudeDelta: 4.5, longitudeDelta: 4.5 });

  useEffect(() => {
    (async () => {
      try {
        const data = await db.fetchPosts();
        const withCoords = data.filter((p) => typeof p.lat === "number" && typeof p.lng === "number");
        setPosts(withCoords);
        if (withCoords.length > 0) {
          const p = withCoords[0];
          setRegion({ latitude: p.lat, longitude: p.lng, latitudeDelta: 2.5, longitudeDelta: 2.5 });
        }
      } finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={s.container}>
      <MapView style={StyleSheet.absoluteFill} initialRegion={region}>
        {posts.map((p) => (
          <Marker key={p.id} coordinate={{ latitude: p.lat, longitude: p.lng }}>
            <Callout>
              <View style={{ maxWidth: 220 }}>
                <Text style={{ fontWeight: "800" }}>{p.location_name || "Turpost"}</Text>
                {p.image_url ? <Image source={{ uri: p.image_url }} style={{ width: 180, height: 100, borderRadius: 8, marginTop: 6 }} /> : null}
                {p.description ? <Text numberOfLines={3} style={{ marginTop: 6 }}>{p.description}</Text> : null}
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}
const s = StyleSheet.create({ container: { flex: 1, backgroundColor: "#e9dfc8" } });
