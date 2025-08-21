import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image, TextInput, FlatList } from "react-native";
import { pickAvatarFromLibrary, uploadAvatar } from "../services/storage";
const supabase = require("../supabase").supabase;
const db = require("../services/db.js");
import PostRow from "../components/PostRow";

export default function ProfileScreen({ navigation }) {
  const [email, setEmail] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [avatarUrl, setAvatarUrl] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [myPosts, setMyPosts] = React.useState([]);
  const [counts, setCounts] = React.useState({ posts: 0, followers: 0, following: 0 });

  React.useEffect(() => {
    (async () => {
      const u = await db.getCurrentUser();
      setEmail(u?.email || "");
      try {
        const p = await db.fetchMyProfile();
        setUsername(p?.username || "");
        setAvatarUrl(p?.avatar_url || "");
        const c = await db.getFollowCounts(u.id);
        setCounts(c);
      } catch {}
      try {
        const posts = await db.fetchMyPosts();
        setMyPosts(posts);
      } catch {}
    })();
  }, []);

  const onSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert("Feil", error.message);
  };

  const onSaveProfile = async () => {
    try {
      setSaving(true);
      await db.updateMyProfile({ username });
      Alert.alert("Lagret", "Profilen er oppdatert.");
    } catch (e) { Alert.alert("Kunne ikke lagre", e.message); }
    finally { setSaving(false); }
  };

  const onChangeAvatar = async () => {
    try {
      const u = await db.getCurrentUser();
      const asset = await pickAvatarFromLibrary();
      if (!asset) return;
      const url = await uploadAvatar(asset, u.id);
      setAvatarUrl(url);
      await db.updateMyProfile({ avatar_url: url });
    } catch (e) { Alert.alert("Kunne ikke oppdatere bilde", e.message); }
  };

  const Counter = ({ label, value, onPress }) => (
    <TouchableOpacity style={{ alignItems: "center" }} onPress={onPress}>
      <Text style={{ fontWeight: "800" }}>{value}</Text>
      <Text>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={s.container}>
      <Text style={s.title}>Profil</Text>
      <Text style={s.subtitle}>{email}</Text>

      <View style={s.topRow}>
        <TouchableOpacity onPress={onChangeAvatar} activeOpacity={0.9}>
          {avatarUrl ? <Image source={{ uri: avatarUrl }} style={s.avatar} /> : <View style={[s.avatar, s.avatarEmpty]} />}
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <TextInput style={s.input} placeholder="Brukernavn" value={username} onChangeText={setUsername} />
          <TouchableOpacity style={s.btn} onPress={onSaveProfile} disabled={saving}>
            <Text style={s.btnText}>{saving ? "Lagrer…" : "Lagre profil"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.counters}>
        <Counter label="Innlegg" value={counts.posts} onPress={()=>{}} />
        <Counter label="Følgere" value={counts.followers} onPress={()=>navigation?.navigate?.("FollowersList")} />
        <Counter label="Følger" value={counts.following} onPress={()=>navigation?.navigate?.("FollowingList")} />
      </View>

      <Text style={s.sectionTitle}>Mine poster</Text>
      <FlatList
        data={myPosts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ gap: 10 }}
        renderItem={({ item }) => (
          <PostRow post={item} onPress={() => navigation?.navigate?.("PostDetail", { postId: item.id })} />
        )}
        ListEmptyComponent={<Text style={s.empty}>Du har ikke postet noe ennå.</Text>}
      />

      <View style={{ height: 16 }} />
      <TouchableOpacity style={s.btnOutline} onPress={onSignOut}>
        <Text style={s.btnOutlineText}>Logg ut</Text>
      </TouchableOpacity>
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e9dfc8", padding: 16 },
  title: { fontSize: 22, fontWeight: "800" },
  subtitle: { fontSize: 14, opacity: 0.7, marginTop: 4 },
  topRow: { flexDirection: "row", gap: 12, alignItems: "center", marginTop: 12 },
  counters: { flexDirection:"row", justifyContent:"space-around", marginTop:12, marginBottom:8 },
  avatar: { width: 84, height: 84, borderRadius: 16, backgroundColor: "#ddd" },
  avatarEmpty: { borderWidth: 1, borderColor: "#d9cdb6" },
  input: { backgroundColor: "#fff", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8, borderWidth: 1, borderColor: "#d9cdb6" },
  btn: { backgroundColor: "#2f4f2f", paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "800" },
  sectionTitle: { marginTop: 14, fontWeight: "800" },
  empty: { opacity: 0.7, marginTop: 8 },
  btnOutline: { borderWidth: 1, borderColor: "#2f4f2f", paddingVertical: 12, borderRadius: 10, alignItems: "center", marginTop: 14 },
  btnOutlineText: { color: "#2f4f2f", fontWeight: "800" },
});
