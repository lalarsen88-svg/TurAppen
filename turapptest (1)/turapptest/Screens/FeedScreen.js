import React, { useEffect, useState, useCallback } from "react";
import { FlatList, View, StyleSheet, RefreshControl, ActivityIndicator, Text, Alert } from "react-native";
import PostCard from "../components/PostCard";
import SkeletonPost from "../components/SkeletonPost";
import EmptyState from "../components/EmptyState";
const db = require("../services/db.js");

const PAGE_SIZE = 10;

export default function FeedScreen() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageFrom, setPageFrom] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadPage = useCallback(async (reset = false) => {
    try {
      const start = reset ? 0 : pageFrom;
      const data = await db.fetchPostsPaged(PAGE_SIZE, start);
      if (reset) {
        setPosts(data);
        setPageFrom(PAGE_SIZE);
        setHasMore(data.length === PAGE_SIZE);
      } else {
        setPosts((prev) => [...prev, ...data]);
        setPageFrom((prev) => prev + data.length);
        setHasMore(data.length === PAGE_SIZE);
      }
    } catch (e) {
      Alert.alert("Kunne ikke hente feed", e.message);
    }
  }, [pageFrom]);

  useEffect(() => {
    loadPage(true).finally(() => setLoading(false));
    const unsubscribe = db.subscribeToChanges(() => onRefresh());
    return () => unsubscribe?.();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPage(true);
    setRefreshing(false);
  };

  const onEndReached = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    await loadPage(false);
    setLoadingMore(false);
  };

  if (loading) return (
    <View style={styles.container}>
      <View style={{ padding: 16, gap: 12 }}>
        <SkeletonPost /><SkeletonPost /><SkeletonPost />
      </View>
    </View>
  );

  if (!posts.length) {
    return (
      <View style={[styles.container, styles.center]}>
        <EmptyState title="Ingen poster ennå" subtitle="Trykk ‘Legg til’ for å poste din første tur." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        renderItem={({ item }) => <PostCard post={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        onEndReachedThreshold={0.3}
        onEndReached={onEndReached}
        ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 12 }} /> : null}
      />
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: "#e9dfc8" }, center: { justifyContent: "center", alignItems: "center" } });
