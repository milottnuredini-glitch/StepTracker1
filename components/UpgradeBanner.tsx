import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useColors } from "@/hooks/useColors";

interface Ad {
  icon: string;
  title: string;
  subtitle: string;
  cta: string;
  accent: string;
}

const ADS: Ad[] = [
  {
    icon: "bar-chart-2",
    title: "Unlock your full history",
    subtitle: "See months of step data, trends, and personal records.",
    cta: "View History",
    accent: "#6366F1",
  },
  {
    icon: "bell",
    title: "Never miss your goal",
    subtitle: "Daily reminders keep you on track and your streak alive.",
    cta: "Set Reminders",
    accent: "#0EA5E9",
  },
  {
    icon: "shield",
    title: "Protect your streak",
    subtitle: "Premium members keep their streak safe on rest days.",
    cta: "Protect Now",
    accent: "#F59E0B",
  },
  {
    icon: "zap",
    title: "Advanced analytics",
    subtitle: "Calorie trends, pace insights, and weekly performance scores.",
    cta: "See Analytics",
    accent: "#10B981",
  },
  {
    icon: "star",
    title: "Go ad-free forever",
    subtitle: "Remove all banners and enjoy a clean, distraction-free app.",
    cta: "Go Premium",
    accent: "#EC4899",
  },
];

const DISMISS_KEY = "upgrade_banner_dismissed_v1";

interface UpgradeBannerProps {
  adIndex?: number;
}

export function UpgradeBanner({ adIndex }: UpgradeBannerProps) {
  const colors = useColors();
  const [dismissed, setDismissed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const dayOfWeek = new Date().getDay();
  const idx = adIndex !== undefined ? adIndex % ADS.length : dayOfWeek % ADS.length;
  const ad = ADS[idx];

  useEffect(() => {
    async function checkDismissed() {
      try {
        const raw = await AsyncStorage.getItem(DISMISS_KEY);
        if (raw) {
          const map = JSON.parse(raw) as Record<number, string>;
          if (map[idx] === today) setDismissed(true);
        }
      } catch {}
      setLoaded(true);
    }
    checkDismissed();
  }, [idx, today]);

  async function handleDismiss() {
    try {
      const raw = await AsyncStorage.getItem(DISMISS_KEY);
      const map: Record<number, string> = raw ? JSON.parse(raw) : {};
      map[idx] = today;
      await AsyncStorage.setItem(DISMISS_KEY, JSON.stringify(map));
    } catch {}
    setDismissed(true);
  }

  async function handleTap() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/paywall");
  }

  if (!loaded || dismissed) return null;

  return (
    <View style={[styles.container, { backgroundColor: `${ad.accent}14`, borderColor: `${ad.accent}35` }]}>
      <View style={[styles.iconWrap, { backgroundColor: `${ad.accent}22` }]}>
        <Feather name={ad.icon as any} size={20} color={ad.accent} />
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          {ad.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {ad.subtitle}
        </Text>
        <Pressable
          onPress={handleTap}
          style={[styles.ctaBtn, { backgroundColor: ad.accent }]}
        >
          <Text style={[styles.ctaText, { fontFamily: "Inter_600SemiBold" }]}>
            {ad.cta} →
          </Text>
        </Pressable>
      </View>

      <Pressable onPress={handleDismiss} style={styles.closeBtn} hitSlop={12}>
        <Feather name="x" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 14,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
  },
  ctaBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 6,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 12,
  },
  closeBtn: {
    padding: 2,
    flexShrink: 0,
  },
});
