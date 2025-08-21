// Screens/LeggTilScreen.js
import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import RatingComponent from '../components/RatingComponent';
import { usePosts } from '../context/PostsContext';
import { useNavigation } from '@react-navigation/native';

export default function LeggTilScreen() {
  const [fisk, setFisk] = useState(null);
  const [bær, setBær] = useState(null);
  const [sopp, setSopp] = useState(null);
  const [telt, setTelt] = useState(null);
  const [location, setLocation] = useState('');
  const [caption, setCaption] = useState('');

  const { addPost } = usePosts();
  const navigation = useNavigation();

  const handlePublish = () => {
    addPost({
      user: { name: 'deg', avatar: 'https://i.pravatar.cc/100?img=5' },
      relation: 'du',
      location: location?.trim() || 'Uten sted',
      imageUrl: null, // kan settes fra kamera senere
      ratings: {
        ...(fisk ? { fisk } : {}),
        ...(bær ? { bær } : {}),
        ...(sopp ? { sopp } : {}),
        ...(telt ? { telt } : {}),
      },
      caption: caption?.trim() || '',
    });

    setFisk(null); setBær(null); setSopp(null); setTelt(null);
    setLocation(''); setCaption('');

    navigation.navigate('Feed');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.h1}>Legg til</Text>

      <Text style={styles.inputLabel}>Sted (valgfritt)</Text>
      <TextInput
        value={location}
        onChangeText={setLocation}
        placeholder="F.eks. Ved Ørvatnet"
        style={styles.input}
        placeholderTextColor="#7a8a7f"
      />

      <Text style={[styles.inputLabel, { marginTop: 6 }]}>Bildetekst (valgfritt)</Text>
      <TextInput
        value={caption}
        onChangeText={setCaption}
        placeholder="Skriv en kort tekst…"
        style={[styles.input, { height: 44 }]}
        placeholderTextColor="#7a8a7f"
      />

      <RatingComponent label="Fisk" value={fisk} onChange={setFisk} />
      <RatingComponent label="Bær" value={bær} onChange={setBær} />
      <RatingComponent label="Sopp" value={sopp} onChange={setSopp} />
      <RatingComponent label="Telt" value={telt} onChange={setTelt} />

      <TouchableOpacity onPress={handlePublish} style={styles.publishBtn} activeOpacity={0.85}>
        <Text style={styles.publishTxt}>Publiser</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 120 },
  h1: { fontSize: 24, fontWeight: '800', color: '#1e3a2a', marginBottom: 12 },
  inputLabel: {
    fontSize: 14,
    color: '#1e3a2a',
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 2,
  },
  input: {
    height: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#c8d0c8',
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    color: '#1e3a2a',
    marginBottom: 10,
  },
  publishBtn: {
    marginTop: 14,
    borderRadius: 14,
    backgroundColor: '#1e3a2a',
    paddingVertical: 14,
    alignItems: 'center',
  },
  publishTxt: { color: '#fff', fontWeight: '800', fontSize: 18 },
});
