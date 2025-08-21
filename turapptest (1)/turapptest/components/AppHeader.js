// Project/components/AppHeader.js
import React from 'react';
import { Platform, View, Text, StyleSheet, Pressable, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const COLORS = {
  HEADER_BG: '#2F4F2F',   // grønn
  HEADER_TXT: '#FFFFFF',
  BG: '#EFE4D1',
};

/**
 * Felles toppbanner for ALLE skjermer.
 * - Viser tittel og logo til venstre
 * - Viser skjold + hamburger KUN på Profile-skjermen
 * - Håndterer safe area og notch (iPhone 11 m.fl.)
 */
export default function AppHeader({ route, navigation, options }) {
  const insets = useSafeAreaInsets();

  // Mindre høyde, men med god “luft” for logoen
  const topPad =
    Platform.OS === 'ios'
      ? Math.max(insets.top, 12)
      : (StatusBar.currentHeight || 0) + 8;

  const isProfile = route?.name === 'Profil';

  return (
    <View style={[styles.wrap, { paddingTop: topPad }]}>
      <View style={styles.row}>
        {/* Venstre: logo + tittel */}
        <View style={styles.left}>
          <MaterialCommunityIcons name="leaf" size={22} color={COLORS.HEADER_TXT} style={{ marginRight: 8 }} />
          <Text style={styles.title}>{options?.title ?? 'Turappen'}</Text>
        </View>

        {/* Høyre: kun på Profile */}
        {isProfile ? (
          <View style={styles.right}>
            <Pressable
              onPress={() => {
                // TODO: naviger til sikkerhet (nødinformasjon)
                // navigation.navigate('Sikkerhet');
              }}
              style={styles.iconBtn}
              hitSlop={10}
            >
              <MaterialCommunityIcons name="shield-outline" size={22} color={COLORS.HEADER_TXT} />
            </Pressable>
            <Pressable
              onPress={() => {
                // TODO: åpne meny (ActionSheet/Modal)
                // navigation.navigate('Meny');
              }}
              style={styles.iconBtn}
              hitSlop={10}
            >
              <MaterialCommunityIcons name="menu" size={22} color={COLORS.HEADER_TXT} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.right} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.HEADER_BG,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingBottom: 10,
  },
  row: {
    height: 48,                        // kompakt header
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: { marginLeft: 14 },
  title: {
    color: COLORS.HEADER_TXT,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
