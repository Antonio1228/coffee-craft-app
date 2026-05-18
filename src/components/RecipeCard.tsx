import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  PixelRatio,
  useWindowDimensions,
} from "react-native";
import { Recipe } from "../types";
import { showDeleteConfirm } from "../lib/feedback";

// ── Method colour themes ──────────────────────────────────────────────────────
const METHOD_THEME: Record<
  string,
  { bg: string; accent: string; badgeBg: string; badgeText: string }
> = {
  手沖: { bg: "#fffaf5", accent: "#c97a2f", badgeBg: "#fdecd8", badgeText: "#7a4a1a" },
  浸泡: { bg: "#f5fafa", accent: "#2a8a7a", badgeBg: "#d0ecea", badgeText: "#1a5a52" },
  義式: { bg: "#fdf5f5", accent: "#9a2a2a", badgeBg: "#f5d0d0", badgeText: "#6a1a1a" },
  奶咖: { bg: "#f8f5ff", accent: "#6a4a9a", badgeBg: "#e8dff5", badgeText: "#3a2a6a" },
  特調: { bg: "#f5f0ff", accent: "#8a2a7a", badgeBg: "#f0d8ec", badgeText: "#5a1a4a" },
};
const DEFAULT_THEME = {
  bg: "#fff5ee",
  accent: "#8a4b2f",
  badgeBg: "#f2e0ce",
  badgeText: "#4a2f20",
};

// ── Method emoji ──────────────────────────────────────────────────────────────
const METHOD_ICON: Record<string, string> = {
  手沖: "☕",
  浸泡: "🫗",
  義式: "⚡",
  奶咖: "🥛",
  特調: "🍹",
};

// ── Helper functions ──────────────────────────────────────────────────────────
function getLevelColor(level: string): string {
  const colors: Record<string, string> = {
    新手: "#4caf50",
    中階: "#ff9800",
    進階: "#f44336",
  };
  return colors[level] ?? "#9f8f84";
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} 分鐘`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} 小時 ${m} 分鐘` : `${h} 小時`;
}

function formatRatio(coffeeG: number, waterMl: number): string {
  const ratio = Math.round(waterMl / coffeeG);
  return `1:${ratio}`;
}

// ── Props ─────────────────────────────────────────────────────────────────────
type Props = {
  recipe: Recipe;
  isFavorite: boolean;
  isLearned: boolean;
  onPressTutorial: () => void;
  onToggleFavorite: () => void;
  onToggleLearned: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onShare?: () => void;
  isCustom?: boolean;
  style?: object;
  canShare?: boolean;
};

