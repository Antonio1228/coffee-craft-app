import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  BackHandler,
  FlatList,
  PixelRatio,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

// 組件 imports
import { AchievementScreen } from "./src/components/AchievementScreen";
import { AddBrewEntryModal } from "./src/components/AddBrewEntryModal";
import { AppLaunchScreen } from "./src/components/AppLaunchScreen";
import { AppToast } from "./src/components/AppToast";
import { BrewLogScreen } from "./src/components/BrewLogScreen";
import { CommunityScreen } from "./src/components/CommunityScreen";
import { CreateRecipeModal } from "./src/components/CreateRecipeModal";
import { EmptyStateCard } from "./src/components/EmptyStateCard";
import { FilterChips } from "./src/components/FilterChips";
import { ProgressCard } from "./src/components/ProgressCard";
import { RecipeCard } from "./src/components/RecipeCard";
import { RecipeModal } from "./src/components/RecipeModal";
import { SearchBar } from "./src/components/SearchBar";

// Hooks & Data imports
import { METHOD_FILTERS, RECIPES } from "./src/data/recipes";
import { useAchievements } from "./src/hooks/useAchievements";
import { useBrewLog } from "./src/hooks/useBrewLog";
import { useCommunity } from "./src/hooks/useCommunity";
import { useCustomRecipes } from "./src/hooks/useCustomRecipes";
import { useStorage } from "./src/hooks/useStorage";
import { showErrorAlert, showInfoAlert } from "./src/lib/feedback";
import {
  getListBottomPadding,
  getTabBarBottomInset,
  getTabBarHeight,
} from "./src/lib/safeArea";
import { CommunityRecipe } from "./src/services/communityService";
import { MethodFilter, Recipe } from "./src/types";

type TabType = "home" | "community" | "my-recipes" | "log" | "achievements";
type MyRecipesFilter = "全部" | "收藏中" | "已學會";

