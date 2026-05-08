import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

interface MilestoneBannerProps {
  milestone: number;
  onDismiss: () => void;
}

const MILESTONE_MESSAGES: Record<number, { title: string; subtitle: string; emoji: string }> = {
  3:   { emoji: "🌱", title: "3-Day Streak!", subtitle: "You're building a habit. Keep it up!" },
  7:   { emoji: "🔥", title: "One Week Strong!", subtitle: "A full week of hitting your goal!" },
  14:  { emoji: "⚡", title: "Two Weeks!", subtitle: "You're unstoppable. Don't stop now!" },
  30:  { emoji: "🏆", title: "30-Day Streak!", subtitle: "A whole month! You're a walking machine." },
  50:  { emoji: "💎", title: "50-Day Elite!", subtitle: "You're in elite company. Incredible!" },
  100: { emoji: "👑", title: "100 Days!", subtitle: "Legendary. You are the definition of consistent." },
};

export function MilestoneBanner({ milestone, onDismiss }: MilestoneBannerProps) {
  const colors = useColors();
  const slideAnim = useRef(new Animated.Value(-120)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const info = MILESTONE_MESSAGES[milestone] ?? {
    emoji: "🔥",
    title: `${milestone}-Day Streak!`,
    subtitle: "Amazing consistency!",
  };

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => handleDismiss(), 5000);
    return () => clearTimeout(timer);
  }, []);

  function handleDismiss() {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -120,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: "#FF6B00",
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <Pressable onPress={handleDismiss} style={styles.inner}>
        <Text style={styles.emoji}>{info.emoji}</Text>
        <View style={styles.textBlock}>
          <Text style={[styles.title, { fontFamily: "Inter_700Bold" }]}>{info.title}</Text>
          <Text style={[styles.subtitle, { fontFamily: "Inter_400Regular" }]}>{info.subtitle}</Text>
        </View>
        <Text style={styles.close}>✕</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#FF6B00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  emoji: {
    fontSize: 28,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },
  close: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    paddingLeft: 4,
  },
});
