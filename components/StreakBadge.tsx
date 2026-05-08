import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StreakBadgeProps {
  streak: number;
  longestStreak: number;
}

function streakColor(streak: number): string {
  if (streak >= 30) return "#FF4500";
  if (streak >= 14) return "#FF6B00";
  if (streak >= 7) return "#FF8C00";
  if (streak >= 3) return "#FFA500";
  return "#FFB347";
}

function streakLabel(streak: number): string {
  if (streak >= 100) return "Legendary";
  if (streak >= 50) return "Elite";
  if (streak >= 30) return "On Fire";
  if (streak >= 14) return "Unstoppable";
  if (streak >= 7) return "Hot Streak";
  if (streak >= 3) return "Building";
  if (streak === 1) return "Getting Started";
  return "Start a streak!";
}

export function StreakBadge({ streak, longestStreak }: StreakBadgeProps) {
  const colors = useColors();
  const color = streak > 0 ? streakColor(streak) : colors.mutedForeground;
  const bgColor = streak > 0 ? `${color}18` : colors.muted;

  return (
    <View style={[styles.container, { backgroundColor: bgColor, borderColor: streak > 0 ? `${color}40` : colors.border }]}>
      <View style={styles.left}>
        <Text style={styles.flame}>{streak > 0 ? "🔥" : "💤"}</Text>
        <View>
          <View style={styles.streakRow}>
            <Text style={[styles.streakCount, { color: streak > 0 ? color : colors.mutedForeground, fontFamily: "Inter_700Bold" }]}>
              {streak}
            </Text>
            <Text style={[styles.dayLabel, { color: streak > 0 ? color : colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              {streak === 1 ? " day" : " day streak"}
            </Text>
          </View>
          <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {streakLabel(streak)}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text style={[styles.bestLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Best
        </Text>
        <Text style={[styles.bestCount, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          {longestStreak}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  flame: {
    fontSize: 28,
  },
  streakRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  streakCount: {
    fontSize: 24,
    lineHeight: 28,
  },
  dayLabel: {
    fontSize: 14,
  },
  label: {
    fontSize: 12,
    marginTop: 1,
  },
  right: {
    alignItems: "center",
    gap: 2,
  },
  bestLabel: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  bestCount: {
    fontSize: 20,
  },
});
