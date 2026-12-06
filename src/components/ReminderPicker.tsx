import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Icon } from './Icon';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useTodos, type ReminderSpec } from '@/hooks/useTodos';
import { ensurePermission } from '@/lib/notify';

const QUICK = [
  { label: '1 min', minutes: 1 },
  { label: '10 min', minutes: 10 },
  { label: '30 min', minutes: 30 },
  { label: '1 hour', minutes: 60 },
];

export function ReminderPicker() {
  const { colors } = useAppTheme();
  const { reminder, setReminder, timeRange, setTimeRange } = useTodos();
  const [custom, setCustom] = useState('');
  const [error, setError] = useState('');

  const pick = (spec: ReminderSpec | null) => {
    setError('');
    setReminder(spec);
    if (spec) ensurePermission();
  };

  const applyCustom = () => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(custom.trim());
    const hour = m ? Number(m[1]) : -1;
    const minute = m ? Number(m[2]) : -1;
    if (!m || hour > 23 || minute > 59) {
      setError('Use HH:MM, for example 14:30');
      return;
    }
    pick({ type: 'at', hour, minute });
    setCustom('');
  };

  const onTime = (key: 'start' | 'end', v: string) => {
    const clean = v.replace(/[^0-9:]/g, '').slice(0, 5);
    const next = { ...timeRange, [key]: clean };
    setTimeRange(next);
    const ok = (s: string) => s === '' || /^([01]?\d|2[0-3]):[0-5]\d$/.test(s);
    if (!ok(next.start) || !ok(next.end)) setError('Use HH:MM, for example 14:00');
    else if (next.start && next.end && next.end <= next.start && next.start.length === 5 && next.end.length === 5) setError('End time must be after start time');
    else setError('');
  };

  const isIn = (minutes: number) => reminder?.type === 'in' && reminder.minutes === minutes;

  const Chip = ({
    label,
    active,
    onPress,
  }: {
    label: string;
    active: boolean;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );

  const summary =
    reminder == null
      ? 'No reminder'
      : reminder.type === 'in'
        ? `Reminder in ${reminder.minutes} min`
        : `Reminder at ${String(reminder.hour).padStart(2, '0')}:${String(reminder.minute).padStart(2, '0')}`;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Icon name="alarm-outline" size={20} color={colors.primary} />
        <Chip label="None" active={reminder == null} onPress={() => pick(null)} />
        {QUICK.map((q) => (
          <Chip
            key={q.label}
            label={q.label}
            active={isIn(q.minutes)}
            onPress={() => pick({ type: 'in', minutes: q.minutes })}
          />
        ))}
      </View>
      <View style={styles.row}>
        <TextInput
          value={custom}
          onChangeText={setCustom}
          onSubmitEditing={applyCustom}
          placeholder="HH:MM"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
          ]}
        />
        <Chip label="Set time" active={reminder?.type === 'at'} onPress={applyCustom} />
        <Text style={[styles.summary, { color: colors.sub }]}>{summary}</Text>
      </View>
      <View style={styles.row}>
        <Text style={[styles.summary, { color: colors.sub }]}>From</Text>
        <TextInput value={timeRange.start} onChangeText={(v) => onTime('start', v)} placeholder="14:00" placeholderTextColor={colors.muted} style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]} />
        <Text style={[styles.summary, { color: colors.sub }]}>To</Text>
        <TextInput value={timeRange.end} onChangeText={(v) => onTime('end', v)} placeholder="16:00" placeholderTextColor={colors.muted} style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 4, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  input: {
    width: 90,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
  },
  summary: { fontSize: 13 },
  error: { color: '#EF4444', fontSize: 12 },
});