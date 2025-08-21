// Project/Screens/FeedScreen.js
import React from 'react';
import { View, FlatList, Text } from 'react-native';
import { usePosts } from '../context/PostsContext';
import PostCard from '../components/PostCard';

export default function FeedScreen({ navigation }) {
  const { posts, toggleLike } = usePosts();

  if (!posts.length) {
    return (
      <View style={{ flex: 1, padding: 18 }}>
        <Text style={{ color: '#6b6', fontSize: 20, marginTop: 8 }}>
          Ingen poster enda. Legg ut noe fra "Legg til" 😄
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={{ paddingBottom: 24 }}
      data={posts}
      keyExtractor={(it) => it.id}
      renderItem={({ item }) => (
        <PostCard
          post={item}
          onLike={() => toggleLike(item.id)}
          onComments={() => {
            // navigation.navigate('Comments', { postId: item.id });
          }}
        />
      )}
    />
  );
}
