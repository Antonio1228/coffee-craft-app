import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CommunityRecipe } from "../services/communityService";
import { AppToast } from "./AppToast";
import { EmptyStateCard } from "./EmptyStateCard";
import { SearchBar } from "./SearchBar";
import { CreateRecipeModal } from "./CreateRecipeModal";
import { Recipe } from "../types";
import { showDeleteConfirm, showErrorAlert } from "../lib/feedback";
import {
  getFloatingBottomOffset,
  getListBottomPadding,
  getModalBottomPadding,
  getModalTopPadding,
} from "../lib/safeArea";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  userId: string;
  userName: string;
  userNameSet: boolean;
  recipes: CommunityRecipe[];
  loading: boolean;
  onRefresh: () => Promise<boolean>;
  onLike: (id: string) => Promise<boolean>;
  onRemove: (id: string) => Promise<boolean>;
  onDownload: (recipe: CommunityRecipe) => void;
  onSaveUserName: (name: string) => Promise<boolean>;
  onUpdateShare: (recipeId: string, recipe: Omit<Recipe, "id">) => Promise<boolean>;
};

type FeedFilter = "all" | "mine" | "liked";
type FeedSort = "latest" | "popular";
type RankTab = "recipes" | "authors" | "tags";

// ─── 工具函數 ─────────────────────────────────────────────────────────────────

