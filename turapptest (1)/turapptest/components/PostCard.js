import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import * as Haptics from "expo-haptics";
import RatingBadges from "./RatingBadges";
import { timeAgo } from "../utils/timeAgo";
const db = require("../services/db.js");
import { colors } from "../theme";

const CARD_BG = colors.card, CARD_BORDER=colors.cardBorder, TEXT_DARK=colors.text, TEXT_MUTED=colors.muted;

export default function PostCard({ post }) {
  const { id, description, image_url, location_name, rating_fisk, rating_sopp, rating_baer, rating_teltplass } = post || {};
  const ratings = { fisk: rating_fisk, sopp: rating_sopp, bær: rating_baer, teltplass: rating_teltplass };

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [commentCount, setCommentCount] = useState(0);

  const loadMeta = async () => {
    setLoadingMeta(true);
    const [status, count, cc] = await Promise.all([
      db.getLikeStatus(id),
      db.getLikeCount(id),
      db.getCommentsCount(id),
    ]);
    setLiked(!!status?.liked);
    setLikeCount(count || 0);
    setCommentCount(cc || 0);
    setLoadingMeta(false);
  };

  const loadComments = async () => setComments(await db.getComments(id));

  useEffect(() => {
    loadMeta();
    const unsub = db.subscribeToPost(id, () => loadMeta(), () => { loadMeta(); if (showComments) loadComments(); });
    return () => unsub?.();
  }, [id, showComments]);

  const onToggleLike = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
    try { await db.toggleLike(id); }
    catch { setLiked(!next); setLikeCount((c) => (next ? Math.max(0, c - 1) : c + 1)); }
  };

  const onAddComment = async () => {
    const text = commentText.trim();
    if (!text) return;
    try {
      const newC = await db.addComment(id, text);
      setCommentText("");
      setComments((prev) => [...prev, newC]);
      setCommentCount((v)=>v+1);
    } catch {}
  };

  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{location_name || "Turpost"}</Text>
          <Text style={s.subtitle}>Turappen • {timeAgo(post.created_at)}</Text>
        </View>
      </View>

      {image_url ? <Image source={{ uri: image_url }} style={{ width: "100%", height: 220, borderRadius: 12, marginTop: 10 }} resizeMode="cover" /> : null}
      <View style={{ height: 8 }} />
      {description ? <Text style={s.body}>{description}</Text> : null}

      <RatingBadges ratings={ratings} />

      <View style={s.actionsRow}>
        <TouchableOpacity style={s.action} onPress={onToggleLike}>
          <MaterialCommunityIcons name={liked ? "heart" : "heart-outline"} size={22} color={TEXT_DARK} />
          <Text style={s.actionText}>{liked ? "Likt" : "Lik"}</Text>
          {!loadingMeta && <Text style={s.countText}>· {likeCount}</Text>}
          {loadingMeta && <ActivityIndicator size="small" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={s.action}
          onPress={async () => {
            setShowComments((v) => !v);
            if (!showComments) await loadComments();
          }}
        >
          <MaterialCommunityIcons name="comment-outline" size={22} color={TEXT_DARK} />
          <Text style={s.actionText}>Kommentar</Text>
          {!loadingMeta && <Text style={s.countText}>· {commentCount}</Text>}
        </TouchableOpacity>
      </View>

      {showComments && (
        <View style={s.commentsBox}>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <TextInput style={s.input} placeholder="Skriv en kommentar…" value={commentText} onChangeText={setCommentText} />
            <TouchableOpacity style={s.sendBtn} onPress={onAddComment}>
              <MaterialCommunityIcons name="send" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={{ height: 8 }} />
          {comments.length === 0 ? (
            <Text style={s.emptyText}>Ingen kommentarer ennå.</Text>
          ) : (
            comments.map((c) => (
              <View key={c.id} style={s.commentRow}>
                <Text style={s.commentText}>{c.content}</Text>
                <Text style={s.commentMeta}>{new Date(c.created_at).toLocaleString()}</Text>
              </View>
            ))
          )}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: CARD_BG, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 16, padding: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { color: TEXT_DARK, fontWeight: "800", fontSize: 16 },
  subtitle: { color: TEXT_MUTED, fontSize: 12, marginTop: 2 },
  body: { color: TEXT_DARK, marginTop: 6, lineHeight: 20 },
  actionsRow: { flexDirection: "row", alignItems: "center", gap: 18, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: CARD_BORDER },
  action: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionText: { color: TEXT_DARK, fontWeight: "700" },
  countText: { color: TEXT_MUTED, marginLeft: 4 },
  commentsBox: { backgroundColor: "#fff", borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 12, padding: 10, marginTop: 10 },
  input: { flex: 1, backgroundColor: "#f8f5ef", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: CARD_BORDER },
  sendBtn: { backgroundColor: "#2f4f2f", paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10 },
  emptyText: { color: TEXT_MUTED },
  commentRow: { paddingVertical: 6, borderTopWidth: 1, borderTopColor: "#eee" },
  commentText: { color: TEXT_DARK },
  commentMeta: { color: TEXT_MUTED, fontSize: 10 },
});
