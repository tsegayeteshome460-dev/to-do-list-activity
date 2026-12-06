import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTodos, type When } from '@/hooks/useTodos';
import { useAppTheme } from '@/hooks/useAppTheme';
import { radius, space } from '@/constants/theme';

const WHENS: When[] = ['Today', 'Tomorrow', 'This Week'];

export default function StatsScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { todos, stats } = useTodos();

  const cards = [
    { label: 'Total', value: stats.total },
    { label: 'Done', value: stats.done },
    { label: 'Pending', value: stats.pending },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space.xl, paddingTop: insets.top + space.xl, gap: space.lg }}>
      <Text style={[styles.h1, { color: colors.text }]}>Your progress</Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.big, { color: colors.primary }]}>{stats.percent}%</Text>
        <Text style={{ color: colors.sub }}>of your tasks are complete</Text>
        <View style={[styles.track, { backgroundColor: colors.primarySoft }]}>
          <View style={[styles.fill, { width: `${stats.percent}%`, backgroundColor: colors.primary }]} />
        </View>
      </View>

      <View style={styles.row}>
        {cards.map((c) => (
          <View key={c.label} style={[styles.mini, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.miniValue, { color: colors.text }]}>{c.value}</Text>
            <Text style={{ color: colors.sub }}>{c.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, gap: space.md }]}>
        <Text style={[styles.h2, { color: colors.text }]}>By time</Text>
        {WHENS.map((w) => {
          const all = todos.filter((t) => t.when === w);
          const done = all.filter((t) => t.done).length;
          const pct = all.length ? (done / all.length) * 100 : 0;
          return (
            <View key={w} style={{ gap: 6 }}>
              <View style={styles.between}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>{w}</Text>
                <Text style={{ color: colors.sub }}>
                  {done}/{all.length}
                </Text>
              </View>
              <View style={[styles.track, { backgroundColor: colors.primarySoft }]}>
                <View style={[styles.fill, { width: `${pct}%`, backgroundColor: colors.primary }]} />
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '800' },
  h2: { fontSize: 18, fontWeight: '700' },
  card: { padding: space.xl, borderRadius: radius.lg, borderWidth: 1, gap: 4 },
  big: { fontSize: 52, fontWeight: '800' },
  track: { height: 10, borderRadius: 5, overflow: 'hidden', marginTop: space.sm },
  fill: { height: '100%', borderRadius: 5 },
  row: { flexDirection: 'row', gap: space.md },
  mini: { flex: 1, padding: space.lg, borderRadius: radius.md, borderWidth: 1, alignItems: 'center' },
  miniValue: { fontSize: 26, fontWeight: '800' },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
});