const formatRelativeTime = (timestamp: number): string => {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes} 分鐘前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小時前`;
  return `${Math.floor(hours / 24)} 天前`;
};

const METHOD_COLORS: Record<string, string> = {
  手沖: "#6f4e37",
  浸泡: "#4a7c6f",
  義式: "#8b2500",
  奶咖: "#c07a4e",
  特調: "#7b5ea7",
};

// ─── 食譜卡片元件 ─────────────────────────────────────────────────────────────

type CardProps = {
  recipe: CommunityRecipe;
  userId: string;
  onLike: (id: string) => Promise<boolean>;
  onRemove: (id: string) => Promise<boolean>;
  onDownload: (recipe: CommunityRecipe) => void;
  onEdit?: (recipe: CommunityRecipe) => void;
  onOpenDetail?: (recipe: CommunityRecipe) => void;
};

const CommunityRecipeCard: React.FC<CardProps> = ({
  recipe,
  userId,
  onLike,
  onRemove,
  onDownload,
  onEdit,
  onOpenDetail,
}) => {
  const { width } = useWindowDimensions();
  const isCompactLayout = width < 390;
  const hasLiked = recipe.likedBy.includes(userId);
  const methodColor = METHOD_COLORS[recipe.method] ?? "#6f4e37";

  const handleDelete = () => {
    showDeleteConfirm(
      recipe.name,
      async () => {
        const ok = await onRemove(recipe.id);
        if (!ok) {
          showErrorAlert("無法刪除此食譜，請稍後再試。", "刪除失敗");
        }
      },
      "刪除分享"
    );
  };

  return (
    <View style={styles.card}>
      {/* 頂部：方法 Badge + 時間 */}
      <View style={styles.cardHeader}>
        <View style={[styles.methodBadge, { backgroundColor: methodColor }]}>
          <Text style={styles.methodBadgeText}>{recipe.method}</Text>
        </View>
        <Text style={styles.timeText}>{formatRelativeTime(recipe.sharedAt)}</Text>
      </View>

      {/* 食譜名稱 */}
      <Text style={styles.recipeName}>{recipe.name}</Text>

      {/* 作者 */}
      <Text style={styles.authorText}>分享者：{recipe.authorName}</Text>

      {/* 描述 */}
      <Text style={styles.descriptionText} numberOfLines={2}>
        {recipe.description}
      </Text>

      {/* 難度、時間、標籤 */}
      <View style={styles.tagsRow}>
        <View style={styles.infoBadge}>
          <Text style={styles.infoBadgeText}>{recipe.level}</Text>
        </View>
        <View style={styles.infoBadge}>
          <Text style={styles.infoBadgeText}>{recipe.minutes} 分鐘</Text>
        </View>
        {recipe.tags.slice(0, 3).map((tag) => (
          <View key={tag} style={styles.tagBadge}>
            <Text style={styles.tagBadgeText}>{tag}</Text>
          </View>
        ))}
      </View>

      {/* 底部操作區 */}
      <View style={[styles.cardActions, isCompactLayout && styles.cardActionsWrap]}>
        {/* 按讚 */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={async () => {
            const ok = await onLike(recipe.id);
            if (!ok) {
              showErrorAlert("按讚失敗，請稍後再試。", "這次還沒按成功");
            }
          }}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={hasLiked ? "取消按讚" : "按讚"}
        >
          <Text style={[styles.actionIcon, hasLiked && styles.likedIcon]}>
            {hasLiked ? "❤️" : "🤍"}
          </Text>
          <Text style={[styles.actionText, hasLiked && styles.likedText]}>
            {recipe.likes}
          </Text>
        </TouchableOpacity>

        {/* 加入我的食譜 */}
        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.downloadButton,
            isCompactLayout && styles.downloadButtonCompact,
          ]}
          onPress={() => onDownload(recipe)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="加入我的食譜"
        >
          <Text style={styles.downloadIcon}>⬇️</Text>
          <Text style={styles.downloadText}>加入我的食譜</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onOpenDetail?.(recipe)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="查看食譜詳情"
        >
          <Text style={styles.detailText}>詳情</Text>
        </TouchableOpacity>

        {/* 刪除（僅自己的分享顯示） */}
        {recipe.isOwn && (
          <>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onEdit?.(recipe)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="編輯此分享"
            >
              <Text style={styles.editIcon}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleDelete}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="刪除此分享"
            >
              <Text style={styles.deleteIcon}>🗑️</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const CommunitySkeletonCard = () => (
  <View style={[styles.card, styles.skeletonCard]}>
    <View style={styles.skeletonHeader}>
      <View style={[styles.skeletonBlock, styles.skeletonBadge]} />
      <View style={[styles.skeletonBlock, styles.skeletonTime]} />
    </View>
    <View style={[styles.skeletonBlock, styles.skeletonTitle]} />
    <View style={[styles.skeletonBlock, styles.skeletonSubtitle]} />
    <View style={[styles.skeletonBlock, styles.skeletonBody]} />
    <View style={styles.skeletonTagsRow}>
      <View style={[styles.skeletonBlock, styles.skeletonTag]} />
      <View style={[styles.skeletonBlock, styles.skeletonTag]} />
      <View style={[styles.skeletonBlock, styles.skeletonTag]} />
    </View>
  </View>
);

const MyShareSpotlight = ({
  recipe,
  onOpen,
  onEdit,
}: {
  recipe: CommunityRecipe;
  onOpen: () => void;
  onEdit: () => void;
}) => (
  <View style={styles.spotlightCard}>
    <View style={styles.spotlightHeader}>
      <Text style={styles.spotlightMethod}>{recipe.method}</Text>
      <Text style={styles.spotlightMeta}>❤️ {recipe.likes}</Text>
    </View>
    <Text style={styles.spotlightTitle} numberOfLines={1}>
      {recipe.name}
    </Text>
    <Text style={styles.spotlightBody} numberOfLines={2}>
      {recipe.description}
    </Text>
    <View style={styles.spotlightActions}>
      <TouchableOpacity
        style={styles.spotlightGhostBtn}
        onPress={onOpen}
        activeOpacity={0.8}
      >
        <Text style={styles.spotlightGhostText}>查看</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.spotlightPrimaryBtn}
        onPress={onEdit}
        activeOpacity={0.8}
      >
        <Text style={styles.spotlightPrimaryText}>編輯</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ─── 主元件 ───────────────────────────────────────────────────────────────────

export const CommunityScreen: React.FC<Props> = ({
  userId,
  userName,
  userNameSet,
  recipes,
  loading,
  onRefresh,
  onLike,
  onRemove,
  onDownload,
  onSaveUserName,
  onUpdateShare,
}) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompactLayout = width < 390;
  const contentBottomPadding = getListBottomPadding(insets.bottom);
  const floatingToastBottom = getFloatingBottomOffset(insets.bottom);
  const detailTopPadding = getModalTopPadding(insets.top);
  const detailBottomPadding = getModalBottomPadding(insets.bottom);
  const nicknameBottomPadding = getModalBottomPadding(insets.bottom);
  const [inputName, setInputName] = useState("");
  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("all");
  const [activeSort, setActiveSort] = useState<FeedSort>("latest");
  const [activeRankTab, setActiveRankTab] = useState<RankTab>("recipes");
  const [editingRecipe, setEditingRecipe] = useState<CommunityRecipe | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<CommunityRecipe | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const filteredRecipes = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    const next = recipes.filter((recipe) => {
      const matchFilter =
        activeFilter === "all"
          ? true
          : activeFilter === "mine"
            ? !!recipe.isOwn
            : recipe.likedBy.length > 0;

      const searchSource = [
        recipe.name,
        recipe.authorName,
        recipe.description,
        recipe.method,
        recipe.level,
        ...recipe.tags,
      ]
        .join(" ")
        .toLowerCase();

      const matchKeyword = keyword.length === 0 || searchSource.includes(keyword);
      return matchFilter && matchKeyword;
    });

    return next.sort((a, b) => {
      if (activeSort === "popular") {
        return b.likes - a.likes || b.sharedAt - a.sharedAt;
      }
      return b.sharedAt - a.sharedAt;
    });
  }, [activeFilter, activeSort, recipes, searchText]);

  const myShareCount = useMemo(
    () => recipes.filter((recipe) => recipe.isOwn).length,
    [recipes]
  );
  const likedCount = useMemo(
    () => recipes.filter((recipe) => recipe.likedBy.length > 0).length,
    [recipes]
  );
  const hotTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const recipe of recipes) {
      for (const tag of recipe.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5);
  }, [recipes]);
  const myShares = useMemo(
    () =>
      recipes
        .filter((recipe) => recipe.isOwn)
        .sort((a, b) => b.sharedAt - a.sharedAt)
        .slice(0, 3),
    [recipes]
  );
  const hotAuthors = useMemo(() => {
    const scoreMap = new Map<string, { name: string; shares: number; likes: number }>();
    for (const recipe of recipes) {
      const current = scoreMap.get(recipe.authorId) ?? {
        name: recipe.authorName,
        shares: 0,
        likes: 0,
      };
      current.shares += 1;
      current.likes += recipe.likes;
      scoreMap.set(recipe.authorId, current);
    }
    return Array.from(scoreMap.values())
      .sort((a, b) => b.likes - a.likes || b.shares - a.shares)
      .slice(0, 3);
  }, [recipes]);
  const weeklyHot = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return recipes
      .filter((recipe) => recipe.sharedAt >= sevenDaysAgo)
      .sort((a, b) => b.likes - a.likes || b.sharedAt - a.sharedAt)
      .slice(0, 3);
  }, [recipes]);
  const allTimeTopRecipes = useMemo(
    () =>
      [...recipes]
        .sort((a, b) => b.likes - a.likes || b.sharedAt - a.sharedAt)
        .slice(0, 5),
    [recipes]
  );

  useEffect(() => {
    if (!feedbackToast) return;
    const timer = setTimeout(() => setFeedbackToast(null), 2400);
    return () => clearTimeout(timer);
  }, [feedbackToast]);

  // ── 暱稱設定畫面 ──
  if (!userNameSet) {
    return (
      <View style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
        <ScrollView
          contentContainerStyle={[
            styles.nicknameScrollContent,
            { paddingBottom: nicknameBottomPadding },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
        <View style={[styles.nicknameCard, isCompactLayout && styles.nicknameCardCompact]}>
          <Text style={styles.nicknameTitle}>歡迎來到咖啡社群！</Text>
          <Text style={styles.nicknameSubtitle}>
            設定你的暱稱，才能分享食譜給其他咖啡愛好者
          </Text>
          <TextInput
            style={styles.nicknameInput}
            placeholder="輸入你的暱稱..."
            placeholderTextColor="#b89e8e"
            value={inputName}
            onChangeText={setInputName}
            maxLength={20}
            autoFocus
            accessibilityLabel="輸入你的暱稱"
          />
          <TouchableOpacity
            style={[
              styles.nicknameConfirmButton,
              !inputName.trim() && styles.nicknameConfirmButtonDisabled,
            ]}
            onPress={async () => {
              if (!inputName.trim()) return;
              const ok = await onSaveUserName(inputName.trim());
              if (!ok) {
                showErrorAlert("暱稱儲存失敗，請稍後再試。", "暱稱還沒存好");
              }
            }}
            disabled={!inputName.trim()}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="確認暱稱"
          >
            <Text style={styles.nicknameConfirmText}>確認</Text>
          </TouchableOpacity>
        </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  // ── 主畫面 ──
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>☕ 咖啡社群</Text>
        <TouchableOpacity
          style={[styles.refreshButton, loading && { opacity: 0.5 }]}
          onPress={async () => {
            const ok = await onRefresh();
            if (!ok) {
              showErrorAlert("無法取得社群食譜，請檢查網路連線。", "社群還沒載入成功");
            }
          }}
          disabled={loading}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="重新整理社群食譜"
        >
          <Text style={styles.refreshButtonText}>
            {loading ? "載入中..." : "重新整理"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 載入中 */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>載入中...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredRecipes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: contentBottomPadding },
          ]}
          showsVerticalScrollIndicator={false}
          onRefresh={async () => {
            const ok = await onRefresh();
            if (!ok) {
              showErrorAlert("無法取得社群食譜，請檢查網路連線。", "社群還沒載入成功");
            }
          }}
          refreshing={loading}
          ListHeaderComponent={
            <View style={styles.feedHeader}>
              <SearchBar value={searchText} onChangeText={setSearchText} />

              <View style={styles.quickStatsRow}>
                <View style={styles.quickStatCard}>
                  <Text style={styles.quickStatValue}>{recipes.length}</Text>
                  <Text style={styles.quickStatLabel}>社群配方</Text>
                </View>
                <View style={styles.quickStatCard}>
                  <Text style={styles.quickStatValue}>{myShareCount}</Text>
                  <Text style={styles.quickStatLabel}>我的分享</Text>
                </View>
                <View style={styles.quickStatCard}>
                  <Text style={styles.quickStatValue}>{likedCount}</Text>
                  <Text style={styles.quickStatLabel}>我按過讚</Text>
                </View>
              </View>

              <View style={styles.filterGroup}>
                <Text style={styles.filterGroupTitle}>看哪些內容</Text>
                <View style={styles.filterRow}>
                  {(
                    [
                      { key: "all", label: "全部" },
                      { key: "mine", label: "我的分享" },
                      { key: "liked", label: "我按過讚的" },
                    ] as { key: FeedFilter; label: string }[]
                  ).map((filter) => {
                    const isActive = activeFilter === filter.key;
                    return (
                      <TouchableOpacity
                        key={filter.key}
                        style={[
                          styles.filterChip,
                          isActive && styles.filterChipActive,
                        ]}
                        onPress={() => setActiveFilter(filter.key)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            isActive && styles.filterChipTextActive,
                          ]}
                        >
                          {filter.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.filterGroup}>
                <Text style={styles.filterGroupTitle}>排序方式</Text>
                <View style={styles.sortRow}>
                  {(
                    [
                      { key: "latest", label: "最新" },
                      { key: "popular", label: "最熱門" },
                    ] as { key: FeedSort; label: string }[]
                  ).map((sort) => {
                    const isActive = activeSort === sort.key;
                    return (
                      <TouchableOpacity
                        key={sort.key}
                        style={[
                          styles.sortChip,
                          isActive && styles.sortChipActive,
                        ]}
                        onPress={() => setActiveSort(sort.key)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.sortChipText,
                            isActive && styles.sortChipTextActive,
                          ]}
                        >
                          {sort.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {hotTags.length > 0 && (
                <View style={styles.filterGroup}>
                  <Text style={styles.filterGroupTitle}>熱門標籤</Text>
                  <View style={styles.hotTagsRow}>
                    {hotTags.map(([tag, count]) => (
                      <TouchableOpacity
                        key={tag}
                        style={styles.hotTagChip}
                        onPress={() => setSearchText(tag)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.hotTagText}>#{tag}</Text>
                        <Text style={styles.hotTagCount}>{count}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {myShares.length > 0 && (
                <View style={styles.filterGroup}>
                  <Text style={styles.filterGroupTitle}>我的分享置頂</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.spotlightScroll}
                  >
                    {myShares.map((recipe) => (
                      <MyShareSpotlight
                        key={recipe.id}
                        recipe={recipe}
                        onOpen={() => setSelectedRecipe(recipe)}
                        onEdit={() => setEditingRecipe(recipe)}
                      />
                    ))}
                  </ScrollView>
                </View>
              )}

              <View style={styles.highlightsRow}>
                <View style={styles.highlightCard}>
                  <Text style={styles.highlightTitle}>熱門作者</Text>
                  {hotAuthors.length === 0 ? (
                    <Text style={styles.highlightEmpty}>等第一位創作者出現</Text>
                  ) : (
                    hotAuthors.map((author, index) => (
                      <Text key={`${author.name}-${index}`} style={styles.highlightItem}>
                        {index + 1}. {author.name} · {author.likes} 讚
                      </Text>
                    ))
                  )}
                </View>
                <View style={styles.highlightCard}>
                  <Text style={styles.highlightTitle}>本週熱門</Text>
                  {weeklyHot.length === 0 ? (
                    <Text style={styles.highlightEmpty}>本週還沒有人分享新配方</Text>
                  ) : (
                    weeklyHot.map((recipe, index) => (
                      <Text key={`${recipe.id}-${index}`} style={styles.highlightItem}>
                        {index + 1}. {recipe.name}
                      </Text>
                    ))
                  )}
                </View>
              </View>

              <View style={styles.rankSection}>
                <View style={styles.rankHeader}>
                  <Text style={styles.rankTitle}>社群排行榜</Text>
                  <Text style={styles.rankSubtitle}>看看現在社群最有感的內容</Text>
                </View>
                <View style={styles.rankTabs}>
                  {(
                    [
                      { key: "recipes", label: "熱門榜" },
                      { key: "authors", label: "作者榜" },
                      { key: "tags", label: "標籤榜" },
                    ] as { key: RankTab; label: string }[]
                  ).map((tab) => {
                    const isActive = activeRankTab === tab.key;
                    return (
                      <TouchableOpacity
                        key={tab.key}
                        style={[styles.rankTab, isActive && styles.rankTabActive]}
                        onPress={() => setActiveRankTab(tab.key)}
                        activeOpacity={0.85}
                      >
                        <Text
                          style={[
                            styles.rankTabText,
                            isActive && styles.rankTabTextActive,
                          ]}
                        >
                          {tab.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.rankBoard}>
                  {activeRankTab === "recipes" &&
                    (allTimeTopRecipes.length === 0 ? (
                      <Text style={styles.rankEmpty}>還沒有足夠資料可以排行</Text>
                    ) : (
                      allTimeTopRecipes.map((recipe, index) => (
                        <TouchableOpacity
                          key={recipe.id}
                          style={styles.rankRow}
                          onPress={() => setSelectedRecipe(recipe)}
                          activeOpacity={0.82}
                        >
                          <Text style={styles.rankIndex}>{index + 1}</Text>
                          <View style={styles.rankContent}>
                            <Text style={styles.rankPrimary} numberOfLines={1}>
                              {recipe.name}
                            </Text>
                            <Text style={styles.rankSecondary} numberOfLines={1}>
                              {recipe.authorName} · {recipe.method}
                            </Text>
                          </View>
                          <Text style={styles.rankMetric}>❤️ {recipe.likes}</Text>
                        </TouchableOpacity>
                      ))
                    ))}

                  {activeRankTab === "authors" &&
                    (hotAuthors.length === 0 ? (
                      <Text style={styles.rankEmpty}>還沒有作者排行資料</Text>
                    ) : (
                      hotAuthors.map((author, index) => (
                        <View key={`${author.name}-${index}`} style={styles.rankRow}>
                          <Text style={styles.rankIndex}>{index + 1}</Text>
                          <View style={styles.rankContent}>
                            <Text style={styles.rankPrimary}>{author.name}</Text>
                            <Text style={styles.rankSecondary}>
                              {author.shares} 篇分享
                            </Text>
                          </View>
                          <Text style={styles.rankMetric}>❤️ {author.likes}</Text>
                        </View>
                      ))
                    ))}

                  {activeRankTab === "tags" &&
                    (hotTags.length === 0 ? (
                      <Text style={styles.rankEmpty}>還沒有標籤排行資料</Text>
                    ) : (
                      hotTags.map(([tag, count], index) => (
                        <TouchableOpacity
                          key={tag}
                          style={styles.rankRow}
                          onPress={() => setSearchText(tag)}
                          activeOpacity={0.82}
                        >
                          <Text style={styles.rankIndex}>{index + 1}</Text>
                          <View style={styles.rankContent}>
                            <Text style={styles.rankPrimary}>#{tag}</Text>
                            <Text style={styles.rankSecondary}>點一下直接搜尋</Text>
                          </View>
                          <Text style={styles.rankMetric}>{count} 次</Text>
                        </TouchableOpacity>
                      ))
                    ))}
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={
            <EmptyStateCard
              icon={
                recipes.length === 0 ? "🌍" : activeFilter === "mine" ? "📝" : activeFilter === "liked" ? "💛" : "🔎"
              }
              title={
                recipes.length === 0
                  ? "社群還很安靜"
                  : activeFilter === "mine"
                    ? "你還沒有分享過配方"
                    : activeFilter === "liked"
                      ? "你還沒有按過喜歡"
                      : "暫時找不到符合的分享"
              }
              description={
                recipes.length === 0
                  ? "成為第一位分享的人，讓這裡開始有香氣。"
                  : activeFilter === "mine"
                    ? "先到我的食譜挑一杯最拿手的，分享出去會更有成就感。"
                    : activeFilter === "liked"
                      ? "逛逛社群，遇到喜歡的比例和做法就按個讚收藏起來。"
                      : "換個關鍵字、標籤或排序方式，通常很快就能找到想看的配方。"
              }
            />
          }
          renderItem={({ item }) => (
            <CommunityRecipeCard
              recipe={item}
              userId={userId}
              onLike={async (id) => {
                const ok = await onLike(id);
                if (ok) {
                  const target = filteredRecipes.find((recipe) => recipe.id === id);
                  setFeedbackToast({
                    title: "已更新按讚",
                    message: target ? `你剛剛互動的是「${target.name}」` : "社群互動已同步",
                  });
                }
                return ok;
              }}
              onRemove={onRemove}
              onDownload={(recipe) => {
                onDownload(recipe);
                setFeedbackToast({
                  title: "已加入我的食譜",
                  message: recipe.name,
                });
              }}
              onEdit={setEditingRecipe}
              onOpenDetail={setSelectedRecipe}
            />
          )}
        />
      )}

      {loading && (
        <View style={styles.skeletonOverlay}>
          <CommunitySkeletonCard />
          <CommunitySkeletonCard />
          <CommunitySkeletonCard />
        </View>
      )}

      <CreateRecipeModal
        visible={!!editingRecipe}
        editingRecipe={editingRecipe}
        onClose={() => setEditingRecipe(null)}
        onSave={async (recipe) => {
          if (!editingRecipe) return;
          const ok = await onUpdateShare(editingRecipe.id, recipe);
          if (!ok) {
            showErrorAlert("目前無法更新分享內容，請稍後再試。", "更新還沒成功");
            return;
          }
          setFeedbackToast({
            title: "分享已更新",
            message: editingRecipe.name,
          });
          setEditingRecipe(null);
        }}
      />

      <Modal
        visible={!!selectedRecipe}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedRecipe(null)}
      >
        <View
          style={[
            styles.detailBackdrop,
            {
              paddingTop: detailTopPadding,
              paddingBottom: detailBottomPadding,
            },
          ]}
        >
          <View style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <View style={styles.detailHeaderText}>
                <Text style={styles.detailMethod}>{selectedRecipe?.method}</Text>
                <Text style={styles.detailTitle}>{selectedRecipe?.name}</Text>
                <Text style={styles.detailAuthor}>
                  分享者：{selectedRecipe?.authorName}
                </Text>
              </View>
              <Pressable onPress={() => setSelectedRecipe(null)} style={styles.detailCloseBtn}>
                <Text style={styles.detailCloseText}>×</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.detailBody}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.detailHeroCard}>
                <Text style={styles.detailHeroEyebrow}>這杯的核心設定</Text>
                <View style={styles.detailHeroGrid}>
                  <View style={styles.detailHeroCell}>
                    <Text style={styles.detailHeroLabel}>研磨</Text>
                    <Text style={styles.detailHeroValue}>{selectedRecipe?.grind}</Text>
                  </View>
                  <View style={styles.detailHeroCell}>
                    <Text style={styles.detailHeroLabel}>水溫</Text>
                    <Text style={styles.detailHeroValue}>{selectedRecipe?.waterTemp}</Text>
                  </View>
                  <View style={styles.detailHeroCell}>
                    <Text style={styles.detailHeroLabel}>粉水比</Text>
                    <Text style={styles.detailHeroValue}>
                      {selectedRecipe
                        ? `1:${Math.max(
                            1,
                            Math.round(selectedRecipe.baseWaterMl / selectedRecipe.baseCoffeeG)
                          )}`
                        : "-"}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.detailDescription}>
                {selectedRecipe?.description}
              </Text>

              <View style={styles.detailStatsRow}>
                <View style={styles.detailStatBox}>
                  <Text style={styles.detailStatLabel}>難度</Text>
                  <Text style={styles.detailStatValue}>{selectedRecipe?.level}</Text>
                </View>
                <View style={styles.detailStatBox}>
                  <Text style={styles.detailStatLabel}>時間</Text>
                  <Text style={styles.detailStatValue}>{selectedRecipe?.minutes} 分鐘</Text>
                </View>
                <View style={styles.detailStatBox}>
                  <Text style={styles.detailStatLabel}>按讚</Text>
                  <Text style={styles.detailStatValue}>{selectedRecipe?.likes ?? 0}</Text>
                </View>
              </View>

              {selectedRecipe?.tags?.length ? (
                <>
                  <Text style={styles.detailSectionTitle}>風味標籤</Text>
                  <View style={styles.detailTagRow}>
                    {selectedRecipe.tags.map((tag) => (
                      <View key={tag} style={styles.detailTag}>
                        <Text style={styles.detailTagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}

              <Text style={styles.detailSectionTitle}>器材</Text>
              {selectedRecipe?.equipment.map((item, index) => (
                <Text key={`${item}-${index}`} style={styles.detailListText}>
                  • {item}
                </Text>
              ))}

              <Text style={styles.detailSectionTitle}>沖煮步驟</Text>
              {selectedRecipe?.steps.map((step, index) => (
                <Text key={`${step}-${index}`} style={styles.detailListText}>
                  {index + 1}. {step}
                </Text>
              ))}

              <Text style={styles.detailSectionTitle}>Barista 提示</Text>
              <Text style={styles.detailDescription}>{selectedRecipe?.tips}</Text>
            </ScrollView>

            <View style={styles.detailActions}>
              <TouchableOpacity
                style={styles.detailGhostBtn}
                onPress={() => {
                  if (!selectedRecipe) return;
                  onDownload(selectedRecipe);
                  setFeedbackToast({
                    title: "已加入我的食譜",
                    message: selectedRecipe.name,
                  });
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.detailGhostText}>加入我的食譜</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.detailPrimaryBtn}
                onPress={async () => {
                  if (!selectedRecipe) return;
                  const ok = await onLike(selectedRecipe.id);
                  if (!ok) {
                    showErrorAlert("按讚失敗，請稍後再試。", "這次還沒按成功");
                    return;
                  }
                  setFeedbackToast({
                    title: "已更新按讚",
                    message: selectedRecipe.name,
                  });
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.detailPrimaryText}>按讚支持</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {feedbackToast && (
        <AppToast
          title={feedbackToast.title}
          message={feedbackToast.message}
          actionLabel="知道了"
          onAction={() => setFeedbackToast(null)}
          bottom={floatingToastBottom}
        />
      )}
    </View>
  );
};

// ─── 樣式 ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2b1e18",
  },

  // ── 暱稱設定 ──
  nicknameCard: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    minHeight: 500,
  },
  nicknameCardCompact: {
    paddingHorizontal: 20,
    minHeight: 420,
  },
  nicknameScrollContent: {
    flexGrow: 1,
  },
  nicknameTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#f5e6d3",
    marginBottom: 10,
    textAlign: "center",
  },
  nicknameSubtitle: {
    fontSize: 14,
    color: "#c4a882",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },
  nicknameInput: {
    width: "100%",
    backgroundColor: "#3d2b20",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#f5e6d3",
    borderWidth: 1,
    borderColor: "#5a3e2f",
    marginBottom: 16,
  },
  nicknameConfirmButton: {
    width: "100%",
    backgroundColor: "#8a4b2f",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  nicknameConfirmButtonDisabled: {
    backgroundColor: "#5a3e2f",
    opacity: 0.6,
  },
  nicknameConfirmText: {
    color: "#fff5ee",
    fontSize: 16,
    fontWeight: "600",
  },

  // ── Header ──
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#3d2b20",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f5e6d3",
  },
  refreshButton: {
    backgroundColor: "#3d2b20",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#5a3e2f",
  },
  refreshButtonText: {
    color: "#c4a882",
    fontSize: 13,
    fontWeight: "500",
  },

  // ── 載入中 ──
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#c4a882",
    fontSize: 16,
  },

  // ── 列表 ──
  scrollContent: {
    padding: 12,
    gap: 12,
  },
  feedHeader: {
    gap: 12,
    marginBottom: 4,
  },
  quickStatsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 4,
  },
  quickStatCard: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 94,
    backgroundColor: "#3d2b20",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: "#5a3e2f",
  },
  quickStatValue: {
    color: "#f0b172",
    fontSize: 22,
    fontWeight: "800",
  },
  quickStatLabel: {
    color: "#cdb5a5",
    fontSize: 12,
    fontWeight: "600",
  },
  filterGroup: {
    gap: 8,
    paddingHorizontal: 4,
  },
  filterGroupTitle: {
    color: "#c4a882",
    fontSize: 13,
    fontWeight: "700",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterChip: {
    backgroundColor: "#2f221b",
    borderWidth: 1,
    borderColor: "#5a3e2f",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  filterChipActive: {
    backgroundColor: "#f0b172",
    borderColor: "#f0b172",
  },
  filterChipText: {
    color: "#d9c0af",
    fontSize: 13,
    fontWeight: "700",
  },
  filterChipTextActive: {
    color: "#3d2415",
  },
  sortRow: {
    flexDirection: "row",
    gap: 8,
  },
  sortChip: {
    backgroundColor: "#4a3327",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  sortChipActive: {
    backgroundColor: "#8a4b2f",
  },
  sortChipText: {
    color: "#e7d1c2",
    fontSize: 13,
    fontWeight: "700",
  },
  sortChipTextActive: {
    color: "#fff5ee",
  },
  emptyContainer: {
    marginTop: 60,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyText: {
    color: "#cdb5a5",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },

  // ── 食譜卡片 ──
  card: {
    backgroundColor: "#fff5ee",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  methodBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  methodBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  timeText: {
    fontSize: 12,
    color: "#8b7060",
  },
  recipeName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2b1e18",
    marginBottom: 4,
  },
  authorText: {
    fontSize: 13,
    color: "#6b4a37",
    fontStyle: "italic",
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 13,
    color: "#7a6255",
    lineHeight: 20,
    marginBottom: 10,
  },

  // ── 標籤列 ──
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 14,
  },
  infoBadge: {
    backgroundColor: "#e8d5c4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },
  infoBadgeText: {
    fontSize: 12,
    color: "#5a3e2f",
    fontWeight: "600",
  },
  tagBadge: {
    backgroundColor: "#f5e6d3",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#d4b896",
  },
  tagBadgeText: {
    fontSize: 12,
    color: "#7a5c3e",
  },

  // ── 操作區 ──
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "#ead5c0",
    paddingTop: 12,
  },
  cardActionsWrap: {
    flexWrap: "wrap",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  actionIcon: {
    fontSize: 18,
  },
  likedIcon: {
    fontSize: 18,
  },
  actionText: {
    fontSize: 14,
    color: "#6b4a37",
    fontWeight: "500",
  },
  likedText: {
    color: "#e74c3c",
    fontWeight: "600",
  },
  downloadButton: {
    backgroundColor: "#8a4b2f",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
    marginLeft: "auto",
  },
  downloadButtonCompact: {
    marginLeft: 0,
    flexGrow: 1,
  },
  downloadIcon: {
    fontSize: 14,
  },
  downloadText: {
    color: "#fff5ee",
    fontSize: 13,
    fontWeight: "600",
  },
  deleteIcon: {
    fontSize: 18,
  },
  editIcon: {
    fontSize: 18,
  },
  hotTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  hotTagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#3d2b20",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#5a3e2f",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  hotTagText: {
    color: "#f4d8c3",
    fontSize: 13,
    fontWeight: "700",
  },
  hotTagCount: {
    color: "#f0b172",
    fontSize: 12,
    fontWeight: "800",
  },
  rankSection: {
    gap: 10,
    paddingHorizontal: 4,
  },
  rankHeader: {
    gap: 4,
  },
  rankTitle: {
    color: "#fff5ee",
    fontSize: 18,
    fontWeight: "900",
  },
  rankSubtitle: {
    color: "#ccb2a1",
    fontSize: 13,
  },
  rankTabs: {
    flexDirection: "row",
    gap: 8,
  },
  rankTab: {
    backgroundColor: "#3d2b20",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#5a3e2f",
  },
  rankTabActive: {
    backgroundColor: "#f0b172",
    borderColor: "#f0b172",
  },
  rankTabText: {
    color: "#e8d1c3",
    fontSize: 13,
    fontWeight: "800",
  },
  rankTabTextActive: {
    color: "#3d2415",
  },
  rankBoard: {
    backgroundColor: "#fff1e7",
    borderRadius: 18,
    padding: 10,
    gap: 6,
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "#fff8f3",
  },
  rankIndex: {
    width: 22,
    color: "#c97a2f",
    fontSize: 16,
    fontWeight: "900",
    textAlign: "center",
  },
  rankContent: {
    flex: 1,
    gap: 2,
  },
  rankPrimary: {
    color: "#2b1e18",
    fontSize: 14,
    fontWeight: "800",
  },
  rankSecondary: {
    color: "#7a5c3e",
    fontSize: 12,
  },
  rankMetric: {
    color: "#8a4b2f",
    fontSize: 12,
    fontWeight: "800",
  },
  rankEmpty: {
    color: "#8a6a58",
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 18,
  },
  spotlightScroll: {
    gap: 10,
    paddingRight: 8,
  },
  spotlightCard: {
    width: 220,
    backgroundColor: "#fff1e7",
    borderRadius: 16,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: "#efcfb6",
  },
  spotlightHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  spotlightMethod: {
    color: "#9a6d4f",
    fontSize: 12,
    fontWeight: "800",
  },
  spotlightMeta: {
    color: "#7a5c3e",
    fontSize: 12,
    fontWeight: "700",
  },
  spotlightTitle: {
    color: "#2b1e18",
    fontSize: 16,
    fontWeight: "800",
  },
  spotlightBody: {
    color: "#6b4a37",
    fontSize: 13,
    lineHeight: 19,
  },
  spotlightActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  spotlightGhostBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d9b89f",
    alignItems: "center",
    justifyContent: "center",
  },
  spotlightGhostText: {
    color: "#7a5c3e",
    fontSize: 13,
    fontWeight: "700",
  },
  spotlightPrimaryBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 12,
    backgroundColor: "#8a4b2f",
    alignItems: "center",
    justifyContent: "center",
  },
  spotlightPrimaryText: {
    color: "#fff5ee",
    fontSize: 13,
    fontWeight: "700",
  },
  highlightsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingHorizontal: 4,
  },
  highlightCard: {
    flexGrow: 1,
    flexBasis: "48%",
    minWidth: 150,
    backgroundColor: "#3d2b20",
    borderWidth: 1,
    borderColor: "#5a3e2f",
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  highlightTitle: {
    color: "#f0b172",
    fontSize: 14,
    fontWeight: "800",
  },
  highlightItem: {
    color: "#f4d8c3",
    fontSize: 13,
    lineHeight: 20,
  },
  highlightEmpty: {
    color: "#c7aa97",
    fontSize: 13,
    lineHeight: 20,
  },
  detailText: {
    color: "#6b4a37",
    fontSize: 13,
    fontWeight: "700",
  },
  detailBackdrop: {
    flex: 1,
    backgroundColor: "rgba(18, 10, 7, 0.72)",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 24,
  },
  detailCard: {
    backgroundColor: "#fff8f3",
    borderRadius: 22,
    maxHeight: "88%",
    overflow: "hidden",
  },
  detailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f0dfd2",
  },
  detailHeaderText: {
    flex: 1,
    marginRight: 12,
    gap: 4,
  },
  detailMethod: {
    color: "#9a6d4f",
    fontSize: 12,
    fontWeight: "800",
  },
  detailTitle: {
    color: "#2b1e18",
    fontSize: 24,
    fontWeight: "900",
  },
  detailAuthor: {
    color: "#7a5c3e",
    fontSize: 13,
  },
  detailCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0dfd2",
    alignItems: "center",
    justifyContent: "center",
  },
  detailCloseText: {
    color: "#8a4b2f",
    fontSize: 24,
    lineHeight: 26,
  },
  detailBody: {
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  detailDescription: {
    color: "#5d3f31",
    fontSize: 14,
    lineHeight: 22,
  },
  detailHeroCard: {
    backgroundColor: "#fff0e2",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    gap: 10,
  },
  detailHeroEyebrow: {
    color: "#9a6d4f",
    fontSize: 12,
    fontWeight: "800",
  },
  detailHeroGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  detailHeroCell: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 88,
    backgroundColor: "#fff8f3",
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  detailHeroLabel: {
    color: "#9a6d4f",
    fontSize: 11,
    fontWeight: "700",
  },
  detailHeroValue: {
    color: "#3d2415",
    fontSize: 13,
    fontWeight: "800",
  },
  detailStatsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
    marginBottom: 8,
  },
  detailStatBox: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 90,
    backgroundColor: "#fff0e2",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  detailStatLabel: {
    color: "#9a6d4f",
    fontSize: 12,
    fontWeight: "700",
  },
  detailStatValue: {
    color: "#3d2415",
    fontSize: 16,
    fontWeight: "800",
  },
  detailSectionTitle: {
    color: "#8a4b2f",
    fontSize: 14,
    fontWeight: "800",
    marginTop: 16,
    marginBottom: 8,
  },
  detailTagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  detailTag: {
    backgroundColor: "#f5e6d3",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  detailTagText: {
    color: "#7a5c3e",
    fontSize: 12,
    fontWeight: "700",
  },
  detailListText: {
    color: "#5d3f31",
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 6,
  },
  detailActions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0dfd2",
  },
  detailGhostBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: "#ead8ca",
    alignItems: "center",
    justifyContent: "center",
  },
  detailGhostText: {
    color: "#6b4a37",
    fontSize: 14,
    fontWeight: "800",
  },
  detailPrimaryBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: "#8a4b2f",
    alignItems: "center",
    justifyContent: "center",
  },
  detailPrimaryText: {
    color: "#fff5ee",
    fontSize: 14,
    fontWeight: "800",
  },
  skeletonOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#2b1e18",
    padding: 12,
    gap: 12,
  },
  skeletonCard: {
    backgroundColor: "#fff1e7",
    opacity: 0.78,
  },
  skeletonHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  skeletonBlock: {
    backgroundColor: "#ead4c1",
    borderRadius: 8,
  },
  skeletonBadge: {
    width: 72,
    height: 24,
  },
  skeletonTime: {
    width: 64,
    height: 18,
  },
  skeletonTitle: {
    marginTop: 14,
    width: "72%",
    height: 24,
  },
  skeletonSubtitle: {
    marginTop: 10,
    width: "38%",
    height: 18,
  },
  skeletonBody: {
    marginTop: 12,
    width: "96%",
    height: 44,
  },
  skeletonTagsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  skeletonTag: {
    width: 56,
    height: 24,
  },
});

export default CommunityScreen;
