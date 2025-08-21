import React, { useState } from "react";
import { Pressable, Text, View, Modal, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Toast from "react-native-toast-message";
import { colors } from "./theme";
const supabase = require("./supabase").supabase;

import AuthScreen from "./Screens/AuthScreen";
import FeedScreen from "./Screens/FeedScreen";
import MapScreen from "./Screens/MapScreen";
import CameraScreen from "./Screens/CameraScreen";
import ProfileScreen from "./Screens/ProfileScreen";
import NotificationsScreen from "./Screens/NotificationsScreen";
import GroupsScreen from "./Screens/GroupsScreen";
import ReportIssueScreen from "./Screens/ReportIssueScreen";
import AboutScreen from "./Screens/AboutScreen";
import PostDetailScreen from "./Screens/PostDetailScreen";
import FollowersListScreen from "./Screens/FollowersListScreen";
import FollowingListScreen from "./Screens/FollowingListScreen";

function MenuModal({ visible, onClose, navigation }) {
  const Item = ({ icon, label, route }) => (
    <Pressable style={m.item} onPress={() => { onClose(); navigation.navigate(route); }}>
      <MaterialCommunityIcons name={icon} size={20} color="#0f260f" />
      <Text style={m.label}>{label}</Text>
    </Pressable>
  );
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable style={m.backdrop} onPress={onClose}>
        <View style={m.sheet}>
          <Item icon="bell-outline" label="Varsler" route="Notifications" />
          <Item icon="account-group-outline" label="Grupper" route="Groups" />
          <Item icon="alert-octagon-outline" label="Rapporter problem" route="ReportIssue" />
          <Item icon="information-outline" label="Om appen" route="About" />
        </View>
      </Pressable>
    </Modal>
  );
}
const m = StyleSheet.create({
  backdrop:{ flex:1, backgroundColor:"rgba(0,0,0,0.25)", justifyContent:"flex-start", alignItems:"flex-end" },
  sheet:{ backgroundColor:colors.card, marginTop:56, marginRight:8, borderRadius:12, padding:8, minWidth:220, borderColor:colors.cardBorder, borderWidth:1 },
  item:{ flexDirection:"row", alignItems:"center", gap:10, paddingVertical:10, paddingHorizontal:12 },
  label:{ fontWeight:"700", color:colors.text }
});

function AuthGate({ children }) {
  const [loading, setLoading] = React.useState(true);
  const [session, setSession] = React.useState(null);

  React.useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => { if (!mounted) return; setSession(data.session); setLoading(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  if (loading) return null;
  if (!session) return <AuthScreen />;
  return children;
}

const Stack = createNativeStackNavigator();

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <NavigationContainer>
        <MenuModal visible={menuOpen} onClose={() => setMenuOpen(false)} navigation={{ navigate: (r)=>navRef.current?.navigate(r) }} />
        <AuthGate>
          <Stack.Navigator
            screenOptions={{
              headerStyle:{ backgroundColor: colors.brand },
              headerTintColor: "#fff",
              headerTitle: "Turappen",
              headerRight: () => (
                <Pressable onPress={() => setMenuOpen(true)} style={{ paddingHorizontal:12 }}>
                  <MaterialCommunityIcons name="menu" size={22} color="#fff" />
                </Pressable>
              )
            }}
          >
            <Stack.Screen name="Feed" component={FeedScreen} />
            <Stack.Screen name="Map" component={MapScreen} />
            <Stack.Screen name="Camera" component={CameraScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: "Varsler" }} />
            <Stack.Screen name="Groups" component={GroupsScreen} options={{ title: "Grupper" }} />
            <Stack.Screen name="ReportIssue" component={ReportIssueScreen} options={{ title: "Rapporter problem" }} />
            <Stack.Screen name="About" component={AboutScreen} options={{ title: "Om appen" }} />
            <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: "Innlegg" }} />
            <Stack.Screen name="FollowersList" component={FollowersListScreen} options={{ title: "Følgere" }} />
            <Stack.Screen name="FollowingList" component={FollowingListScreen} options={{ title: "Følger" }} />
          </Stack.Navigator>
        </AuthGate>
      </NavigationContainer>
      <Toast />
    </>
  );
}
