import React, { useCallback, useEffect, useState } from 'react';
import {
  View, ScrollView, Text, Image, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, Platform, StyleSheet
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import supabase from '../supabase';

const COLOR_BG = '#EFE4D1';
const COLOR_HEADER = '#2F4F2F';
const COLOR_CARD = '#F6EBDD';
const COLOR_TEXT = '#19351E';
const COLOR_MUTE = 'rgba(25,53,30,0.5)';

export default function AddScreen() {
  const insets = useSafeAreaInsets();
  const [image, setImage] = useState(null);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);

  const CATS = [
    { key: 'fiske', label: 'Fiske', icon: 'fish' },
    { key: 'bær',   label: 'Bær',   icon: 'fruit-cherries' },
    { key: 'sopp',  label: 'Sopp',  icon: 'mushroom' },
    { key: 'telt',  label: 'Teltplass', icon: 'tent' },
  ];
  const [ratings, setRatings] = useState({ fiske: 0, bær: 0, sopp: 0, telt: 0 });
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const pos = await Location.getCurrentPositionAsync({});
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      } catch (e) { console.warn(e); }
    })();
  }, []);

  const pick = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Tips', 'Ta/velg bilde fra telefonen (Expo Go) for å publisere.');
      return;
    }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Kamera', 'Gi tilgang til kamera.'); return; }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.9, allowsEditing: true });
    if (!res.canceled) setImage(res.assets[0].uri);
  };

  const changeRating = (key, value) => setRatings((r) => ({ ...r, [key]: value }));

  const uploadAndPost = useCallback(async () => {
    const user = (await supabase.auth.getUser())?.data?.user;
    if (!user) { Alert.alert('Innlogging kreves', 'Gå til Profil og logg inn.'); return; }
    if (!image) return;

    setBusy(true);
    try {
      const resp = await fetch(image);
      const blob = await resp.blob();
      const path = `images/${user.id}/${Date.now()}.jpg`;

      const { error: upErr } = await supabase.storage.from('posts').upload(path, blob, {
        contentType: 'image/jpeg', upsert: false
      });
      if (upErr) throw upErr;

      const { data: pub } = supabase.storage.from('posts').getPublicUrl(path);
      const publicUrl = pub.publicUrl;

      const { error: insErr } = await supabase.from('posts').insert({
        user_id: user.id,
        image_url: publicUrl,
        caption,
        visibility: 'public',
        ratings,
        lat: coords?.lat ?? null,
        lon: coords?.lon ?? null,
      });
      if (insErr) throw insErr;

      setImage(null); setCaption(''); setRatings({ fiske: 0, bær: 0, sopp: 0, telt: 0 });
      Alert.alert('Publisert!', 'Innlegget ditt er ute i feeden.');
    } catch (e) {
      Alert.alert('Kunne ikke publisere', e.message ?? 'Ukjent feil');
    } finally { setBusy(false); }
  }, [image, caption, ratings, coords]);

  const StarRow = ({ value, onChange }) => (
    <View style={styles.starsRow}>
      {[1,2,3,4,5].map((n) => (
        <TouchableOpacity key={n} onPress={() => onChange(n)} style={styles.starBtn}>
          <Ionicons name={n <= value ? 'star' : 'star-outline'} size={22} color={COLOR_HEADER} />
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLOR_BG }}
      contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
      <View style={{ padding: 16, gap: 12 }}>
        {image ? (
          <>
            <Image source={{ uri: image }} style={styles.photo} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => setImage(null)} style={styles.secondaryBtn}>
                <Ionicons name="refresh" size={18} color={COLOR_HEADER} />
                <Text style={styles.secondaryBtnText}>Bytt bilde</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <TouchableOpacity onPress={pick} style={styles.primaryBtn}>
            <Ionicons name="camera" size={20} color="#fff" />
            <Text style={styles.primaryBtnText}>Ta bilde</Text>
          </TouchableOpacity>
        )}

        <Text style={{ color: COLOR_TEXT, fontWeight: '700', marginTop: 4 }}>Vurder plassen</Text>
        <View style={{ gap: 10 }}>
          {CATS.map((c) => (
            <View key={c.key} style={styles.rateRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name={c.icon} size={18} color={COLOR_HEADER} />
                <Text style={{ color: COLOR_TEXT, fontWeight: '700' }}>{c.label}</Text>
              </View>
              <StarRow value={ratings[c.key]} onChange={(v) => changeRating(c.key, v)} />
            </View>
          ))}
        </View>

        <TextInput
          value={caption}
          onChangeText={setCaption}
          placeholder="Bildetekst (valgfritt)…"
          style={styles.input}
          placeholderTextColor={COLOR_MUTE}
        />

        <TouchableOpacity
          onPress={uploadAndPost}
          style={[styles.primaryBtn, { opacity: image && !busy ? 1 : 0.5 }]}
          disabled={!image || busy}
        >
          {busy ? <ActivityIndicator color="#fff" /> : (
            <>
              <Ionicons name="send" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Publiser</Text>
            </>
          )}
        </TouchableOpacity>

        {!!coords && (
          <Text style={{ color: COLOR_MUTE, fontSize: 12, textAlign: 'center' }}>
            {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 4/3, borderRadius: 12, backgroundColor: COLOR_CARD },
  primaryBtn: {
    backgroundColor: COLOR_HEADER, height: 48, borderRadius: 12,
    flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: '#fff', height: 40, borderRadius: 10, paddingHorizontal: 14,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)',
  },
  secondaryBtnText: { color: '#2F4F2F', fontWeight: '700' },
  input: {
    backgroundColor: '#fff', borderRadius: 12, height: 48, paddingHorizontal: 14,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)',
  },
  rateRow: {
    backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  starsRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  starBtn: { padding: 4 },
});
