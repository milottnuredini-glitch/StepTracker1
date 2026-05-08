import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CircularProgress } from "@/components/CircularProgress";
import { MilestoneBanner } from "@/components/MilestoneBanner";
import { StatCard } from "@/components/StatCard";
import { StreakBadge } from "@/components/StreakBadge";
import { UpgradeBanner } from "@/components/UpgradeBanner";
import { useSteps } from "@/context/StepsContext";
import { useColors } from "@/hooks/useColors";
import { useInstallDate } from "@/hooks/useInstallDate";
import { useSubscription } from "@/lib/revenuecat";

function greetingText(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function TodayScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    todaySteps,
    goal,
    distance,
    calories,
    progress,
    isPedometerAvailable,
    isTracking,
    addDemoSteps,
    currentStreak,
    longestStreak,
    newMilestone,
    dismissMilestone,
  } = useSteps();
  const { isSubscribed } = useSubscription();
  const { daysSinceInstall } = useInstallDate();
  const showAd = !isSubscribed && daysSinceInstall >= 7;

  const goalReached = todaySteps >= goal;
  const remaining = Math.max(goal - todaySteps, 0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  async function handleDemoTap() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addDemoSteps();
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {greetingText()}
          </Text>
          <Text style={[styles.dateText, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            {formatDate()}
          </Text>
        </View>
        <View
          style={[
            styles.trackingBadge,
            { backgroundColor: isTracking ? colors.secondary : colors.muted },
          ]}
        >
          <View
            style={[
              styles.trackingDot,
              { backgroundColor: isTracking ? colors.primary : colors.mutedForeground },
            ]}
          />
          <Text
            style={[
              styles.trackingText,
              {
                color: isTracking ? colors.primary : colors.mutedForeground,
                fontFamily: "Inter_500Medium",
              },
            ]}
          >
            {isTracking ? "Tracking" : "Demo"}
          </Text>
        </View>
      </View>

      {newMilestone !== null && (
        <MilestoneBanner milestone={newMilestone} onDismiss={dismissMilestone} />
      )}

      <View style={styles.ringContainer}>
        <CircularProgress
          progress={progress}
          size={260}
          strokeWidth={18}
          color={colors.primary}
          trackColor={colors.muted}
        >
          <View style={styles.ringInner}>
            <Text
              style={[
                styles.stepCount,
                { color: colors.foreground, fontFamily: "Inter_700Bold" },
              ]}
            >
              {todaySteps.toLocaleString()}
            </Text>
            <Text
              style={[
                styles.stepsLabel,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              steps
            </Text>
            <View style={[styles.goalBadge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.goalText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
                {Math.round(progress * 100)}%
              </Text>
            </View>
          </View>
        </CircularProgress>
      </View>

      {goalReached ? (
        <View style={[styles.goalReachedBanner, { backgroundColor: colors.secondary }]}>
          <Feather name="award" size={20} color={colors.primary} />
          <Text style={[styles.goalReachedText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
            Daily goal reached! Amazing work.
          </Text>
        </View>
      ) : (
        <Text style={[styles.remainingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {remaining.toLocaleString()} steps to reach your goal
        </Text>
      )}

      <StreakBadge streak={currentStreak} longestStreak={longestStreak} />

      <View style={styles.statsRow}>
        <StatCard
          icon={<Feather name="map-pin" size={20} color={colors.primary} />}
          value={distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(2)}km`}
          label="Distance"
        />
        <StatCard
          icon={<Feather name="zap" size={20} color={colors.warning} />}
          value={calories.toLocaleString()}
          label="Calories"
        />
        <StatCard
          icon={<Feather name="target" size={20} color={colors.mutedForeground} />}
          value={goal >= 1000 ? `${(goal / 1000).toFixed(0)}k` : String(goal)}
          label="Daily Goal"
        />
      </View>

      {showAd && <UpgradeBanner adIndex={new Date().getDay() % 5} />}

      {!isPedometerAvailable && (
        <Pressable
          onPress={handleDemoTap}
          style={({ pressed }) => [
            styles.demoButton,
            {
              backgroundColor: pressed ? colors.secondary : colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="play-circle" size={20} color={colors.primary} />
          <Text
            style={[
              styles.demoButtonText,
              { color: colors.foreground, fontFamily: "Inter_500Medium" },
            ]}
          >
            Simulate Walk
          </Text>
          <Text style={[styles.demoNote, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Tap to add steps and test streak tracking
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: { fontSize: 14, marginBottom: 2 },
  dateText: { fontSize: 17 },
  trackingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  trackingDot: { width: 7, height: 7, borderRadius: 4 },
  trackingText: { fontSize: 13 },
  ringContainer: { alignItems: "center", marginVertical: 8 },
  ringInner: { alignItems: "center", gap: 4 },
  stepCount: { fontSize: 48, lineHeight: 52 },
  stepsLabel: { fontSize: 15 },
  goalBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  goalText: { fontSize: 13 },
  goalReachedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
  },
  goalReachedText: { fontSize: 15, flex: 1 },
  remainingText: { fontSize: 14, textAlign: "center" },
  statsRow: { flexDirection: "row", gap: 10 },
  demoButton: {
    alignItems: "center",
    gap: 6,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  demoButtonText: { fontSize: 15 },
  demoNote: { fontSize: 12 },
});
