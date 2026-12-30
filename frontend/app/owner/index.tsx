import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter, useFocusEffect } from "expo-router";
import { api, Business } from "@/src/api";
import { colors, fonts, radius, spacing, type as tType } from "@/src/theme";
import type { IconName } from "@/src/icons";

// The endpoint also returns booking and revenue figures. Explore91 doesn't
// take bookings, so the portal leaves them out.
type Dashboard = {
  business_count: number;
  avg_rating: number;
  businesses: Business[];
};

export default function OwnerOverview() {
  const router = useRouter();
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const d = await api<Dashboard>("/owner/dashboard", { auth: true });
      setData(d);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const reviewCount = (data?.businesses ?? []).reduce((n, b) => n + (b.review_count || 0), 0);

  if (loading) {
    return (
      <View style={{ paddingTop: 60, alignItems: "center" }}>
        <ActivityIndicator color={colors.brandPrimary} />
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.xl }}>
      {/* Greeting */}
      <View>
        <Text style={styles.eyebrow}>DASHBOARD</Text>
        <Text style={styles.h1}>Good to see you.</Text>
        <Text style={styles.h1Sub}>
          Here{"’"}s what{"’"}s happening across your Explore91 businesses today.
        </Text>
      </View>

      {/* KPI grid */}
      <View style={[styles.kpiGrid, { gridTemplateColumns: "repeat(3, 1fr)" } as any]}>
        <KPI icon="storefront-outline" label="Businesses" value={data?.business_count ?? 0} />
        <KPI icon="star" label="Avg rating" value={data?.avg_rating ? data.avg_rating.toFixed(1) : "—"} tint={colors.brandTertiary} />
        <KPI icon="chatbubble-outline" label="Reviews" value={reviewCount} />
      </View>

      {/* Quick actions */}
      <View style={styles.quickRow}>
        <QuickAction
          testID="qa-new-biz"
          icon="add-circle-outline"
          title="List a new business"
          hint="Get discovered by more customers"
          onPress={() => router.push("/owner/new-business")}
        />
        <QuickAction
          testID="qa-listings"
          icon="storefront-outline"
          title="Manage listings"
          hint="Approval status and ratings"
          onPress={() => router.push("/owner/businesses")}
        />
      </View>

      {/* My businesses */}
      <View>
        <View style={styles.sectionHead}>
          <Text style={styles.section}>My businesses</Text>
          <Pressable onPress={() => router.push("/owner/businesses")}>
            <Text style={styles.sectionLink}>See all →</Text>
          </Pressable>
        </View>
        {data?.businesses?.length ? (
          <View style={{ gap: spacing.md, marginTop: spacing.md }}>
            {data.businesses.slice(0, 5).map((b) => (
              <Pressable
                key={b.business_id}
                testID={`my-biz-${b.business_id}`}
                onPress={() => router.push(`/business/${b.business_id}`)}
                style={styles.bizRow}
              >
                <Image source={{ uri: b.cover_image }} style={styles.bizImg} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bizName} numberOfLines={1}>{b.name}</Text>
                  <Text style={styles.bizMeta}>{b.category} · {b.city}</Text>
                  <View style={styles.pillRow}>
                    <View
                      style={[
                        styles.pill,
                        (b as any).is_approved ? styles.pillOk : styles.pillPending,
                      ]}
                    >
                      <Text style={styles.pillText}>
                        {(b as any).is_approved ? "Approved" : "Pending review"}
                      </Text>
                    </View>
                    {b.is_featured ? (
                      <View style={[styles.pill, { backgroundColor: colors.brandTertiary }]}>
                        <Text style={[styles.pillText, { color: "#FFF" }]}>Featured</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.onSurfaceTertiary} />
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons name="storefront-outline" size={40} color={colors.borderStrong} />
            <Text style={styles.emptyTitle}>No businesses yet</Text>
            <Text style={styles.emptySub}>
              Add your first listing so travellers can find you on Explore91.
            </Text>
            <Pressable
              testID="owner-first-biz"
              onPress={() => router.push("/owner/new-business")}
              style={styles.emptyCta}
            >
              <Text style={styles.emptyCtaText}>Add your first business</Text>
            </Pressable>
          </View>
        )}
      </View>

    </View>
  );
}

function KPI({
  icon,
  label,
  value,
  tint,
}: {
  icon: IconName;
  label: string;
  value: string | number;
  tint?: string;
}) {
  return (
    <View style={styles.kpi}>
      <View style={[styles.kpiIcon, tint ? { backgroundColor: `${tint}22` } : null]}>
        <Ionicons name={icon} size={16} color={tint ?? colors.onSurface} />
      </View>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={styles.kpiValue}>{value}</Text>
    </View>
  );
}

function QuickAction({
  icon,
  title,
  hint,
  onPress,
  testID,
}: {
  icon: IconName;
  title: string;
  hint: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable testID={testID} onPress={onPress} style={styles.qa}>
      <View style={styles.qaIcon}>
        <Ionicons name={icon} size={20} color={colors.brandPrimary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.qaTitle}>{title}</Text>
        <Text style={styles.qaHint}>{hint}</Text>
      </View>
      <Ionicons name="arrow-forward" size={18} color={colors.onSurfaceTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    color: colors.onSurfaceTertiary,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  h1: { fontSize: 32, fontFamily: fonts.display, color: colors.onSurface, letterSpacing: -0.8, marginTop: 4 },
  h1Sub: { fontSize: tType.base, color: colors.onSurfaceTertiary, marginTop: 4 },

  kpiGrid: {
    display: "grid",
    gap: 12,
  } as any,
  kpi: {
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  kpiIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiLabel: {
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    color: colors.onSurfaceTertiary,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: spacing.md,
  },
  kpiValue: { fontSize: 26, fontFamily: fonts.display, color: colors.onSurface, marginTop: 4, letterSpacing: -0.6 },

  quickRow: {
    flexDirection: "row",
    gap: spacing.md,
    flexWrap: "wrap" as any,
  },
  qa: {
    flex: 1,
    minWidth: 240,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  qaIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  qaTitle: { fontSize: tType.base, fontFamily: fonts.display, color: colors.onSurface },
  qaHint: { fontSize: tType.sm, color: colors.onSurfaceTertiary, marginTop: 2 },

  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  section: { fontSize: tType.xl, fontFamily: fonts.display, color: colors.onSurface, letterSpacing: -0.3 },
  sectionLink: { fontSize: tType.sm, color: colors.brandPrimary, fontFamily: fonts.bodyBold },

  bizRow: {
    flexDirection: "row",
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    gap: spacing.md,
    alignItems: "center",
  },
  bizImg: { width: 64, height: 64, borderRadius: radius.md, backgroundColor: colors.surfaceTertiary },
  bizName: { fontSize: tType.lg, fontFamily: fonts.bodyBold, color: colors.onSurface },
  bizMeta: { fontSize: tType.sm, color: colors.onSurfaceTertiary, marginTop: 2 },
  pillRow: { flexDirection: "row", gap: 6, marginTop: 6 },
  pill: { paddingHorizontal: 8, height: 22, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  pillOk: { backgroundColor: colors.success },
  pillPending: { backgroundColor: colors.warning },
  pillText: { fontSize: 11, fontFamily: fonts.bodyBold, color: "#FFF", textTransform: "capitalize" },

  emptyCard: {
    padding: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  emptyTitle: { fontSize: tType.xl, fontFamily: fonts.display, color: colors.onSurface, marginTop: 6 },
  emptySub: { fontSize: tType.base, color: colors.onSurfaceTertiary, textAlign: "center" },
  emptyCta: {
    marginTop: spacing.md,
    paddingHorizontal: 20,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.brandPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCtaText: { color: "#FFF", fontFamily: fonts.bodyBold, fontSize: tType.base },
});