export default function App() {
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const numColumns = screenWidth >= 1024 ? 3 : screenWidth >= 768 ? 2 : 1;
  const fontScale = PixelRatio.getFontScale();
  const isCompactTabBar = screenWidth < 375 || fontScale > 1.1;
  const tabBarBottomInset = getTabBarBottomInset(insets.bottom, isCompactTabBar);
  const tabBarHeight = getTabBarHeight(insets.bottom, isCompactTabBar);
  const listBottomPadding = getListBottomPadding(insets.bottom);

  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [showLaunchScreen, setShowLaunchScreen] = useState(true);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favoriteToast, setFavoriteToast] = useState<{
    recipeName: string;
    added: boolean;
  } | null>(null);
  const [shareToast, setShareToast] = useState<{
    recipeName: string;
  } | null>(null);
  const [brewToast, setBrewToast] = useState<{
    recipeName: string;
    rating: number;
  } | null>(null);

  // Home tab state
  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState<MethodFilter>("全部");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [myRecipesSearch, setMyRecipesSearch] = useState("");
  const [myRecipesFilter, setMyRecipesFilter] = useState<MyRecipesFilter>("全部");

  // Create recipe modal
  const [showCreate, setShowCreate] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  // Brew log modal
  const [showBrewLog, setShowBrewLog] = useState(false);
  const [brewLogRecipe, setBrewLogRecipe] = useState<Recipe | null>(null);

  // Hooks
  const {
    favorites,
    learned,
    notes,
    toggleFavorite,
    toggleLearned,
    setNote,
    removeRecipeArtifacts,
    isReady: storageReady,
  } =
    useStorage();
  const {
    customRecipes,
    addRecipe,
    deleteRecipe,
    updateRecipe,
    isReady: customRecipesReady,
  } =
    useCustomRecipes();
  const {
    entries: brewEntries,
    addEntry: addBrewEntry,
    deleteEntry: deleteBrewEntry,
    stats: brewStats,
    isReady: brewLogReady,
  } =
    useBrewLog();
  const {
    recipes: communityRecipes,
    loading: communityLoading,
    userId,
    userName,
    userNameSet,
    isReady: communityReady,
    refresh: refreshCommunity,
    saveUserName,
    share: shareRecipe,
    like,
    remove: removeShared,
    updateShare,
  } = useCommunity();

  const appDataReady =
    storageReady && customRecipesReady && brewLogReady && communityReady;

  useEffect(() => {
    if (!appDataReady) return;
    const timer = setTimeout(() => setShowLaunchScreen(false), 900);
    return () => clearTimeout(timer);
  }, [appDataReady]);

  useEffect(() => {
    if (!favoriteToast) return;
    const timer = setTimeout(() => setFavoriteToast(null), 2400);
    return () => clearTimeout(timer);
  }, [favoriteToast]);

  useEffect(() => {
    if (!shareToast) return;
    const timer = setTimeout(() => setShareToast(null), 2600);
    return () => clearTimeout(timer);
  }, [shareToast]);

  useEffect(() => {
    if (!brewToast) return;
    const timer = setTimeout(() => setBrewToast(null), 2600);
    return () => clearTimeout(timer);
  }, [brewToast]);

  // 計算已學會的方法種類（用於成就系統）
  const learnedMethods = useMemo(() => {
    const allRecipes = [...RECIPES, ...customRecipes];
    const methods = new Set<string>();
    for (const r of allRecipes) {
      if (learned.includes(r.id)) methods.add(r.method);
    }
    return Array.from(methods);
  }, [learned, customRecipes]);

  // 社群分享次數（簡化：用 communityRecipes 中自己的數量）
  const communityShareCount = useMemo(
    () => communityRecipes.filter((r) => r.isOwn).length,
    [communityRecipes]
  );

  const officialRecipeIds = useMemo(
    () => new Set(RECIPES.map((recipe) => recipe.id)),
    []
  );
  const officialLearnedCount = useMemo(
    () => learned.filter((id) => officialRecipeIds.has(id)).length,
    [learned, officialRecipeIds]
  );

  // 成就系統
  const achievements = useAchievements({
    learnedCount: learned.length,
    officialLearnedCount,
    officialTotalRecipes: RECIPES.length,
    customRecipesCount: customRecipes.length,
    brewLogCount: brewEntries.length,
    communityShareCount,
    favoritesCount: favorites.length,
    learnedMethods,
  });

  const nextAchievement = useMemo(
    () =>
      achievements
        .filter((achievement) => !achievement.unlocked)
        .sort(
          (a, b) => a.remaining - b.remaining || b.progress - a.progress
        )[0] ?? null,
    [achievements]
  );

  // Android 返回鍵處理
  useEffect(() => {
    const backAction = () => {
      if (activeTab !== "home") {
        setActiveTab("home");
        return true; // 攔截返回鍵，切回首頁
      }
      return false; // 在首頁時走系統預設行為（退出 App）
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [activeTab]);

  // Home tab: 只顯示官方食譜
  const filteredRecipes = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    return RECIPES.filter((recipe) => {
      const passFavorites = !showFavoritesOnly || favorites.includes(recipe.id);
      const passMethod =
        activeFilter === "全部" || recipe.method === activeFilter;
      const passKeyword =
        keyword.length === 0 ||
        recipe.name.toLowerCase().includes(keyword) ||
        recipe.tags.join(" ").toLowerCase().includes(keyword) ||
        recipe.description.toLowerCase().includes(keyword);
      return passFavorites && passMethod && passKeyword;
    });
  }, [activeFilter, favorites, searchText, showFavoritesOnly]);

  const filteredCustomRecipes = useMemo(() => {
    const keyword = myRecipesSearch.trim().toLowerCase();
    return customRecipes.filter((recipe) => {
      const passFilter =
        myRecipesFilter === "全部" ||
        (myRecipesFilter === "收藏中" && favorites.includes(recipe.id)) ||
        (myRecipesFilter === "已學會" && learned.includes(recipe.id));
      const passKeyword =
        keyword.length === 0 ||
        recipe.name.toLowerCase().includes(keyword) ||
        recipe.method.toLowerCase().includes(keyword) ||
        recipe.tags.join(" ").toLowerCase().includes(keyword) ||
        recipe.description.toLowerCase().includes(keyword);
      return passFilter && passKeyword;
    });
  }, [customRecipes, favorites, learned, myRecipesFilter, myRecipesSearch]);

  // 從社群下載食譜到自訂食譜
  const handleDownloadCommunityRecipe = async (communityRecipe: CommunityRecipe) => {
    // 防呆：檢查是否已下載過（用原始食譜名稱 + 作者比對）
    const alreadyExists = customRecipes.some(
      (r) => r.name === communityRecipe.name && r.description === communityRecipe.description
    );
    if (alreadyExists) {
      showInfoAlert("這個食譜已經在你的食譜庫裡了。", "你已經收藏過這杯");
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, authorName, authorId, sharedAt, likes, likedBy, downloads, isOwn, ...recipeData } =
      communityRecipe;
    addRecipe(recipeData);

    // 更新下載計數
    try {
      const { incrementDownload } = await import("./src/services/communityService");
      await incrementDownload(communityRecipe.id, userId);
    } catch {
      // 下載計數失敗不影響主功能
    }

    showInfoAlert(`「${communityRecipe.name}」已加入你的食譜。`, "已加入我的食譜");
  };

  const handleOpenAchievementPath = (achievement: (typeof achievements)[number]) => {
    const action = achievement.action;
    if (!action) return;

    if (action.tab === "home") {
      setActiveTab("home");
      if (action.filter) {
        setActiveFilter(action.filter as MethodFilter);
      } else {
        setActiveFilter("全部");
      }
      return;
    }

    setActiveTab(action.tab);
  };

  const handleToggleFavorite = (recipe: Recipe) => {
    const willAdd = !favorites.includes(recipe.id);
    toggleFavorite(recipe.id);
    setFavoriteToast({
      recipeName: recipe.name,
      added: willAdd,
    });
    if (!willAdd && showFavoritesOnly) {
      setShowFavoritesOnly(false);
    }
  };

  const handleDeleteCustomRecipe = (recipe: Recipe) => {
    deleteRecipe(recipe.id);
    removeRecipeArtifacts(recipe.id);
  };

  if (showLaunchScreen) {
    return <AppLaunchScreen />;
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <StatusBar style="light" />

      {/* ===== HOME TAB ===== */}
      {activeTab === "home" && (
        <FlatList
          key={`recipes-${numColumns}`}
          numColumns={numColumns}
          data={filteredRecipes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: listBottomPadding },
          ]}
          columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
          renderItem={({ item: recipe }) => (
            <RecipeCard
              style={numColumns > 1 ? { flex: 1, marginHorizontal: 0 } : undefined}
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              isLearned={learned.includes(recipe.id)}
              onPressTutorial={() => setSelectedRecipe(recipe)}
              onToggleFavorite={() => handleToggleFavorite(recipe)}
              onToggleLearned={() => toggleLearned(recipe.id)}
            />
          )}
          ListHeaderComponent={
            <View>
              <View style={styles.header}>
                <View style={styles.headerTextBlock}>
                  <Text style={styles.title}>Coffee Craft</Text>
                  <Text style={styles.subtitle}>手把手學會各種咖啡做法</Text>
                </View>
                <View style={styles.headerBadge}>
                  <Text style={styles.headerBadgeText}>{RECIPES.length} 種</Text>
                  <Text style={styles.headerBadgeLabel}>食譜</Text>
                </View>
              </View>
              <ProgressCard
                learned={officialLearnedCount}
                total={RECIPES.length}
                favoritesCount={favorites.length}
                nextAchievementTitle={nextAchievement?.title}
                nextAchievementHint={nextAchievement?.hint}
                nextAchievementRemaining={nextAchievement?.remaining}
              />
              <SearchBar value={searchText} onChangeText={setSearchText} />
              <View style={styles.quickFiltersRow}>
                <Pressable
                  style={[
                    styles.quickFilterChip,
                    showFavoritesOnly && styles.quickFilterChipActive,
                  ]}
                  onPress={() => setShowFavoritesOnly((prev) => !prev)}
                >
                  <Text
                    style={[
                      styles.quickFilterText,
                      showFavoritesOnly && styles.quickFilterTextActive,
                    ]}
                  >
                    {showFavoritesOnly ? "★ 只看收藏中" : "☆ 看看收藏"}
                  </Text>
                </Pressable>
                {showFavoritesOnly && (
                  <Pressable
                    style={styles.quickFilterGhost}
                    onPress={() => setShowFavoritesOnly(false)}
                  >
                    <Text style={styles.quickFilterGhostText}>清除</Text>
                  </Pressable>
                )}
              </View>
              <FilterChips
                filters={METHOD_FILTERS}
                active={activeFilter}
                onSelect={(f) => setActiveFilter(f as MethodFilter)}
              />
            </View>
          }
          ListEmptyComponent={
            <EmptyStateCard
              icon={showFavoritesOnly ? "⭐" : "🔎"}
              title={showFavoritesOnly ? "還沒有收藏的食譜" : "暫時找不到這杯"}
              description={
                showFavoritesOnly
                  ? "先把喜歡的配方收進收藏，之後回來挑杯想喝的就很快。"
                  : "換個關鍵字、標籤或沖煮方法試試看。"
              }
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ===== COMMUNITY TAB ===== */}
      {activeTab === "community" && (
        <CommunityScreen
          userId={userId}
          userName={userName}
          userNameSet={userNameSet}
          recipes={communityRecipes}
          loading={communityLoading}
          onRefresh={refreshCommunity}
          onLike={like}
          onRemove={removeShared}
          onDownload={handleDownloadCommunityRecipe}
          onSaveUserName={saveUserName}
          onUpdateShare={updateShare}
        />
      )}

      {/* ===== MY RECIPES TAB ===== */}
      {activeTab === "my-recipes" && (
        <View style={styles.myRecipesContainer}>
          <FlatList
            data={filteredCustomRecipes}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: listBottomPadding },
            ]}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={styles.myRecipesHeaderStack}>
                <View
                  style={[
                    styles.myHeader,
                    isCompactTabBar && styles.myHeaderCompact,
                  ]}
                >
                  <Text style={styles.title}>📖 我的食譜</Text>
                  <Pressable
                    style={styles.addButton}
                    onPress={() => {
                      setEditingRecipe(null);
                      setShowCreate(true);
                    }}
                  >
                    <Text style={styles.addButtonText}>＋ 新增</Text>
                  </Pressable>
                </View>

                <View style={styles.mySummaryRow}>
                  <View style={styles.mySummaryCard}>
                    <Text style={styles.mySummaryValue}>{customRecipes.length}</Text>
                    <Text style={styles.mySummaryLabel}>自訂食譜</Text>
                  </View>
                  <View style={styles.mySummaryCard}>
                    <Text style={styles.mySummaryValue}>
                      {customRecipes.filter((recipe) => favorites.includes(recipe.id)).length}
                    </Text>
                    <Text style={styles.mySummaryLabel}>收藏中</Text>
                  </View>
                  <View style={styles.mySummaryCard}>
                    <Text style={styles.mySummaryValue}>
                      {customRecipes.filter((recipe) => learned.includes(recipe.id)).length}
                    </Text>
                    <Text style={styles.mySummaryLabel}>已學會</Text>
                  </View>
                </View>

                <SearchBar
                  value={myRecipesSearch}
                  onChangeText={setMyRecipesSearch}
                />

                <View style={styles.quickFiltersRow}>
                  {(["全部", "收藏中", "已學會"] as MyRecipesFilter[]).map((filter) => {
                    const active = myRecipesFilter === filter;
                    return (
                      <Pressable
                        key={filter}
                        style={[
                          styles.quickFilterChip,
                          active && styles.quickFilterChipActive,
                        ]}
                        onPress={() => setMyRecipesFilter(filter)}
                      >
                        <Text
                          style={[
                            styles.quickFilterText,
                            active && styles.quickFilterTextActive,
                          ]}
                        >
                          {filter}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            }
            ListEmptyComponent={
              <EmptyStateCard
                icon={customRecipes.length === 0 ? "📝" : "🗂️"}
                title={customRecipes.length === 0 ? "還沒有自己的配方" : "這個條件下還沒有配方"}
                description={
                  customRecipes.length === 0
                    ? "點右上角「＋ 新增」，把你喜歡的比例和步驟存成自己的拿手杯。"
                    : "換個搜尋字，或改看收藏中 / 已學會，通常很快就能找到。"
                }
              />
            }
            renderItem={({ item: recipe }) => (
              <RecipeCard
                recipe={recipe}
                isFavorite={favorites.includes(recipe.id)}
                isLearned={learned.includes(recipe.id)}
                onPressTutorial={() => setSelectedRecipe(recipe)}
                onToggleFavorite={() => handleToggleFavorite(recipe)}
                onToggleLearned={() => toggleLearned(recipe.id)}
                onEdit={() => {
                  setEditingRecipe(recipe);
                  setShowCreate(true);
                }}
                onDelete={() => handleDeleteCustomRecipe(recipe)}
                onShare={async () => {
                  const ok = await shareRecipe(recipe);
                  if (!ok) {
                    const message = userNameSet
                      ? "目前無法分享，請稍後再試或重新整理社群。"
                      : "請先前往「咖啡社群」分頁設定你的暱稱，才能分享食譜。";
                    showErrorAlert(message, "這次還不能分享");
                  } else {
                    setShareToast({ recipeName: recipe.name });
                  }
                }}
                isCustom={true}
                canShare={userNameSet}
              />
            )}
          />
        </View>
      )}

      {/* ===== BREW LOG TAB ===== */}
      {activeTab === "log" && (
        <BrewLogScreen
          entries={brewEntries}
          stats={brewStats}
          onDelete={deleteBrewEntry}
          onAddNew={() => {
            setBrewLogRecipe(null);
            setShowBrewLog(true);
          }}
        />
      )}

      {/* ===== ACHIEVEMENTS TAB ===== */}
      {activeTab === "achievements" && (
        <AchievementScreen
          achievements={achievements}
          onOpenAchievementPath={handleOpenAchievementPath}
        />
      )}

      {/* ===== 底部 Tab Bar ===== */}
      <View
        style={[
          styles.tabBar,
          isCompactTabBar ? styles.tabBarCompact : styles.tabBarRegular,
          { paddingBottom: tabBarBottomInset },
        ]}
        accessibilityRole="tablist"
      >
        {(
          [
            { key: "home", label: "食譜庫", icon: "☕" },
            { key: "community", label: "社群", icon: "🌐" },
            { key: "my-recipes", label: "我的", icon: "📖" },
            { key: "log", label: "日記", icon: "📊" },
            { key: "achievements", label: "成就", icon: "🏅" },
          ] as { key: TabType; label: string; icon: string }[]
        ).map((tab) => (
          <Pressable
            key={tab.key}
            style={styles.tabItem}
            onPress={() => {
              setActiveTab(tab.key);
              if (tab.key === "community") refreshCommunity().catch(console.error);
            }}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: activeTab === tab.key }}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            {!isCompactTabBar && (
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === tab.key && styles.tabLabelActive,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            )}
            {activeTab === tab.key && <View style={styles.tabIndicator} />}
          </Pressable>
        ))}
      </View>

      {/* ===== Modals ===== */}
      <RecipeModal
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        note={selectedRecipe ? (notes[selectedRecipe.id] ?? "") : ""}
        onNoteChange={(text) =>
          selectedRecipe && setNote(selectedRecipe.id, text)
        }
      />
      <CreateRecipeModal
        visible={showCreate}
        onClose={() => {
          setShowCreate(false);
          setEditingRecipe(null);
        }}
        onSave={(recipeData) => {
          if (editingRecipe) {
            updateRecipe(editingRecipe.id, recipeData);
          } else {
            addRecipe(recipeData);
          }
          setShowCreate(false);
          setEditingRecipe(null);
        }}
        editingRecipe={editingRecipe}
      />
      <AddBrewEntryModal
        visible={showBrewLog}
        onClose={() => {
          setShowBrewLog(false);
          setBrewLogRecipe(null);
        }}
        onSave={(entry) => {
          addBrewEntry(entry);
          setBrewToast({
            recipeName: entry.recipeName,
            rating: entry.rating,
          });
        }}
        recipe={brewLogRecipe}
      />

      {favoriteToast && (
        <AppToast
          title={favoriteToast.added ? "已加入收藏" : "已取消收藏"}
          message={favoriteToast.recipeName}
          actionLabel={favoriteToast.added ? "只看收藏" : undefined}
          onAction={
            favoriteToast.added
              ? () => {
                  setShowFavoritesOnly(true);
                  setFavoriteToast(null);
                }
              : undefined
          }
          bottom={tabBarHeight + 12}
        />
      )}

      {shareToast && (
        <AppToast
          title="已分享到社群"
          message={shareToast.recipeName}
          actionLabel="去看看"
          onAction={() => {
            setActiveTab("community");
            setShareToast(null);
            refreshCommunity().catch(console.error);
          }}
          variant="warm"
          bottom={tabBarHeight + 12}
        />
      )}

      {brewToast && (
        <AppToast
          title="已寫進沖煮日記"
          message={`${brewToast.recipeName} · ${"★".repeat(brewToast.rating)}`}
          actionLabel="去回顧"
          onAction={() => {
            setActiveTab("log");
            setBrewToast(null);
          }}
          variant="warm"
          bottom={tabBarHeight + 12}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#2b1e18",
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  headerTextBlock: {
    flex: 1,
    marginRight: 8,
  },
  headerBadge: {
    backgroundColor: "#4a3127",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
  },
  headerBadgeText: {
    color: "#e9a96c",
    fontSize: 16,
    fontWeight: "800",
  },
  headerBadgeLabel: {
    color: "#9f8f84",
    fontSize: 11,
  },
  myRecipesContainer: {
    flex: 1,
    paddingHorizontal: 14,
  },
  myRecipesHeaderStack: {
    gap: 10,
  },
  myHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 14,
    paddingBottom: 8,
  },
  mySummaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingHorizontal: 2,
  },
  mySummaryCard: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 100,
    backgroundColor: "#4b2f23",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 4,
  },
  mySummaryValue: {
    color: "#f0b172",
    fontSize: 24,
    fontWeight: "900",
  },
  mySummaryLabel: {
    color: "#e7cdbd",
    fontSize: 12,
    fontWeight: "700",
  },
  myHeaderCompact: {
    flexWrap: "wrap",
    gap: 10,
  },
  title: {
    color: "#fff1e6",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: 0,
    flexShrink: 1,
  },
  subtitle: {
    color: "#c4a898",
    marginTop: 2,
    fontSize: 13,
  },
  addButton: {
    backgroundColor: "#8a4b2f",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  listContent: {
    gap: 10,
    paddingHorizontal: 2,
  },
  quickFiltersRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  quickFilterChip: {
    backgroundColor: "#4b2f23",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#6b4a37",
  },
  quickFilterChipActive: {
    backgroundColor: "#f0b172",
    borderColor: "#f0b172",
  },
  quickFilterText: {
    color: "#f6dfcf",
    fontSize: 13,
    fontWeight: "700",
  },
  quickFilterTextActive: {
    color: "#3d2415",
  },
  quickFilterGhost: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  quickFilterGhostText: {
    color: "#d7b59b",
    fontSize: 13,
    fontWeight: "700",
  },
  // Tab Bar — 5 tabs
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#1e1410",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#3d2a1e",
  },
  tabBarRegular: {
    paddingTop: 8,
  },
  tabBarCompact: {
    paddingTop: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    minHeight: 56,
    position: "relative",
  },
  tabIcon: {
    fontSize: 22,
    marginBottom: 2,
  },
  tabLabel: {
    color: "#7a5a48",
    fontSize: 10,
    fontWeight: "600",
  },
  tabLabelActive: {
    color: "#e9a96c",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 4,
    width: 20,
    height: 2,
    backgroundColor: "#e9a96c",
    borderRadius: 999,
  },
  gridRow: {
    gap: 10,
  },
});
