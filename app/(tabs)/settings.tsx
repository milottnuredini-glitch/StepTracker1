import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSteps } from "@/context/StepsContext";
import { useColors } from "@/hooks/useColors";
import { useSubscription } from "@/lib/revenuecat";

interface InputRowProps {
  label: string;
  description: string;
  value: string;
  onChangeText: (v: string) => void;
  onSubmit: () => void;
  suffix: string;
  icon: React.ReactNode;
}

function InputRow({ label, description, value, onChangeText, onSubmit, suffix, icon }: InputRowProps) {
  const colors = useColors();
  return (
    <View style={[styles.inputRow, { borderBottomColor: colors.border }]}>
      <View style={[styles.inputIcon, { backgroundColor: colors.secondary }]}>{icon}</View>
      <View style={styles.inputMeta}>
        <Text style={[styles.inputLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
          {label}
        </Text>
        <Text style={[styles.inputDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {description}
        </Text>
      </View>
      <View style={[styles.inputWrap, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <TextInput
          style={[styles.input, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          onBlur={onSubmit}
          keyboardType="numeric"
          returnKeyType="done"
          selectTextOnFocus
        />
        <Text style={[styles.suffix, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {suffix}
        </Text>
      </View>
    </View>
  );
}

const QUICK_GOALS = [5000, 7500, 10000, 12500, 15000];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { goal, strideLength, weight, setGoal, setStrideLength, setWeight, resetToday } = useSteps();
  const { isSubscribed } = useSubscription();

  const [goalInput, setGoalInput] = useState(String(goal));
  const [strideInput, setStrideInput] = useState(String(Math.round(strideLength * 100)));
  const [weightInput, setWeightInput] = useState(String(weight));

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  function applyGoal() {
    const v = parseInt(goalInput, 10);
    if (!isNaN(v) && v > 0) {
      setGoal(v);
      setGoalInput(String(v));
    } else {
      setGoalInput(String(goal));
    }
  }

  function applyStride() {
    const v = parseInt(strideInput, 10);
    if (!isNaN(v) && v > 0) {
      setStrideLength(v / 100);
      setStrideInput(String(v));
    } else {
      setStrideInput(String(Math.round(strideLength * 100)));
    }
  }

  function applyWeight() {
    const v = parseInt(weightInput, 10);
    if (!isNaN(v) && v > 0) {
      setWeight(v);
      setWeightInput(String(v));
    } else {
      setWeightInput(String(weight));
    }
  }

  async function handleQuickGoal(g: number) {
    await Haptics.selectionAsync();
    setGoal(g);
    setGoalInput(String(g));
  }

  function handleReset() {
    Alert.alert(
      "Reset Today",
      "Are you sure you want to reset today's step count to zero?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            resetToday();
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
        Settings
      </Text>

      {!isSubscribed && (
        <Pressable
          onPress={() => router.push("/paywall")}
          style={({ pressed }) => [
            styles.premiumBanner,
            { backgroundColor: pressed ? colors.accent : colors.primary },
          ]}
        >
          <View style={styles.premiumBannerLeft}>
            <Feather name="star" size={20} color={colors.primaryForeground} />
            <View>
              <Text style={[styles.premiumBannerTitle, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
                Upgrade to Premium
              </Text>
              <Text style={[styles.premiumBannerSub, { color: colors.primaryForeground, fontFamily: "Inter_400Regular" }]}>
                7-day free trial · No ads · Full analytics
              </Text>
            </View>
          </View>
          <Feather name="chevron-right" size={18} color={colors.primaryForeground} />
        </Pressable>
      )}

      {isSubscribed && (
        <View style={[styles.subscribedBadge, { backgroundColor: colors.secondary }]}>
          <Feather name="check-circle" size={18} color={colors.primary} />
          <Text style={[styles.subscribedText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
            Premium Active
          </Text>
        </View>
      )}

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Daily Goal
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickGoalsRow}
        >
          {QUICK_GOALS.map((g) => (
            <Pressable
              key={g}
              onPress={() => handleQuickGoal(g)}
              style={({ pressed }) => [
                styles.quickGoalBtn,
                {
                  backgroundColor: goal === g ? colors.primary : colors.secondary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.quickGoalText,
                  {
                    color: goal === g ? colors.primaryForeground : colors.foreground,
                    fontFamily: "Inter_600SemiBold",
                  },
                ]}
              >
                {g >= 1000 ? `${g / 1000}k` : g}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <InputRow
          label="Custom goal"
          description="Set a specific step target"
          value={goalInput}
          onChangeText={setGoalInput}
          onSubmit={applyGoal}
          suffix="steps"
          icon={<Feather name="target" size={18} color={colors.primary} />}
        />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Personal Metrics
        </Text>
        <InputRow
          label="Stride length"
          description="Average distance per step"
          value={strideInput}
          onChangeText={setStrideInput}
          onSubmit={applyStride}
          suffix="cm"
          icon={<Feather name="map-pin" size={18} color={colors.primary} />}
        />
        <InputRow
          label="Weight"
          description="Used to estimate calories burned"
          value={weightInput}
          onChangeText={setWeightInput}
          onSubmit={applyWeight}
          suffix="kg"
          icon={<Feather name="activity" size={18} color={colors.primary} />}
        />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Data
        </Text>
        <Pressable
          onPress={handleReset}
          style={({ pressed }) => [
            styles.dangerButton,
            {
              backgroundColor: pressed ? "#fef2f2" : colors.muted,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="refresh-cw" size={18} color={colors.destructive} />
          <View>
            <Text style={[styles.dangerLabel, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>
              Reset today
            </Text>
            <Text style={[styles.dangerDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Clear today's step count
            </Text>
          </View>
        </Pressable>
      </View>

      <View style={[styles.infoCard, { backgroundColor: colors.secondary }]}>
        <Feather name="info" size={16} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
          Steps are automatically tracked using your iPhone's built-in motion sensors. No account or extra permissions required — data stays on your device.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  title: { fontSize: 28 },
  premiumBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 18,
  },
  premiumBannerLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  premiumBannerTitle: { fontSize: 15 },
  premiumBannerSub: { fontSize: 12, opacity: 0.85 },
  subscribedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
  },
  subscribedText: { fontSize: 15 },
  section: {
    borderRadius: 20,
    padding: 20,
    gap: 16,
    borderWidth: 1,
  },
  sectionTitle: { fontSize: 15 },
  quickGoalsRow: { flexDirection: "row", gap: 8, paddingBottom: 4 },
  quickGoalBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  quickGoalText: { fontSize: 14 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  inputIcon: {
    width: 36,
    height: 36,
    flexShrink: 0,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  inputMeta: { flex: 1, flexShrink: 1, minWidth: 0, overflow: "hidden" },
  inputLabel: { fontSize: 14 },
  inputDesc: { fontSize: 12 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    flexShrink: 0,
    gap: 4,
  },
  input: { fontSize: 16, width: 60, textAlign: "right" },
  suffix: { fontSize: 13 },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  dangerLabel: { fontSize: 14 },
  dangerDesc: { fontSize: 12 },
  infoCard: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    alignItems: "flex-start",
  },
  infoText: { fontSize: 13, flex: 1, lineHeight: 19 },
});
