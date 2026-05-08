import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  subValue?: string;
}

export function StatCard({ icon, value, label, subValue }: StatCardProps) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
        {icon}
      </View>
      <Text style={[styles.value, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
        {value}
      </Text>
      {subValue && (
        <Text style={[styles.subValue, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
          {subValue}
        </Text>
      )}
      <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  value: {
    fontSize: 22,
    lineHeight: 26,
  },
  subValue: {
    fontSize: 12,
    lineHeight: 16,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
  },
});
