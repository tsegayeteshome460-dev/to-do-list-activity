import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  cancelReminder,
  scheduleReminder,
  setupNotifications,
  showNow,
} from '@/lib/notify';

export type When = 'Today' | 'Tomorrow' | 'This Week';

export type ReminderSpec =
  | { type: 'in'; minutes: number }
  | { type: 'at'; hour: number; minute: number };

export type TimeRange = { start: string; end: string };

export type Todo = {
  id: string;
  title: string;
  done: boolean;
  when: When;
  priority: boolean;
  reminderAt: number | null;
  notifId: string | null; startTime: string | null; endTime: string | null;
};

type Stats = {
  total: number;
  done: number;
  pending: number;
  percent: number;
};

type TodoContextType = {
  todos: Todo[];
  stats: Stats;
  add: (title: string, when: When) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clearDone: () => void;
  focusTick: number;
  requestFocus: () => void;
  togglePriority: (id: string) => void;
  move: (id: string, direction: -1 | 1) => void;
  priorityOnly: boolean;
  togglePriorityFilter: () => void;
  reminder: ReminderSpec | null;
  setReminder: (spec: ReminderSpec | null) => void; timeRange: TimeRange; setTimeRange: (r: TimeRange) => void;
};

const STORAGE_KEY = 'todos-v1';
const FIRED = 'fired';

const TodoContext = createContext<TodoContextType | undefined>(undefined);

function computeAt(spec: ReminderSpec): number {
  if (spec.type === 'in') return Date.now() + spec.minutes * 60000;
  const d = new Date();
  d.setHours(spec.hour, spec.minute, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  return d.getTime();
}

function normalize(raw: Partial<Todo>): Todo | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.title !== 'string') return null;
  const when: When =
    raw.when === 'Tomorrow' || raw.when === 'This Week' ? raw.when : 'Today';
  return {
    id: raw.id,
    title: raw.title,
    done: !!raw.done,
    when,
    priority: !!raw.priority,
    reminderAt: typeof raw.reminderAt === 'number' ? raw.reminderAt : null,
    notifId: typeof raw.notifId === 'string' ? raw.notifId : null, startTime: typeof raw.startTime === 'string' ? raw.startTime : null, endTime: typeof raw.endTime === 'string' ? raw.endTime : null,
  };
}

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [focusTick, setFocusTick] = useState(0);
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [reminder, setReminder] = useState<ReminderSpec | null>(null); const [timeRange, setTimeRange] = useState<TimeRange>({ start: '', end: '' });
  const [hydrated, setHydrated] = useState(false);
  const todosRef = useRef<Todo[]>(todos);
  todosRef.current = todos;

  useEffect(() => {
    setupNotifications();
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Todo>[];
          const list = parsed.map(normalize).filter((t): t is Todo => t !== null);
          setTodos((prev) => {
            const known = new Set(prev.map((t) => t.id));
            return [...prev, ...list.filter((t) => !known.has(t.id))];
          });
        }
      } catch {}
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos)).catch(() => {});
  }, [todos, hydrated]);

  // Web only: check every 10 seconds if a reminder time has come.
  useEffect(() => {
    if (Platform.OS !== 'web' || !hydrated) return;
    const tick = () => {
      const now = Date.now();
      const due = todosRef.current.filter(
        (t) => !t.done && t.reminderAt && t.reminderAt <= now && t.notifId !== FIRED
      );
      if (due.length === 0) return;
      due.forEach((t) => showNow(t.title, now - (t.reminderAt as number) > 60000));
      const ids = new Set(due.map((t) => t.id));
      setTodos((prev) =>
        prev.map((t) => (ids.has(t.id) ? { ...t, notifId: FIRED } : t))
      );
    };
    tick();
    const handle = setInterval(tick, 10000);
    return () => clearInterval(handle);
  }, [hydrated]);

  const add = (title: string, when: When) => {
    const id = Date.now().toString();
    const reminderAt = reminder ? computeAt(reminder) : null;
    setTodos((prev) => [
      { id, title, done: false, when, priority: false, reminderAt, notifId: null, startTime: timeRange.start || null, endTime: timeRange.end || null },
      ...prev,
    ]);
    if (reminderAt) {
      scheduleReminder(id, title, reminderAt).then((nid) => {
        if (nid) {
          setTodos((prev) =>
            prev.map((t) =>
              t.id === id && t.notifId !== FIRED ? { ...t, notifId: nid } : t
            )
          );
        }
      });
    }
    setReminder(null); setTimeRange({ start: '', end: '' });
  };

  const toggle = (id: string) => {
    const t = todos.find((x) => x.id === id);
    if (t && !t.done && t.reminderAt) cancelReminder(id, t.notifId ?? undefined);
    setTodos((prev) => prev.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  };

  const togglePriority = (id: string) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, priority: !t.priority } : t))
    );

  const move = (id: string, direction: -1 | 1) =>
    setTodos((prev) => {
      const i = prev.findIndex((t) => t.id === id);
      const j = i + direction; // -1 = up, +1 = down
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const copy = [...prev];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const remove = (id: string) => {
    const t = todos.find((x) => x.id === id);
    if (t) cancelReminder(id, t.notifId ?? undefined);
    setTodos((prev) => prev.filter((x) => x.id !== id));
  };

  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  const requestFocus = () => setFocusTick((n) => n + 1);

  const togglePriorityFilter = () => setPriorityOnly((v) => !v);

  const stats = useMemo<Stats>(() => {
    const total = todos.length;
    const done = todos.filter((t) => t.done).length;
    return {
      total,
      done,
      pending: total - done,
      percent: total === 0 ? 0 : Math.round((done / total) * 100),
    };
  }, [todos]);

  return (
    <TodoContext.Provider
      value={{
        todos,
        stats,
        add,
        toggle,
        remove,
        clearDone,
        focusTick,
        requestFocus,
        togglePriority,
        move,
        priorityOnly,
        togglePriorityFilter,
        reminder,
        setReminder, timeRange, setTimeRange,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

export function useTodos() {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error('useTodos must be used inside TodoProvider');
  return ctx;
}
