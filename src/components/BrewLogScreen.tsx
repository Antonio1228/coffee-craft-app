import React, { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrewEntry } from "../hooks/useBrewLog";
import { getListBottomPadding } from "../lib/safeArea";
import { EmptyStateCard } from "./EmptyStateCard";
import { FilterChips } from "./FilterChips";
import { SearchBar } from "./SearchBar";
import { TastingRadar } from "./TastingRadar";
import { showDeleteConfirm } from "../lib/feedback";

type Props = {
  entries: BrewEntry[];
  stats: {
    totalBrews: number;
    avgRating: number;
    methodCounts: Record<string, number>;
    topMethod: string;
  };
  onDelete: (id: string) => void;
  onAddNew: () => void;
};

const METHOD_COLORS: Record<string, string> = {
  手沖: "#c97a2f",
  浸泡: "#2a8a7a",
  義式: "#9a2a2a",
  奶咖: "#6a4a9a",
  特調: "#8a2a7a",
};

const METHOD_ICONS: Record<string, string> = {
  手沖: "☕",
  浸泡: "🫖",
  義式: "⚡",
  奶咖: "🥛",
  特調: "🍹",
};

const fmtTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const fmtDate = (ts: number) => {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const stars = (rating: number) =>
  "★".repeat(rating) + "☆".repeat(5 - rating);

export function BrewLogScreen({ entries, stats, onDelete, onAddNew }: Props) {
  const insets = useSafeAreaInsets();
  const [searchText, setSearchText] = useState("");
  const [methodFilter, setMethodFilter] = useState("全部");
  const [sortMode, setSortMode] = useState<"最新" | "高分">("最新");
  const contentBottomPadding = getListBottomPadding(insets.bottom);

  const maxCount = Math.max(...Object.values(stats.methodCounts), 1);
  const methodFilters = useMemo(
    () => ["全部", ...Object.keys(stats.methodCounts)],
    [stats.methodCounts]
  );
  const filteredEntries = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    return [...entries]
      .filter((entry) => {
        const passMethod = methodFilter === "全部" || entry.method === methodFilter;
        const passKeyword =
          keyword.length === 0 ||
          entry.recipeName.toLowerCase().includes(keyword) ||
          entry.method.toLowerCase().includes(keyword) ||
          entry.notes.toLowerCase().includes(keyword);
        return passMethod && passKeyword;
      })
      .sort((a, b) =>
        sortMode === "高分"
          ? b.rating - a.rating || b.brewedAt - a.brewedAt
          : b.brewedAt - a.brewedAt
      );
  }, [entries, methodFilter, searchText, sortMode]);

  const recentEntries = useMemo(() => entries.slice(0, 5), [entries]);
  const recentAverage = useMemo(() => {
    if (recentEntries.length === 0) return 0;
    return (
      Math.round(
        (recentEntries.reduce((sum, entry) => sum + entry.rating, 0) /
          recentEntries.length) *
          10
      ) / 10
    );
  }, [recentEntries]);

  const recentHint =
    recentEntries.length === 0
      ? "先記錄第一杯，這裡會慢慢長出你的沖煮節奏。"
      : recentAverage >= 4
        ? "最近手感很穩，可以把最喜歡的參數整理成一張固定配方。"
        : recentAverage >= 3
          ? "最近有幾杯不錯，下一次只調整一個變因，會更容易找到方向。"
          : "最近還在摸索很正常，先從最順手的方法連續記錄幾杯就會看見變化。";

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: contentBottomPadding },
      ]}
      data={filteredEntries}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View style={styles.headerStack}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>📊 沖煮日記</Text>
            <Pressable
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
              onPress={onAddNew}
              accessibilityRole="button"
              accessibilityLabel="新增沖煮紀錄"
            >
              <Text style={styles.addBtnText}>＋ 記錄</Text>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard} accessibilityLabel={`總沖煮 ${stats.totalBrews} 次`}>
              <Text style={styles.statNum}>{stats.totalBrews}</Text>
              <Text style={styles.statLabel}>總沖煮</Text>
            </View>
            <View style={styles.statCard} accessibilityLabel={`平均分 ${stats.avgRating || "-"} 分`}>
              <Text style={styles.statNum}>{stats.avgRating || "-"}</Text>
              <Text style={styles.statLabel}>平均分</Text>
            </View>
            <View style={styles.statCard} accessibilityLabel={`最常用方法 ${stats.topMethod}`}>
              <Text style={styles.statIcon}>
                {METHOD_ICONS[stats.topMethod] ?? "☕"}
              </Text>
              <Text style={styles.statLabel}>{stats.topMethod}</Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <Text style={styles.insightEyebrow}>最近 5 杯手感</Text>
            <Text style={styles.insightTitle}>
              {recentEntries.length === 0 ? "還沒有足夠資料" : `平均 ${recentAverage || "-"} 分`}
            </Text>
            <Text style={styles.insightText}>{recentHint}</Text>
          </View>

          {Object.keys(stats.methodCounts).length > 0 && (
            <View style={styles.distSection}>
              <Text style={styles.sectionTitle}>方法分布</Text>
              {Object.entries(stats.methodCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([method, count]) => {
                  const pct = (count / maxCount) * 100;
                  const color = METHOD_COLORS[method] ?? "#8b7368";
                  return (
                    <View key={method} style={styles.distRow}>
                      <Text style={[styles.distLabel, { color }]}>{method}</Text>
                      <View style={styles.distTrack}>
                        <View
                          style={[
                            styles.distFill,
                            { width: `${pct}%`, backgroundColor: color },
                          ]}
                        />
                      </View>
                      <Text style={styles.distCount}>{count}次</Text>
                    </View>
                  );
                })}
            </View>
          )}

          <SearchBar value={searchText} onChangeText={setSearchText} />

          {methodFilters.length > 1 && (
            <FilterChips
              filters={methodFilters}
              active={methodFilter}
              onSelect={setMethodFilter}
            />
          )}

          <View style={styles.sortRow}>
            {(["最新", "高分"] as const).map((mode) => {
              const active = sortMode === mode;
              return (
                <Pressable
                  key={mode}
                  style={[styles.sortChip, active && styles.sortChipActive]}
                  onPress={() => setSortMode(mode)}
                >
                  <Text
                    style={[styles.sortChipText, active && styles.sortChipTextActive]}
                  >
                    {mode}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>
            {filteredEntries.length === entries.length
              ? "最近紀錄"
              : `找到 ${filteredEntries.length} 筆紀錄`}
          </Text>
        </View>
      }
      ListEmptyComponent={
        <EmptyStateCard
          icon={entries.length === 0 ? "📓" : "🔎"}
          title={entries.length === 0 ? "還沒有沖煮紀錄" : "這個條件下還沒有紀錄"}
          description={
            entries.length === 0
              ? "每記下一杯，之後就更容易看見自己喜歡的節奏、比例和風味。"
              : "換個關鍵字、方法或排序方式，通常很快就能找到想回顧的那杯。"
          }
        />
      }
      renderItem={({ item: e }) => (
        <View style={styles.entryCard}>
          <View style={styles.entryHeader}>
            <Text style={styles.entryName} numberOfLines={1}>
              {e.recipeName}
            </Text>
            <Pressable
              hitSlop={8}
              onPress={() => showDeleteConfirm(e.recipeName, () => onDelete(e.id), "刪除紀錄")}
              accessibilityRole="button"
              accessibilityLabel="刪除此沖煮紀錄"
            >
              <Text style={styles.entryDelete}>🗑️</Text>
            </Pressable>
          </View>
          <Text style={styles.entryMeta}>
            {fmtDate(e.brewedAt)} · {e.method}
          </Text>
          <View style={styles.entryRow}>
            <Text style={styles.entryStars}>{stars(e.rating)}</Text>
            <Text style={styles.entryTime}>{fmtTime(e.totalTimeSec)}</Text>
          </View>
          <Text style={styles.entryAmounts}>
            {e.coffeeG}g / {e.waterMl}ml
            {e.milkMl ? ` / 牛奶 ${e.milkMl}ml` : ""}
          </Text>
          {e.notes ? (
            <Text style={styles.entryNotes} numberOfLines={2}>
              {e.notes}
            </Text>
          ) : null}
          {e.tastingScores ? (
            <View style={styles.entryRadar}>
              <Text style={styles.entrySubtleLabel}>風味印象</Text>
              <TastingRadar
                size="small"
                readonly
                scores={e.tastingScores}
                onScoresChange={() => undefined}
              />
            </View>
          ) : null}
        </View>
      )}
    />
  );
}

export default BrewLogScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#2b1e18" },
  content: { padding: 16, gap: 14 },
  headerStack: { gap: 14 },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  headerTitle: {
    flex: 1,
    flexShrink: 1,
    fontSize: 24,
    fontWeight: "900",
    color: "#fff5ee",
  },
  addBtn: {
    backgroundColor: "#8a4b2f",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  pressed: { opacity: 0.72 },

  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 100,
    backgroundColor: "#3d2415",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    gap: 4,
  },
  statNum: { fontSize: 28, fontWeight: "900", color: "#e9a96c" },
  statIcon: { fontSize: 26 },
  statLabel: { fontSize: 12, color: "#c0a080" },

  insightCard: {
    backgroundColor: "#4b2f23",
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  insightEyebrow: {
    color: "#cba992",
    fontSize: 12,
    fontWeight: "700",
  },
  insightTitle: {
    color: "#fff5ee",
    fontSize: 22,
    fontWeight: "900",
  },
  insightText: {
    color: "#f0d8c6",
    fontSize: 13,
    lineHeight: 20,
  },

  distSection: {
    backgroundColor: "#3d2415",
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#e9a96c",
    marginBottom: 2,
  },
  distRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  distLabel: { width: 32, fontSize: 12, fontWeight: "600" },
  distTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
  },
  distFill: { height: "100%", borderRadius: 4 },
  distCount: { width: 36, fontSize: 12, color: "#c0a080", textAlign: "right" },

  sortRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sortChip: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#4b2f23",
    borderWidth: 1,
    borderColor: "#6c4b39",
  },
  sortChipActive: {
    backgroundColor: "#e9a96c",
    borderColor: "#e9a96c",
  },
  sortChipText: {
    color: "#f4dfd2",
    fontSize: 13,
    fontWeight: "700",
  },
  sortChipTextActive: {
    color: "#2b1e18",
  },

  entryCard: {
    backgroundColor: "#fff5ee",
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  entryName: { fontSize: 16, fontWeight: "700", color: "#3d2415", flex: 1 },
  entryDelete: { fontSize: 16 },
  entryMeta: { fontSize: 12, color: "#8b7368" },
  entryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
  },
  entryStars: { fontSize: 14, color: "#e9a96c" },
  entryTime: {
    fontSize: 14,
    fontWeight: "700",
    color: "#3d2415",
    fontVariant: ["tabular-nums"],
  },
  entryAmounts: { fontSize: 13, color: "#6b4a37" },
  entryNotes: { fontSize: 12, color: "#8b7368", fontStyle: "italic" },
  entryRadar: {
    marginTop: 6,
    gap: 6,
  },
  entrySubtleLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8b7368",
  },
});
