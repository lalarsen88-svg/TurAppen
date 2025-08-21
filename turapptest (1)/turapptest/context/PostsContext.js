import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';

const PostsContext = createContext(null);

export function PostsProvider({ children }) {
  // Tom feed til å begynne med (du kan fylle på etter hvert)
  const [posts, setPosts] = useState([
    // Eksempel på format hvis du vil teste:
    // {
    //   id: '1',
    //   user: 'eliasn',
    //   location: 'Ved Ørvatnet',
    //   image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200',
    //   caption: 'Flott kveldsfiske!',
    //   likes: 210,
    //   liked: false,
    //   commentsCount: 12,
    //   ratings: { fish: 'God', berries: null, mushroom: 3, camp: 6 }
    // }
  ]);

  const toggleLike = useCallback((postId) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.liked;
        return { ...p, liked, likes: p.likes + (liked ? 1 : -1) };
      })
    );
  }, []);

  const value = useMemo(() => ({ posts, toggleLike }), [posts, toggleLike]);
  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>;
}

export function usePosts() {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error('usePosts must be used within PostsProvider');
  return ctx;
}
