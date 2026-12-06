import React, { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { TodoItem } from '@/components/TodoItem';
import { useTodos, type When } from '@/hooks/useTodos';
import { ReminderPicker } from '@/components/ReminderPicker';
import { useAppTheme } from '@/hooks/useAppTheme';
import { radius, space } from '@/constants/theme';

const WHENS: When[] = ['Today', 'Tomorrow', 'This Week'];

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { todos: allTodos, add, toggle, remove, stats, focusTick, togglePriority, priorityOnly, move } = useTodos();
  const todos = priorityOnly ? allTodos.filter((t) => t.priority) : allTodos;

  const [text, setText] = useState('');
  const [when, setWhen] = useState<When>('Today');
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  React.useEffect(() => {
    if (focusTick > 0) inputRef.current?.focus();
  }, [focusTick]);
  const fab = useRef(new Animated.Value(1)).current;

  const submit = () => {
    if (!text.trim()) return;
    add(text, when);
    setText('');
  };

  const pressFab = () => {
    Animated.sequence([
      Animated.timing(fab, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.spring(fab, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    inputRef.current?.focus();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: insets.top + space.md }]}>
        <View style={styles.logo}>
          <Icon name="checkmark" size={34} color={colors.primary} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.title}>Todo List</Text>
          <Text style={styles.subtitle}>
            {stats.pending === 0 ? 'All done. Enjoy your day!' : `${stats.pending} left. Plan your day, get things done!`}
          </Text>
        </View>
        <Pressable onPress={() => router.push('/settings')} hitSlop={12} accessibilityLabel="Settings">
          <Icon name="settings-sharp" size={26} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Add task */}
      <View style={styles.addWrap}>
        <View style={styles.addRow}>
          <View style={[styles.inputBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Icon name="add" size={22} color={colors.sub} />
            <TextInput
              ref={inputRef}
              value={text}
              onChangeText={setText}
              onSubmitEditing={submit}
              returnKeyType="done"
              placeholder="Add a new task..."
              placeholderTextColor={colors.muted}
              style={[styles.input, { color: colors.text }]}
            />
          </View>
          <Pressable
            onPress={submit}
            disabled={!text.trim()}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary, opacity: !text.trim() ? 0.5 : pressed ? 0.85 : 1 },
            ]}>
            <Text style={styles.addText}>Add</Text>
          </Pressable>
        </View>

        <View style={styles.chips}>
          {WHENS.map((w) => {
            const active = w === when;
            return (
              <Pressable
                key={w}
                onPress={() => setWhen(w)}
                style={[
                  styles.chip,
                  { backgroundColor: active ? colors.primary : colors.primarySoft },
                ]}>
                <Text style={{ color: active ? '#FFFFFF' : colors.primary, fontWeight: '600', fontSize: 13 }}>
                  {w}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* List */}
      <ReminderPicker />
<FlatList
        data={todos}
        keyExtractor={(t) => t.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <TodoItem todo={item} onToggle={() => toggle(item.id)} onDelete={() => remove(item.id)} onMoveUp={() => move(item.id, -1)} onMoveDown={() => move(item.id, 1)} isFirst={index === 0} isLast={index === todos.length - 1} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="leaf-outline" size={48} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No tasks yet</Text>
            <Text style={{ color: colors.sub }}>Type a task above and tap Add.</Text>
          </View>
        }
      />

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    paddingHorizontal: space.xl,
    paddingBottom: space.xl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logo: {
    width: 62,
    height: 62,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  subtitle: { color: '#DCE7FF', fontSize: 13, marginTop: 2 },
  addWrap: { padding: space.lg, gap: space.md },
  addRow: { flexDirection: 'row', gap: space.md },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    height: 50,
  },
  input: { flex: 1, fontSize: 16 },
  addBtn: {
    paddingHorizontal: 22,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  chips: { flexDirection: 'row', gap: space.sm },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill },
  list: { paddingHorizontal: space.lg, paddingBottom: 110, flexGrow: 1 },
  empty: { alignItems: 'center', gap: 6, marginTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  fab: {
    position: 'absolute',
    right: space.xl,
    bottom: space.xl,
    elevation: 6,
    shadowColor: '#1D5FF0',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  fabInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
});





