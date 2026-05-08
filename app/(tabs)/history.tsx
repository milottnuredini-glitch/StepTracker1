import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { UpgradeBanner } from "@/components/UpgradeBanner";
import { WeeklyChart } from "@/components/WeeklyChart";
import { useSteps } from "@/context/StepsContext";
import { useColors } from "@/hooks/useColors";
import { useInstallDate } from "@/hooks/useInstallDate";
import { useSubscription } from "@/lib/revenuecat";

function formatDayLabel(dateStr: string): string {
  const today = new Date().toISOString().slice(0, 10);
  if (dateStr === today) return "Today";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { weekHistory, goal, strideLength } = useSteps();
  const { isSubscribed } = useSubscription();
  const { daysSinceInstall } = useInstallDate();
  const showAd = !isSubscribed && daysSinceInstall >= 7;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const daysWithSteps = weekHistory.filter((d) => d.steps > 0);
  const totalWeekSteps = daysWithSteps.reduce((sum, d) => sum + d.steps, 0);
  const avgSteps = daysWithSteps.length > 0 ? Math.round(totalWeekSteps / daysWithSteps.length) : 0;
  const bestDay = weekHistory.reduce((best, d) => (d.steps > best.steps ? d : best), weekHistory[0]);
  const goalDays = weekHistory.filter((d) => d.steps >= goal).length;
  const totalDistance = ((totalWeekSteps * strideLength) / 1000).toFixed(1);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
        This Week
      </Text>

      <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <WeeklyChart data={weekHistory} goal={goal} />
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Today
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Goal met
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendLine, { backgroundColor: colors.mutedForeground }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Goal line
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="trending-up" size={18} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {avgSteps.toLocaleString()}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Daily avg
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="award" size={18} color={colors.warning} />
          <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {bestDay?.steps.toLocaleString() ?? "0"}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Personal best
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="check-circle" size={18} color={colors.success} />
          <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {goalDays}/7
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Goals met
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="map-pin" size={18} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {totalDistance}km
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Total distance
          </Text>
        </View>
      </View>

      {showAd && <UpgradeBanner adIndex={(new Date().getDay() + 1) % 5} />}

      <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
        Daily Breakdown
      </Text>

      <View style={[styles.dayList, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {[...weekHistory].reverse().map((record, idx, arr) => {
          const metGoal = record.steps >= goal;
          const distance = ((record.steps * strideLength) / 1000).toFixed(2);
          const isLast = idx === arr.length - 1;
          return (
            <View key={record.date}>
              <View style={styles.dayRow}>
                <View style={styles.dayLeft}>
                  <Text style={[styles.dayName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                    {formatDayLabel(record.date)}
                  </Text>
                  <Text style={[styles.dayDistance, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    {record.steps > 0 ? `${distance}km` : "No activity"}
                  </Text>
                </View>
                <View style={styles.dayRight}>
                  <Text style={[styles.daySteps, { color: record.steps > 0 ? colors.foreground : colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                    {record.steps.toLocaleString()}
                  </Text>
                  {metGoal && <Feather name="check" size={14} color={colors.success} />}
                </View>
              </View>
              {!isLast && (
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 20 },
  title: { fontSize: 28 },
  chartCard: {
    borderRadius: 20,
    padding: 20,
    gap: 16,
    borderWidth: 1,
  },
  legendRow: { flexDirection: "row", gap: 16, justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLine: { width: 16, height: 2, opacity: 0.5 },
  legendText: { fontSize: 11 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statBox: {
    width: "47%",
    borderRadius: 16,
    padding: 16,
    alignItems: "flex-start",
    gap: 6,
    borderWidth: 1,
  },
  statValue: { fontSize: 22 },
  statLabel: { fontSize: 12 },
  sectionTitle: { fontSize: 18 },
  dayList: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
  },
  dayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  dayLeft: { gap: 2 },
  dayName: { fontSize: 15 },
  dayDistance: { fontSize: 13 },
  dayRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  daySteps: { fontSize: 16 },
  divider: { height: 1, marginHorizontal: 16 },
});
