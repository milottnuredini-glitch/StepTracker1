import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { DayRecord } from "@/context/StepsContext";

interface WeeklyChartProps {
  data: DayRecord[];
  goal: number;
}

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function getDayLabel(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return DAY_LABELS[d.getDay()];
}

function isToday(dateStr: string): boolean {
  return dateStr === new Date().toISOString().slice(0, 10);
}

export function WeeklyChart({ data, goal }: WeeklyChartProps) {
  const colors = useColors();
  const maxSteps = Math.max(...data.map((d) => d.steps), goal);
  const BAR_HEIGHT = 120;

  return (
    <View style={styles.container}>
      <View style={styles.barsRow}>
        {data.map((record, i) => {
          const heightRatio = maxSteps > 0 ? record.steps / maxSteps : 0;
          const barH = Math.max(heightRatio * BAR_HEIGHT, 2);
          const metGoal = record.steps >= goal;
          const today = isToday(record.date);
          const barColor = today
            ? colors.primary
            : metGoal
            ? colors.success
            : colors.chartBarMissed;

          return (
            <View key={record.date} style={styles.barCol}>
              <View style={[styles.barTrack, { height: BAR_HEIGHT, backgroundColor: colors.muted }]}>
                {goal > 0 && (
                  <View
                    style={[
                      styles.goalLine,
                      {
                        bottom: (goal / maxSteps) * BAR_HEIGHT - 1,
                        backgroundColor: colors.mutedForeground,
                      },
                    ]}
                  />
                )}
                <View
                  style={[
                    styles.bar,
                    {
                      height: barH,
                      backgroundColor: barColor,
                      opacity: record.steps === 0 ? 0.3 : 1,
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.dayLabel,
                  {
                    color: today ? colors.primary : colors.mutedForeground,
                    fontFamily: today ? "Inter_700Bold" : "Inter_400Regular",
                  },
                ]}
              >
                {getDayLabel(record.date)}
              </Text>
              {record.steps > 0 && (
                <Text
                  style={[
                    styles.stepCount,
                    {
                      color: colors.mutedForeground,
                      fontFamily: "Inter_400Regular",
                    },
                  ]}
                >
                  {record.steps >= 1000
                    ? `${(record.steps / 1000).toFixed(1)}k`
                    : record.steps}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  barTrack: {
    width: "100%",
    borderRadius: 8,
    overflow: "hidden",
    justifyContent: "flex-end",
    position: "relative",
  },
  goalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1.5,
    opacity: 0.4,
  },
  bar: {
    width: "100%",
    borderRadius: 8,
  },
  dayLabel: {
    fontSize: 12,
  },
  stepCount: {
    fontSize: 10,
  },
});
