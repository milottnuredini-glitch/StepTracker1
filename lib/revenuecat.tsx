import React, { createContext, useContext } from "react";
import { Platform } from "react-native";
import { useMutation, useQuery } from "@tanstack/react-query";
import Constants from "expo-constants";

// ---------------------------------------------------------------------------
// Safe native module loader — Expo Go doesn't include react-native-purchases
// so we fall back to a no-op mock when the native module is unavailable.
// ---------------------------------------------------------------------------

type PurchasesModule = typeof import("react-native-purchases").default;

let Purchases: PurchasesModule | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Purchases = require("react-native-purchases").default as PurchasesModule;
  // Probe the native bridge — accessing LOG_LEVEL triggers the invariant if the
  // native module hasn't been linked (Expo Go).
  void (Purchases as any).LOG_LEVEL;
} catch {
  Purchases = null;
}

const isNativeAvailable = Purchases !== null && Platform.OS !== "web";

// ---------------------------------------------------------------------------
// Mock helpers used when the native module is unavailable
// ---------------------------------------------------------------------------

function mockCustomerInfo() {
  return {
    entitlements: { active: {} },
    activeSubscriptions: [],
    allPurchasedProductIdentifiers: [],
  };
}

function mockOfferings() {
  return { current: null, all: {} };
}

// ---------------------------------------------------------------------------
// Keys & constants
// ---------------------------------------------------------------------------

const REVENUECAT_TEST_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_TEST_API_KEY;
const REVENUECAT_IOS_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY;
const REVENUECAT_ANDROID_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;

export const REVENUECAT_ENTITLEMENT_IDENTIFIER = "premium";

function getRevenueCatApiKey() {
  if (__DEV__ || Platform.OS === "web" || Constants.executionEnvironment === "storeClient") {
    return REVENUECAT_TEST_API_KEY ?? "";
  }
  if (Platform.OS === "ios" && REVENUECAT_IOS_API_KEY) return REVENUECAT_IOS_API_KEY;
  if (Platform.OS === "android" && REVENUECAT_ANDROID_API_KEY) return REVENUECAT_ANDROID_API_KEY;
  return REVENUECAT_TEST_API_KEY ?? "";
}

// ---------------------------------------------------------------------------
// Initialization
// ---------------------------------------------------------------------------

export function initializeRevenueCat() {
  if (!isNativeAvailable || !Purchases) return;
  const apiKey = getRevenueCatApiKey();
  if (!apiKey) return;
  (Purchases as any).setLogLevel?.((Purchases as any).LOG_LEVEL?.DEBUG);
  Purchases.configure({ apiKey });
}

// ---------------------------------------------------------------------------
// Subscription context
// ---------------------------------------------------------------------------

function useSubscriptionContext() {
  const customerInfoQuery = useQuery({
    queryKey: ["revenuecat", "customer-info"],
    queryFn: async () => {
      if (!isNativeAvailable || !Purchases) return mockCustomerInfo();
      return Purchases.getCustomerInfo();
    },
    staleTime: 60 * 1000,
  });

  const offeringsQuery = useQuery({
    queryKey: ["revenuecat", "offerings"],
    queryFn: async () => {
      if (!isNativeAvailable || !Purchases) return mockOfferings();
      return Purchases.getOfferings();
    },
    staleTime: 300 * 1000,
  });

  const purchaseMutation = useMutation({
    mutationFn: async (packageToPurchase: any) => {
      if (!isNativeAvailable || !Purchases) {
        throw new Error("Purchases not available in Expo Go. Build a custom dev client to test purchases.");
      }
      const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
      return customerInfo;
    },
    onSuccess: () => customerInfoQuery.refetch(),
  });

  const restoreMutation = useMutation({
    mutationFn: async () => {
      if (!isNativeAvailable || !Purchases) {
        throw new Error("Purchases not available in Expo Go.");
      }
      return Purchases.restorePurchases();
    },
    onSuccess: () => customerInfoQuery.refetch(),
  });

  const isSubscribed =
    customerInfoQuery.data?.entitlements?.active?.[REVENUECAT_ENTITLEMENT_IDENTIFIER] !== undefined;

  return {
    customerInfo: customerInfoQuery.data,
    offerings: offeringsQuery.data,
    isSubscribed,
    isLoading: customerInfoQuery.isLoading || offeringsQuery.isLoading,
    purchase: purchaseMutation.mutateAsync,
    restore: restoreMutation.mutateAsync,
    isPurchasing: purchaseMutation.isPending,
    isRestoring: restoreMutation.isPending,
    purchaseError: purchaseMutation.error,
    isNativeAvailable,
  };
}

type SubscriptionContextValue = ReturnType<typeof useSubscriptionContext>;
const Context = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const value = useSubscriptionContext();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSubscription() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useSubscription must be used within a SubscriptionProvider");
  return ctx;
}
