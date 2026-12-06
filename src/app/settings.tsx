import React from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { ProfilePhoto } from '@/components/ProfilePhoto';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useTodos } from '@/hooks/useTodos';
import { radius, space } from '@/constants/theme';

export default function SettingsScreen() {
  const { colors, isDark, setMode } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { clearDone, stats } = useTodos();

  const confirmClear = () => {
    if (!stats.done) {
      if (Platform.OS === 'web') {
        window.alert('Nothing to clear\nYou have no completed tasks.');
      } else {
        Alert.alert('Nothing to clear', 'You have no completed tasks.');
      }
      return;
    }

    const message = `Delete ${stats.done} completed task(s)?`;

    if (Platform.OS === 'web') {
      if (window.confirm(`Clear completed?\n${message}`)) clearDone();
      return;
    }

    Alert.alert('Clear completed?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearDone },
    ]);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space.xl, paddingTop: insets.top + space.xl, gap: space.lg }}>
      <View style={styles.profile}>
        <ProfilePhoto />
        <Text style={[styles.name, { color: colors.text }]}>My Profile</Text>
        <Text style={{ color: colors.sub }}>
          {stats.done} of {stats.total} tasks done
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.item}>
          <Icon name="moon-outline" color={colors.primary} />
          <Text style={[styles.label, { color: colors.text }]}>Dark mode</Text>
          <Switch
            value={isDark}
            onValueChange={(v) => setMode(v ? 'dark' : 'light')}
            trackColor={{ true: colors.primary }}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <Pressable onPress={confirmClear} style={styles.item}>
          <Icon name="trash-outline" color={colors.danger} />
          <Text style={[styles.label, { color: colors.danger }]}>Clear completed tasks</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', gap: 6, marginBottom: space.md },
  name: { fontSize: 22, fontWeight: '800' },
  card: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: space.lg },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.lg },
  label: { flex: 1, fontSize: 16, fontWeight: '600' },
  divider: { height: 1 },
});