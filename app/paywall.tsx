import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { PurchasesPackage } from "react-native-purchases";

import { useSubscription } from "@/lib/revenuecat";
import { useColors } from "@/hooks/useColors";

const FEATURES = [
  { icon: "bar-chart-2", text: "Full step history & analytics" },
  { icon: "zap", text: "Advanced calorie tracking" },
  { icon: "shield", text: "No ads, ever" },
  { icon: "bell", text: "Daily step reminders" },
  { icon: "award", text: "Streak & milestone badges" },
];

interface ConfirmModalProps {
  visible: boolean;
  pkg: PurchasesPackage | null;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({ visible, pkg, onConfirm, onCancel }: ConfirmModalProps) {
  const colors = useColors();
  if (!pkg) return null;
  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.modalTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Confirm Purchase
          </Text>
          <Text style={[styles.modalBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            You're about to purchase{" "}
            <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold" }}>
              {pkg.product.title}
            </Text>{" "}
            for{" "}
            <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
              {pkg.product.priceString}
            </Text>
            .
          </Text>
          <Text style={[styles.modalNote, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            This is a test purchase — no real charge will occur.
          </Text>
          <View style={styles.modalActions}>
            <Pressable
              onPress={onCancel}
              style={[styles.modalBtn, { backgroundColor: colors.muted }]}
            >
              <Text style={[styles.modalBtnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              style={[styles.modalBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.modalBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                Purchase
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function PaywallScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { offerings, isLoading, purchase, restore, isPurchasing, isRestoring, isNativeAvailable } = useSubscription();
  const [selectedPkg, setSelectedPkg] = useState<PurchasesPackage | null>(null);
  const [confirmPkg, setConfirmPkg] = useState<PurchasesPackage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewSelected, setPreviewSelected] = useState<"annual" | "monthly" | null>("annual");

  const topPad = Platform.OS === "web" ? 20 : insets.top;
  const bottomPad = Platform.OS === "web" ? 20 : insets.bottom;

  const packages = offerings?.current?.availablePackages ?? [];
  const monthlyPkg = packages.find(
    (p) => p.packageType === "MONTHLY" || p.identifier === "$rc_monthly"
  );
  const annualPkg = packages.find(
    (p) => p.packageType === "ANNUAL" || p.identifier === "$rc_annual"
  );

  async function handleSelect(pkg: PurchasesPackage) {
    await Haptics.selectionAsync();
    setSelectedPkg(pkg);
  }

  function handlePurchaseTap(pkg: PurchasesPackage) {
    setConfirmPkg(pkg);
  }

  async function handleConfirmPurchase() {
    if (!confirmPkg) return;
    setConfirmPkg(null);
    setError(null);
    try {
      await purchase(confirmPkg);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (e: any) {
      if (e?.userCancelled) return;
      setError(e?.message ?? "Purchase failed. Please try again.");
    }
  }

  async function handleRestore() {
    setError(null);
    try {
      await restore();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (e: any) {
      setError(e?.message ?? "Restore failed. Please try again.");
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ConfirmModal
        visible={!!confirmPkg}
        pkg={confirmPkg}
        onConfirm={handleConfirmPurchase}
        onCancel={() => setConfirmPkg(null)}
      />

      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.closeBtn, { backgroundColor: colors.muted }]}
        >
          <Feather name="x" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <View style={[styles.iconCircle, { backgroundColor: colors.secondary }]}>
            <Feather name="activity" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.heroTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            StepTracker Premium
          </Text>
          <Text style={[styles.heroSubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Unlock the full experience. Start free for 7 days.
          </Text>
        </View>

        {!isNativeAvailable && (
          <View style={[styles.expoGoBanner, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Feather name="info" size={16} color={colors.mutedForeground} />
            <Text style={[styles.expoGoText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Purchases require a custom dev build. This is a preview — all features are visible.
            </Text>
          </View>
        )}

        <View style={styles.featureList}>
          {FEATURES.map((f) => (
            <View key={f.text} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={f.icon as any} size={16} color={colors.primary} />
              </View>
              <Text style={[styles.featureText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                {f.text}
              </Text>
            </View>
          ))}
        </View>

        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 32 }} />
        ) : (
          <View style={styles.plansSection}>
            <View style={[styles.trialBanner, { backgroundColor: colors.secondary }]}>
              <Feather name="gift" size={16} color={colors.primary} />
              <Text style={[styles.trialText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
                7-day free trial included on new subscriptions
              </Text>
            </View>

            {/* Annual plan — real package when available, preview card otherwise */}
            <Pressable
              onPress={() => annualPkg ? handleSelect(annualPkg) : setPreviewSelected("annual")}
              style={[
                styles.planCard,
                {
                  backgroundColor: colors.card,
                  borderColor:
                    (annualPkg && selectedPkg?.identifier === annualPkg.identifier) || previewSelected === "annual"
                      ? colors.primary
                      : colors.border,
                  borderWidth:
                    (annualPkg && selectedPkg?.identifier === annualPkg.identifier) || previewSelected === "annual"
                      ? 2
                      : 1,
                },
              ]}
            >
              <View style={[styles.bestValueBadge, { backgroundColor: colors.primary }]}>
                <Text style={[styles.bestValueText, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
                  BEST VALUE
                </Text>
              </View>
              <View style={styles.planCardInner}>
                <View>
                  <Text style={[styles.planName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                    Annual
                  </Text>
                  <Text style={[styles.planNote, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    {annualPkg ? `${annualPkg.product.priceString} / year` : "$29.99 / year"}
                  </Text>
                </View>
                <View style={styles.planRight}>
                  <Text style={[styles.planPrice, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    {annualPkg ? annualPkg.product.priceString : "$29.99"}
                  </Text>
                  <Text style={[styles.planPerMonth, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    per year
                  </Text>
                </View>
              </View>
              <View style={[styles.savingsBadge, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.savingsText, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
                  Save ~16% vs monthly
                </Text>
              </View>
            </Pressable>

            {/* Monthly plan — real package when available, preview card otherwise */}
            <Pressable
              onPress={() => monthlyPkg ? handleSelect(monthlyPkg) : setPreviewSelected("monthly")}
              style={[
                styles.planCard,
                {
                  backgroundColor: colors.card,
                  borderColor:
                    (monthlyPkg && selectedPkg?.identifier === monthlyPkg.identifier) || previewSelected === "monthly"
                      ? colors.primary
                      : colors.border,
                  borderWidth:
                    (monthlyPkg && selectedPkg?.identifier === monthlyPkg.identifier) || previewSelected === "monthly"
                      ? 2
                      : 1,
                },
              ]}
            >
              <View style={styles.planCardInner}>
                <View>
                  <Text style={[styles.planName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                    Monthly
                  </Text>
                  <Text style={[styles.planNote, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Billed monthly, cancel anytime
                  </Text>
                </View>
                <View style={styles.planRight}>
                  <Text style={[styles.planPrice, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    {monthlyPkg ? monthlyPkg.product.priceString : "$2.99"}
                  </Text>
                  <Text style={[styles.planPerMonth, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    per month
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>
        )}

        {error && (
          <Text style={[styles.errorMsg, { color: colors.destructive, fontFamily: "Inter_400Regular" }]}>
            {error}
          </Text>
        )}

        <Pressable
          onPress={() => {
            if (!isNativeAvailable) {
              setError("Purchases require a custom dev build. Expo Go is preview-only.");
              return;
            }
            if (selectedPkg) handlePurchaseTap(selectedPkg);
          }}
          disabled={(!selectedPkg && !previewSelected) || isPurchasing || isLoading}
          style={({ pressed }) => [
            styles.ctaButton,
            {
              backgroundColor:
                (!selectedPkg && !previewSelected) || isPurchasing || isLoading
                  ? colors.muted
                  : pressed
                  ? colors.accent
                  : colors.primary,
            },
          ]}
        >
          {isPurchasing ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text
              style={[
                styles.ctaText,
                {
                  color: !selectedPkg && !previewSelected ? colors.mutedForeground : colors.primaryForeground,
                  fontFamily: "Inter_700Bold",
                },
              ]}
            >
              {isNativeAvailable
                ? selectedPkg ? "Start Free Trial" : "Select a Plan"
                : previewSelected ? "Start Free Trial (Preview)" : "Select a Plan"}
            </Text>
          )}
        </Pressable>

        <Pressable onPress={handleRestore} disabled={isRestoring} style={styles.restoreBtn}>
          {isRestoring ? (
            <ActivityIndicator color={colors.mutedForeground} size="small" />
          ) : (
            <Text style={[styles.restoreText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Restore Purchases
            </Text>
          )}
        </Pressable>

        <Text style={[styles.legalText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Subscriptions auto-renew unless cancelled at least 24 hours before the period ends.
          Manage subscriptions in your App Store account settings.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    alignItems: "flex-end",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { paddingHorizontal: 20, gap: 20 },
  heroSection: { alignItems: "center", gap: 12, paddingVertical: 8 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: { fontSize: 28, textAlign: "center" },
  heroSubtitle: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  featureList: { gap: 10 },
  expoGoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  expoGoText: { fontSize: 13, flex: 1 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { fontSize: 15, flex: 1 },
  plansSection: { gap: 12 },
  trialBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  trialText: { fontSize: 14, flex: 1 },
  planCard: {
    borderRadius: 16,
    overflow: "hidden",
  },
  planCardInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  bestValueBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginLeft: 16,
    marginTop: 12,
    borderRadius: 20,
  },
  bestValueText: { fontSize: 11, letterSpacing: 0.5 },
  savingsBadge: {
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  savingsText: { fontSize: 12 },
  planName: { fontSize: 16, marginBottom: 2 },
  planNote: { fontSize: 12 },
  planRight: { alignItems: "flex-end" },
  planPrice: { fontSize: 22 },
  planPerMonth: { fontSize: 12 },
  errorBox: { padding: 16, borderRadius: 12, alignItems: "center" },
  errorText: { fontSize: 14, textAlign: "center" },
  errorMsg: { fontSize: 13, textAlign: "center" },
  ctaButton: {
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { fontSize: 17 },
  restoreBtn: { alignItems: "center", paddingVertical: 4 },
  restoreText: { fontSize: 14 },
  legalText: { fontSize: 11, textAlign: "center", lineHeight: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    borderRadius: 20,
    padding: 24,
    gap: 12,
    borderWidth: 1,
  },
  modalTitle: { fontSize: 20 },
  modalBody: { fontSize: 15, lineHeight: 22 },
  modalNote: { fontSize: 13, fontStyle: "italic" },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  modalBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBtnText: { fontSize: 15 },
});
