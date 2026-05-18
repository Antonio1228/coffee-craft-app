import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Achievement } from "../hooks/useAchievements";
import {
  getListBottomPadding,
  getModalBottomPadding,
  getModalTopPadding,
} from "../lib/safeArea";

type Props = {
  achievements: Achievement[];
  onOpenAchievementPath: (achievement: Achievement) => void;
};

const CATEGORY_META: Record<
  Achievement["category"],
  { title: string; icon: string }
> = {
  learn: { title: "學習成就", icon: "🎓" },
  explore: { title: "探索成就", icon: "🔍" },
  brew: { title: "沖煮成就", icon: "☕" },
  social: { title: "社群成就", icon: "🌐" },
};

const CATEGORIES: Achievement["category"][] = [
  "learn",
  "explore",
  "brew",
  "social",
];

function AchievementCard({
  achievement,
  onPress,
}: {
  achievement: Achievement;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[
        styles.badge,
        achievement.unlocked ? styles.badgeUnlocked : styles.badgeLocked,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${achievement.title}，${achievement.unlocked ? "已完成" : achievement.hint}`}
    >
      <Text
        style={[
          styles.badgeIcon,
          !achievement.unlocked && styles.badgeIconLocked,
        ]}
      >
        {achievement.icon}
      </Text>
      <Text
        style={[
          styles.badgeTitle,
          !achievement.unlocked && styles.badgeTitleLocked,
        ]}
      >
        {achievement.title}
      </Text>
      <Text
        style={[
          styles.badgeStatus,
          achievement.unlocked ? styles.badgeStatusUnlocked : styles.badgeStatusLocked,
        ]}
      >
        {achievement.unlocked
          ? "已解鎖"
          : achievement.goal === 1
            ? achievement.hint
            : `${achievement.current} / ${achievement.goal}`}
      </Text>
      {!achievement.unlocked && (
        <Text style={styles.badgeHint} numberOfLines={2}>
          {achievement.hint}
        </Text>
      )}
    </Pressable>
  );
}

export function AchievementScreen({
  achievements,
  onOpenAchievementPath,
}: Props) {
  const insets = useSafeAreaInsets();
  const [selectedAchievement, setSelectedAchievement] =
    useState<Achievement | null>(null);
  const contentBottomPadding = getListBottomPadding(insets.bottom);
  const modalTopPadding = getModalTopPadding(insets.top);
  const modalBottomPadding = getModalBottomPadding(insets.bottom);

  const unlocked = achievements.filter((a) => a.unlocked).length;
  const total = achievements.length;

  const closestAchievement = useMemo(() => {
    return (
      achievements
        .filter((a) => !a.unlocked)
        .sort((a, b) => a.remaining - b.remaining || b.progress - a.progress)[0] ??
      null
    );
  }, [achievements]);

  const grouped = CATEGORIES.map((cat) => ({
    ...CATEGORY_META[cat],
    category: cat,
    items: achievements.filter((a) => a.category === cat),
  }));

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: contentBottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>成就地圖</Text>
          <Text style={styles.headerSub}>
            點任一格，看怎麼完成
          </Text>
        </View>

        {closestAchievement && (
          <Pressable
            style={styles.focusCard}
            onPress={() => setSelectedAchievement(closestAchievement)}
          >
            <Text style={styles.focusEyebrow}>現在最接近的一項</Text>
            <Text style={styles.focusTitle}>
              {closestAchievement.icon} {closestAchievement.title}
            </Text>
            <Text style={styles.focusBody}>{closestAchievement.hint}</Text>
            <Text style={styles.focusMeta}>
              還差 {closestAchievement.remaining}
              {closestAchievement.goal === 1 ? " 步" : " 次"}
            </Text>
          </Pressable>
        )}

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{unlocked}</Text>
            <Text style={styles.summaryLabel}>已完成成就</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{total - unlocked}</Text>
            <Text style={styles.summaryLabel}>還能慢慢解鎖</Text>
          </View>
        </View>

        {grouped.map((group) => (
          <View key={group.category} style={styles.categorySection}>
            <Text style={styles.categoryTitle}>
              {group.icon} {group.title}
            </Text>
            <View style={styles.badgeGrid}>
              {group.items.map((achievement) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  onPress={() => setSelectedAchievement(achievement)}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal
        visible={!!selectedAchievement}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedAchievement(null)}
      >
        <SafeAreaView
          style={[
            styles.modalBackdrop,
            {
              paddingTop: modalTopPadding,
              paddingBottom: modalBottomPadding,
            },
          ]}
          edges={["left", "right"]}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalIcon}>{selectedAchievement?.icon}</Text>
              <Pressable onPress={() => setSelectedAchievement(null)}>
                <Text style={styles.modalClose}>×</Text>
              </Pressable>
            </View>
            <Text style={styles.modalTitle}>{selectedAchievement?.title}</Text>
            <Text style={styles.modalDescription}>
              {selectedAchievement?.description}
            </Text>
            <View style={styles.modalStatusBox}>
              <Text style={styles.modalStatusLabel}>目前狀態</Text>
              <Text style={styles.modalStatusText}>
                {selectedAchievement?.unlocked
                  ? "你已經完成這項成就"
                  : `${selectedAchievement?.current} / ${selectedAchievement?.goal}`}
              </Text>
            </View>
            <View style={styles.modalTipBox}>
              <Text style={styles.modalTipTitle}>怎麼達成</Text>
              <Text style={styles.modalTipText}>{selectedAchievement?.hint}</Text>
            </View>
            {!selectedAchievement?.unlocked && selectedAchievement?.action && (
              <Pressable
                style={styles.modalPrimaryBtn}
                onPress={() => {
                  const target = selectedAchievement;
                  if (!target) return;
                  setSelectedAchievement(null);
                  onOpenAchievementPath(target);
                }}
              >
                <Text style={styles.modalPrimaryBtnText}>
                  {selectedAchievement.action.label}
                </Text>
              </Pressable>
            )}
            <Pressable
              style={styles.modalSecondaryBtn}
              onPress={() => setSelectedAchievement(null)}
            >
              <Text style={styles.modalSecondaryBtnText}>先知道了</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}

export default AchievementScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#2b1e18",
  },
  content: {
    padding: 16,
    gap: 16,
  },
  header: {
    gap: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#fff5ee",
  },
  headerSub: {
    fontSize: 14,
    color: "#c8ab96",
  },
  focusCard: {
    backgroundColor: "#f6e6d8",
    borderRadius: 18,
    padding: 18,
    gap: 6,
    borderWidth: 1,
    borderColor: "#efcfb6",
  },
  focusEyebrow: {
    fontSize: 12,
    color: "#9c6e4d",
    fontWeight: "700",
  },
  focusTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#3d2415",
  },
  focusBody: {
    fontSize: 14,
    color: "#6d4b39",
    lineHeight: 22,
  },
  focusMeta: {
    fontSize: 13,
    color: "#8a4b2f",
    fontWeight: "700",
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#3d2a1e",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 14,
    gap: 4,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: "900",
    color: "#f0b172",
  },
  summaryLabel: {
    fontSize: 13,
    color: "#d0b19a",
  },
  categorySection: {
    gap: 10,
  },
  categoryTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#e9a96c",
  },
  badgeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  badge: {
    flexBasis: "48%",
    maxWidth: "48%",
    minHeight: 150,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 6,
  },
  badgeUnlocked: {
    backgroundColor: "#fff5ee",
    borderWidth: 2,
    borderColor: "#e9a96c",
  },
  badgeLocked: {
    backgroundColor: "#3d2a1e",
    borderWidth: 1,
    borderColor: "#5a4030",
  },
  badgeIcon: {
    fontSize: 28,
  },
  badgeIconLocked: {
    opacity: 0.8,
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#3d2415",
  },
  badgeTitleLocked: {
    color: "#fff0e5",
  },
  badgeStatus: {
    fontSize: 12,
    fontWeight: "700",
  },
  badgeStatusUnlocked: {
    color: "#4b9259",
  },
  badgeStatusLocked: {
    color: "#f0b172",
  },
  badgeHint: {
    fontSize: 12,
    color: "#d8c0af",
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(20, 11, 8, 0.72)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: "#fff8f3",
    borderRadius: 22,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalIcon: {
    fontSize: 34,
  },
  modalClose: {
    fontSize: 30,
    color: "#8a4b2f",
    lineHeight: 30,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#3d2415",
  },
  modalDescription: {
    fontSize: 15,
    color: "#6d4b39",
    lineHeight: 22,
  },
  modalStatusBox: {
    backgroundColor: "#f3e7dc",
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  modalStatusLabel: {
    fontSize: 12,
    color: "#9a6d4f",
    fontWeight: "700",
  },
  modalStatusText: {
    fontSize: 16,
    color: "#3d2415",
    fontWeight: "800",
  },
  modalTipBox: {
    backgroundColor: "#fff1e5",
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  modalTipTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#8a4b2f",
  },
  modalTipText: {
    fontSize: 14,
    color: "#6d4b39",
    lineHeight: 22,
  },
  modalPrimaryBtn: {
    backgroundColor: "#8a4b2f",
    minHeight: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  modalPrimaryBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
  modalSecondaryBtn: {
    minHeight: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ead8ca",
  },
  modalSecondaryBtnText: {
    color: "#6b4a37",
    fontSize: 14,
    fontWeight: "700",
  },
});
