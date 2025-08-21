import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Badge = ({ icon, label }) => {
  if (!label) return null;
  return (
    <View style={styles.b}>
      <Text style={styles.i}>{icon}</Text>
      <Text style={styles.t}>{label}</Text>
    </View>
  );
};

export default function RatingBadges({ ratings }) {
  if (!ratings) return null;
  return (
    <View style={styles.row}>
      <Badge icon="🐟" label={ratings.fish} />
      <Badge icon="🍓" label={ratings.berries} />
      <Badge icon="🍄" label={ratings.mushroom} />
      <Badge icon="⛺️" label={ratings.camp} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, paddingHorizontal: 8, paddingVertical: 6 },
  b: {
    backgroundColor: '#e8e0cf',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  i: { fontSize: 14, marginRight: 6 },
  t: { fontSize: 14, color: '#234' },
});
