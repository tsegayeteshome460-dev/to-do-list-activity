import React from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { TodoProvider, useTodos } from '@/hooks/useTodos';
import { useAppTheme } from '@/hooks/useAppTheme';

type BarProps = { state: { index: number; routes: { name: string }[] } };

const STAR = '#F59E0B';

function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

function ActionBar({ state }: BarProps) {
  const { colors } = useAppTheme();
  const { clearDone, stats, requestFocus, priorityOnly, togglePriorityFilter } = useTodos();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const activeName = state.routes[state.index]?.name;

  const handleDelete = () => {
    if (stats.done === 0) {
      notify('Nothing to delete', 'Mark a task as done first, then tap Delete.');
      return;
    }
    clearDone();
  };

  const Item = ({
    label,
    icon,
    active,
    color: customColor,
    onPress,
  }: {
    label: string;
    icon: React.ComponentProps<typeof Icon>['name'];
    active?: boolean;
    color?: string;
    onPress: () => void;
  }) => {
    const color = customColor ?? (active ? colors.primary : colors.muted);
    return (
      <Pressable style={styles.item} onPress={onPress} accessibilityLabel={label}>
        <Icon name={icon} color={color} />
        <Text style={[styles.label, { color }]}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      <Item
        label="Home"
        icon={activeName === 'index' ? 'home' : 'home-outline'}
        active={activeName === 'index'}
        onPress={() => router.navigate('/')}
      />
      <Item
        label="Add"
        icon="add-circle-outline"
        onPress={() => {
          router.navigate('/');
          requestFocus();
        }}
      />
      <Item
        label="Stats"
        icon={activeName === 'explore' ? 'bar-chart' : 'bar-chart-outline'}
        active={activeName === 'explore'}
        onPress={() => router.navigate('/explore')}
      />
      <Item
        label="Profile"
        icon={activeName === 'settings' ? 'person' : 'person-outline'}
        active={activeName === 'settings'}
        onPress={() => router.navigate('/settings')}
      />
    </View>
  );
}

function Navigator() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <ActionBar state={props.state} />}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="explore" options={{ title: 'Stats' }} />
        <Tabs.Screen name="settings" options={{ title: 'Profile' }} />
      </Tabs>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TodoProvider>
        <Navigator />
      </TodoProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 6,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: { fontSize: 12, fontWeight: '600' },
});