// ── Component ─────────────────────────────────────────────────────────────────
export function RecipeCard({
  recipe,
  isFavorite,
  isLearned,
  onPressTutorial,
  onToggleFavorite,
  onToggleLearned,
  onEdit,
  onDelete,
  onShare,
  isCustom = false,
  style,
  canShare = true,
}: Props) {
  const { width } = useWindowDimensions();
  const isCompactLayout = width < 390 || PixelRatio.getFontScale() > 1.1;

  const theme = METHOD_THEME[recipe.method] ?? DEFAULT_THEME;
  const methodIcon = METHOD_ICON[recipe.method] ?? "☕";
  const levelColor = getLevelColor(recipe.level);

  const hasRatio =
    recipe.baseCoffeeG > 0 && recipe.baseWaterMl > 0;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.bg,
          borderLeftColor: isLearned ? "#4caf50" : theme.accent,
          shadowColor: theme.accent,
        },
        style,
      ]}
      accessibilityLabel={`${recipe.name}，${recipe.method}，${recipe.level}，${formatMinutes(recipe.minutes)}`}
    >
      {/* Top row: method badge + favorite control */}
      <View style={styles.topRow}>
        {/* Method badge */}
        <View
          style={[
            styles.methodBadge,
            { backgroundColor: theme.badgeBg },
          ]}
        >
          <Text style={styles.methodIcon}>{methodIcon}</Text>
          <Text style={[styles.methodText, { color: theme.badgeText }]}>
            {recipe.method}
          </Text>
        </View>

        {/* Favourite control */}
        <Pressable
          onPress={onToggleFavorite}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? "取消收藏" : "收藏此食譜"}
          style={({ pressed }) => [
            styles.favoriteButton,
            isFavorite && styles.favoriteButtonActive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.favoriteText,
              isFavorite && styles.favoriteTextActive,
            ]}
          >
            {isFavorite ? "★ 已收藏" : "☆ 收藏"}
          </Text>
        </Pressable>
      </View>

      {/* Recipe title */}
      <Text style={styles.recipeName} numberOfLines={1}>
        {recipe.name}
      </Text>

      {/* Description */}
      <Text style={styles.description} numberOfLines={2}>
        {recipe.description}
      </Text>

      {/* Meta row: level dot + time + ratio */}
      <View style={styles.metaRow}>
        <View style={[styles.levelDot, { backgroundColor: levelColor }]} />
        <Text style={[styles.levelText, { color: levelColor }]}>
          {recipe.level}
        </Text>
        <Text style={styles.timeText}>⏱ {formatMinutes(recipe.minutes)}</Text>
        {hasRatio && (
          <Text style={styles.ratioText}>
            {formatRatio(recipe.baseCoffeeG, recipe.baseWaterMl)}
          </Text>
        )}
      </View>

      {/* Flavour tags */}
      {recipe.tags.length > 0 && (
        <View style={styles.tagsRow}>
          {recipe.tags.slice(0, 4).map((tag) => (
            <View
              key={tag}
              style={[styles.tagChip, { backgroundColor: theme.badgeBg }]}
            >
              <Text style={[styles.tagText, { color: theme.badgeText }]}>
                {tag}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Action buttons */}
      <View style={[styles.actionsRow, isCompactLayout && styles.actionsRowStack]}>
        {/* 查看教學 */}
        <Pressable
          onPress={onPressTutorial}
          accessibilityRole="button"
          accessibilityLabel={`查看 ${recipe.name} 的教學`}
          style={({ pressed }) => [
            styles.tutorialButton,
            { backgroundColor: theme.accent },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.tutorialButtonText}>查看教學</Text>
        </Pressable>

        {/* 已學會 / 標記學會 */}
        <Pressable
          onPress={onToggleLearned}
          accessibilityRole="button"
          accessibilityLabel={isLearned ? `已學會 ${recipe.name}` : `標記 ${recipe.name} 為已學會`}
          style={({ pressed }) => [
            styles.learnedButton,
            {
              backgroundColor: isLearned ? "#e2f1e6" : "transparent",
              borderColor: isLearned ? "#4caf50" : theme.accent,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.learnedButtonText,
              {
                color: isLearned ? "#3a6845" : theme.accent,
              },
            ]}
          >
            {isLearned ? "✓ 已學會" : "加入已學會"}
          </Text>
        </Pressable>
      </View>

      {/* Custom recipe actions: edit / delete / share */}
      {isCustom && (
        <View style={styles.customSection}>
          <View style={styles.customActionsRow}>
            <Pressable
              style={({ pressed }) => [
                styles.customActionBtn,
                styles.customActionHalf,
                styles.customActionEdit,
                pressed && styles.pressed,
              ]}
              onPress={onEdit}
              accessibilityRole="button"
              accessibilityLabel={`編輯 ${recipe.name}`}
            >
              <Text style={styles.customActionText}>✏️ 編輯</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.customActionBtn,
                styles.customActionHalf,
                styles.customActionDelete,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`刪除 ${recipe.name}`}
              onPress={() => showDeleteConfirm(recipe.name, onDelete, "刪除食譜")}
            >
              <Text style={styles.customActionText}>🗑️ 刪除</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.customActionBtn,
                { backgroundColor: theme.accent },
                styles.customActionFull,
                !canShare && styles.customActionDisabled,
                pressed && styles.pressed,
              ]}
              onPress={canShare ? onShare : undefined}
              disabled={!canShare}
              accessibilityRole="button"
              accessibilityLabel={`分享 ${recipe.name} 到社群`}
            >
              <Text style={[styles.customActionText, styles.customActionShareText]}>
                {canShare ? "📤 分享到社群" : "先設定暱稱"}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.customHint}>
            {canShare
              ? "分享後會出現在社群分頁。"
              : "先去社群頁設定暱稱，才可以分享。"}
          </Text>
        </View>
      )}
    </View>
  );
}

export default RecipeCard;

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Card container — dynamic colours applied inline
  card: {
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderLeftWidth: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },

  // Top row
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  methodBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  methodIcon: {
    fontSize: 14,
  },
  methodText: {
    fontSize: 12,
    fontWeight: "700",
  },
  favoriteButton: {
    borderRadius: 16,
    backgroundColor: "#f2e0ce",
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  favoriteButtonActive: {
    backgroundColor: "#fff0bf",
  },
  favoriteText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8b7368",
  },
  favoriteTextActive: {
    color: "#9a6b00",
  },

  // Title
  recipeName: {
    fontSize: 19,
    fontWeight: "800",
    color: "#2a1a0e",
    marginTop: 8,
  },

  // Description
  description: {
    fontSize: 13,
    color: "#6b4a37",
    lineHeight: 19,
    marginTop: 4,
  },

  // Meta row
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
  },
  levelDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  levelText: {
    fontSize: 12,
    fontWeight: "600",
  },
  timeText: {
    fontSize: 12,
    color: "#8b7368",
    marginLeft: 4,
  },
  ratioText: {
    fontSize: 12,
    color: "#8b7368",
    marginLeft: 4,
  },

  // Tags
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 8,
  },
  tagChip: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    opacity: 0.85,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "500",
  },

  // Action buttons
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  actionsRowStack: {
    flexWrap: "wrap",
  },
  tutorialButton: {
    flex: 2,
    minWidth: 140,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tutorialButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#ffffff",
  },
  learnedButton: {
    flex: 1,
    minWidth: 120,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  learnedButtonText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },

  // Custom action buttons
  customActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  customSection: {
    gap: 8,
    marginTop: 8,
  },
  customActionBtn: {
    minWidth: 0,
    minHeight: 44,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  customActionHalf: {
    flexBasis: "48%",
    flexGrow: 1,
  },
  customActionFull: {
    flexBasis: "100%",
    flexGrow: 1,
  },
  customActionEdit: {
    backgroundColor: "#f0c080",
  },
  customActionDelete: {
    backgroundColor: "#f4a0a0",
  },
  customActionText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3f2618",
  },
  customActionShareText: {
    color: "#ffffff",
    textAlign: "center",
  },
  customActionDisabled: {
    backgroundColor: "#8d7667",
  },
  customHint: {
    fontSize: 12,
    color: "#8b7368",
    lineHeight: 18,
  },

  // Generic press feedback
  pressed: {
    opacity: 0.72,
  },
});
