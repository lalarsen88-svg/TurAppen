// Screens/CommentsScreen.js
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { usePosts } from '../context/PostsContext';
import supabase from '../supabase';

const BG = '#EFE4D1';
const CARD = '#F6EBDD';
const TEXT = '#19351E';

export default function CommentsScreen() {
  const { params } = useRoute();
  const postId = params?.postId;
  const { addComment } = usePosts();

  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase
          .from('comments')
          .select('id, content, user_id, created_at')
          .eq('post_id', postId)
          .order('created_at', { ascending: true });
        if (error) throw error;
        setItems(data || []);
      } catch (e) {
        console.warn('Load comments error:', e?.message || e);
      }
    })();
  }, [postId]);

  const send = async () => {
    if (!text.trim()) return;
    setBusy(true);
    const res = await addComment(postId, text.trim());
    if (res.ok) {
      setItems((list) => list.concat([{ id: String(Math.random()), content: text.trim(), user_id: 'me', created_at: new Date().toISOString() }]));
      setText('');
    }
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: BG }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        data={items}
        keyExtractor={(x) => x.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 90 }}
        renderItem={({ item }) => (
          <View style={{ backgroundColor: CARD, borderRadius: 12, padding: 10, marginBottom: 10 }}>
            <Text style={{ color: TEXT, fontWeight: '700' }}>
              @{(item.user_id || '').substring(0, 6)}
            </Text>
            <Text style={{ color: TEXT, marginTop: 4 }}>{item.content}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: TEXT, opacity: 0.6, padding: 16 }}>Ingen kommentarer ennå.</Text>}
      />

      <View style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        padding: 10, backgroundColor: BG, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)'
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Skriv en kommentar…"
            style={{ flex: 1, height: 44 }}
            placeholderTextColor="rgba(25,53,30,0.55)"
          />
          <TouchableOpacity onPress={send} disabled={busy || !text.trim()}>
            <Ionicons name="send" size={20} color={busy || !text.trim() ? 'rgba(25,53,30,0.35)' : '#2F4F2F'} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
