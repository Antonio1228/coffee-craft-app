import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  learned: number;
  total: number;
  favoritesCount: number;
  nextAchievementTitle?: string;
  nextAchievementHint?: string;
  nextAchievementRemaining?: number;
};

export function ProgressCard({
  learned,
  total,
  favoritesCount,
  nextAchievementTitle,
  nextAchievementHint,
  nextAchievementRemaining,
}: Props) {
  const remaining = Math.max(total - learned, 0);

  return (
    <View style={styles.card} accessibilityRole="summary">
      <Text style={styles.eyebrow}>你的咖啡旅程</Text>
      <Text style={styles.title}>今天不用追進度，挑一杯想喝的就很好。</Text>
      <Text style={styles.body}>
        已學會 {learned} 種官方做法，還有 {remaining} 種等你慢慢探索。
      </Text>

      <View style={styles.pillRow}>
        <View style={styles.pill}>
          <Text style={styles.pillValue}>{learned}</Text>
          <Text style={styles.pillLabel}>已學會</Text>
        </View>
        <View style={styles.pill}>
          <Text style={styles.pillValue}>{favoritesCount}</Text>
          <Text style={styles.pillLabel}>收藏中</Text>
        </View>
        <View style={styles.pill}>
          <Text style={styles.pillValue}>{remaining}</Text>
          <Text style={styles.pillLabel}>待探索</Text>
        </View>
      </View>

      {nextAchievementTitle && nextAchievementHint && (
        <View style={styles.tipCard}>
          <Text style={styles.tipEyebrow}>下一個很接近的成就</Text>
          <Text style={styles.tipTitle}>
            {nextAchievementTitle}
            {typeof nextAchievementRemaining === "number"
              ? `，還差 ${nextAchievementRemaining}${nextAchievementRemaining <= 1 ? " 步" : " 次"}`
              : ""}
          </Text>
          <Text style={styles.tipText}>{nextAchievementHint}</Text>
        </View>
      )}
    </View>
  );
}

export default ProgressCard;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: "#3d2415",
    borderRadius: 18,
    padding: 18,
    gap: 10,
    shadowColor: "#1a0e0a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#d7b59b",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#fff3e8",
    lineHeight: 30,
  },
  body: {
    fontSize: 14,
    color: "#d8c0af",
    lineHeight: 22,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  pill: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 92,
    backgroundColor: "#523528",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 4,
  },
  pillValue: {
    fontSize: 22,
    fontWeight: "900",
    color: "#f0b172",
  },
  pillLabel: {
    fontSize: 12,
    color: "#d8c0af",
  },
  tipCard: {
    backgroundColor: "#fff0e2",
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  tipEyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#9a6d4f",
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#3d2415",
  },
  tipText: {
    fontSize: 13,
    color: "#6d4b39",
    lineHeight: 20,
  },
});
