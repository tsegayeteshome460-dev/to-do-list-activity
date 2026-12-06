import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from './Icon';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/useAppTheme';
import { radius, space } from '@/constants/theme';
import type { Todo } from '@/hooks/useTodos';

type Props = {
  todo: Todo;
  onToggle: () => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
};

const OVERDUE = '#EF4444';

function formatReminder(at: number) {
  const d = new Date(at);
  const sameDay = d.toDateString() === new Date().toDateString();
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return sameDay ? time : `${d.toLocaleDateString([], { weekday: 'short' })} ${time}`;
}

export function TodoItem({ todo, onToggle, onDelete, onMoveUp, onMoveDown, isFirst, isLast }: Props) {
  const { colors } = useAppTheme();
  const enter = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
  }, [enter]);

  const handleToggle = () => {
    Animated.sequence([
      Animated.timing(pop, { toValue: 0.82, duration: 90, useNativeDriver: true }),
      Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    onToggle();
  };

  const overdue = !!todo.reminderAt && !todo.done && todo.reminderAt < Date.now();

  return (
    <Animated.View
      style={{
        opacity: enter,
        transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
      }}>
      <Pressable
        onPress={handleToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.done }}
        accessibilityLabel={todo.title}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
        ]}>
        <Animated.View
          style={[
            styles.check,
            {
              transform: [{ scale: pop }],
              borderColor: todo.done ? colors.primary : colors.muted,
              backgroundColor: todo.done ? colors.primary : 'transparent',
            },
          ]}>
          {todo.done && <Icon name="checkmark" size={16} color={colors.onPrimary} />}
        </Animated.View>

        <View style={styles.body}>
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              { color: todo.done ? colors.muted : colors.text },
              todo.done && styles.strike,
            ]}>
            {todo.title}
          </Text>
          <View style={styles.meta}>
            <Icon name="calendar-outline" size={14} color={colors.sub} />
            <Text style={[styles.when, { color: colors.sub }]}>{todo.when}</Text>
            {todo.startTime ? (
              <Text style={[styles.when, { color: colors.primary, fontWeight: '700' }]}>
                {todo.startTime}{todo.endTime ? ' - ' + todo.endTime : ''}
              </Text>
            ) : null}
            {todo.reminderAt ? (
              <>
                <Icon
                  name="alarm-outline"
                  size={14}
                  color={overdue ? OVERDUE : colors.primary}
                />
                <Text style={[styles.when, { color: overdue ? OVERDUE : colors.primary }]}>
                  {formatReminder(todo.reminderAt)}
                </Text>
              </>
            ) : null}
          </View>
        </View>

        {onMoveUp && (
          <Pressable
            onPress={onMoveUp}
            disabled={isFirst}
            hitSlop={10}
            accessibilityLabel={`Move up ${todo.title}`}
            style={[styles.star, { opacity: isFirst ? 0.3 : 1 }]}>
            <Ionicons name="arrow-up-outline" size={22} color={colors.muted} />
          </Pressable>
        )}

        {onMoveDown && (
          <Pressable
            onPress={onMoveDown}
            disabled={isLast}
            hitSlop={10}
            accessibilityLabel={`Move down ${todo.title}`}
            style={[styles.star, { opacity: isLast ? 0.3 : 1 }]}>
            <Ionicons name="arrow-down-outline" size={22} color={colors.muted} />
          </Pressable>
        )}

        <Pressable
          onPress={onDelete}
          hitSlop={12}
          accessibilityLabel={`Delete ${todo.title}`}
          style={styles.trash}>
          <Icon name="trash-outline" size={20} color={colors.muted} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: space.md,
    gap: space.md,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 17, fontWeight: '600' },
  strike: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  when: { fontSize: 13 },
  star: { padding: 4 },
  trash: { padding: 4 },
});