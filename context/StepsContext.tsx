import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pedometer } from "expo-sensors";

export interface DayRecord {
  date: string;
  steps: number;
}

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100];

interface StepsContextType {
  todaySteps: number;
  weekHistory: DayRecord[];
  goal: number;
  strideLength: number;
  weight: number;
  isTracking: boolean;
  isPedometerAvailable: boolean;
  distance: number;
  calories: number;
  progress: number;
  currentStreak: number;
  longestStreak: number;
  newMilestone: number | null;
  dismissMilestone: () => void;
  setGoal: (g: number) => void;
  setStrideLength: (l: number) => void;
  setWeight: (w: number) => void;
  resetToday: () => void;
  addDemoSteps: () => void;
}

const StepsContext = createContext<StepsContextType | null>(null);

const STORAGE_KEYS = {
  HISTORY: "steps_history_v1",
  GOAL: "steps_goal_v1",
  STRIDE: "steps_stride_v1",
  WEIGHT: "steps_weight_v1",
  LAST_MILESTONE: "steps_last_milestone_v1",
};

function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function computeStreaks(
  historyMap: Record<string, number>,
  goalValue: number
): { current: number; longest: number } {
  if (goalValue <= 0) return { current: 0, longest: 0 };

  const today = todayDateString();
  const todayMet = (historyMap[today] ?? 0) >= goalValue;

  // --- Current streak: walk backwards from today (or yesterday if today not met) ---
  let current = 0;
  const startDate = new Date();
  if (!todayMet) startDate.setDate(startDate.getDate() - 1);

  for (let i = 0; i < 365; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    if ((historyMap[dateStr] ?? 0) >= goalValue) {
      current++;
    } else {
      break;
    }
  }

  // --- Longest streak: scan all dates in order ---
  const allDates = Object.keys(historyMap).sort();
  let longest = 0;
  let run = 0;
  let prevStr: string | null = null;

  for (const dateStr of allDates) {
    const steps = historyMap[dateStr] ?? 0;
    if (steps >= goalValue) {
      if (prevStr) {
        const prev = new Date(prevStr + "T12:00:00");
        const curr = new Date(dateStr + "T12:00:00");
        const diffDays = Math.round(
          (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
        );
        run = diffDays === 1 ? run + 1 : 1;
      } else {
        run = 1;
      }
      if (run > longest) longest = run;
      prevStr = dateStr;
    } else {
      run = 0;
      prevStr = null;
    }
  }

  return { current, longest };
}

export function StepsProvider({ children }: { children: React.ReactNode }) {
  const [todaySteps, setTodaySteps] = useState(0);
  const [history, setHistory] = useState<Record<string, number>>({});
  const [goal, setGoalState] = useState(10000);
  const [strideLength, setStrideLengthState] = useState(0.762);
  const [weight, setWeightState] = useState(70);
  const [isTracking, setIsTracking] = useState(false);
  const [isPedometerAvailable, setIsPedometerAvailable] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [newMilestone, setNewMilestone] = useState<number | null>(null);
  const [lastMilestone, setLastMilestone] = useState(0);

  const subscriptionRef = useRef<ReturnType<typeof Pedometer.watchStepCount> | null>(null);
  const baseStepsRef = useRef(0);

  useEffect(() => {
    loadSettings();
    loadHistory();
    initPedometer();
    return () => {
      subscriptionRef.current?.remove();
    };
  }, []);

  // Recompute streaks whenever history or goal changes
  useEffect(() => {
    const { current, longest } = computeStreaks(history, goal);
    setCurrentStreak(current);
    setLongestStreak(longest);

    // Check for new milestone
    const hitMilestone = STREAK_MILESTONES.filter(
      (m) => current >= m && m > lastMilestone
    );
    if (hitMilestone.length > 0) {
      const highest = Math.max(...hitMilestone);
      setNewMilestone(highest);
      setLastMilestone(highest);
      AsyncStorage.setItem(STORAGE_KEYS.LAST_MILESTONE, String(highest)).catch(() => {});
    }
  }, [history, goal, lastMilestone]);

  async function loadSettings() {
    try {
      const [g, s, w, lm] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.GOAL),
        AsyncStorage.getItem(STORAGE_KEYS.STRIDE),
        AsyncStorage.getItem(STORAGE_KEYS.WEIGHT),
        AsyncStorage.getItem(STORAGE_KEYS.LAST_MILESTONE),
      ]);
      if (g) setGoalState(Number(g));
      if (s) setStrideLengthState(Number(s));
      if (w) setWeightState(Number(w));
      if (lm) setLastMilestone(Number(lm));
    } catch {}
  }

  async function loadHistory() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, number>;
        setHistory(parsed);
        const today = todayDateString();
        if (parsed[today]) {
          baseStepsRef.current = parsed[today];
          setTodaySteps(parsed[today]);
        }
      }
    } catch {}
  }

  async function saveHistory(updated: Record<string, number>) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    } catch {}
  }

  async function initPedometer() {
    if (Platform.OS === "web") {
      setIsPedometerAvailable(false);
      return;
    }
    try {
      const available = await Pedometer.isAvailableAsync();
      if (!available) { setIsPedometerAvailable(false); return; }
      const { status } = await Pedometer.requestPermissionsAsync();
      if (status !== "granted") { setIsPedometerAvailable(false); return; }

      setIsPedometerAvailable(true);
      setIsTracking(true);

      const now = new Date();
      try {
        const result = await Pedometer.getStepCountAsync(startOfDay(now), now);
        baseStepsRef.current = 0;
        setTodaySteps(result.steps);
        updateHistoryEntry(result.steps);
      } catch {}

      subscriptionRef.current = Pedometer.watchStepCount((result) => {
        const newTotal = baseStepsRef.current + result.steps;
        setTodaySteps(newTotal);
        updateHistoryEntry(newTotal);
      });
    } catch {
      setIsPedometerAvailable(false);
    }
  }

  const updateHistoryEntry = useCallback((steps: number) => {
    const today = todayDateString();
    setHistory((prev) => {
      const updated = { ...prev, [today]: steps };
      saveHistory(updated);
      return updated;
    });
  }, []);

  const dismissMilestone = useCallback(() => {
    setNewMilestone(null);
  }, []);

  const setGoal = useCallback(async (g: number) => {
    setGoalState(g);
    await AsyncStorage.setItem(STORAGE_KEYS.GOAL, String(g));
  }, []);

  const setStrideLength = useCallback(async (l: number) => {
    setStrideLengthState(l);
    await AsyncStorage.setItem(STORAGE_KEYS.STRIDE, String(l));
  }, []);

  const setWeight = useCallback(async (w: number) => {
    setWeightState(w);
    await AsyncStorage.setItem(STORAGE_KEYS.WEIGHT, String(w));
  }, []);

  const resetToday = useCallback(async () => {
    const today = todayDateString();
    baseStepsRef.current = 0;
    setTodaySteps(0);
    setHistory((prev) => {
      const updated = { ...prev, [today]: 0 };
      saveHistory(updated);
      return updated;
    });
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
    if (isPedometerAvailable) {
      subscriptionRef.current = Pedometer.watchStepCount((result) => {
        setTodaySteps(result.steps);
        updateHistoryEntry(result.steps);
      });
    }
  }, [isPedometerAvailable, updateHistoryEntry]);

  const addDemoSteps = useCallback(() => {
    const add = Math.floor(Math.random() * 500) + 200;
    setTodaySteps((prev) => {
      const next = prev + add;
      updateHistoryEntry(next);
      return next;
    });
  }, [updateHistoryEntry]);

  const distance = (todaySteps * strideLength) / 1000;
  const calories = Math.round(todaySteps * 0.04 * (weight / 70));
  const progress = Math.min(todaySteps / goal, 1);

  const weekHistory: DayRecord[] = getLast7Days().map((date) => ({
    date,
    steps: history[date] ?? 0,
  }));

  return (
    <StepsContext.Provider
      value={{
        todaySteps,
        weekHistory,
        goal,
        strideLength,
        weight,
        isTracking,
        isPedometerAvailable,
        distance,
        calories,
        progress,
        currentStreak,
        longestStreak,
        newMilestone,
        dismissMilestone,
        setGoal,
        setStrideLength,
        setWeight,
        resetToday,
        addDemoSteps,
      }}
    >
      {children}
    </StepsContext.Provider>
  );
}

export function useSteps() {
  const ctx = useContext(StepsContext);
  if (!ctx) throw new Error("useSteps must be used inside StepsProvider");
  return ctx;
}
