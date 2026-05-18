import { Recipe } from "../types";
import { hasValidSupabaseConfig, supabase } from "../lib/supabase";
import * as Crypto from "expo-crypto";

// ─── 型別定義 ─────────────────────────────────────────────────────────────────

export type CommunityRecipe = Recipe & {
  authorName: string;   // 分享者名稱
  authorId: string;     // 分享者 ID（本地 UUID）
  sharedAt: number;     // timestamp
  likes: number;        // 按讚數
  likedBy: string[];    // 目前使用者若已按讚，陣列中會包含自己的 userId
  downloads: number;    // 被加入本地食譜的次數
  isOwn?: boolean;      // 是否為自己分享的
};

const DEMO_MODE = process.env.EXPO_PUBLIC_DEMO_MODE === "true";

type CommunityRecipeRow = {
  id: string;
  name: string;
  method: string;
  level: string;
  minutes: number;
  tags: string[] | null;
  description: string;
  equipment: string[] | null;
  grind: string;
  water_temp: string;
  base_coffee_g: number | string;
  base_water_ml: number | string;
  base_milk_ml: number | string | null;
  tips: string;
  steps: string[] | null;
  author_name: string;
  author_id: string;
  shared_at: string;
  likes?: number;
  liked_by?: string[] | null;
  downloads?: number;
};

const useMock = (): boolean =>
  DEMO_MODE || !hasValidSupabaseConfig || !supabase;

// ─── Mock 資料 ────────────────────────────────────────────────────────────────

const now = Date.now();
const MOCK_DATA: CommunityRecipe[] = [
  {
    id: "mock-001",
    name: "晨光手沖耶加雪菲",
    method: "手沖",
    level: "中階",
    minutes: 5,
    tags: ["果香", "明亮", "花香"],
    description: "清晨第一杯，用耶加雪菲展開美好一天。酸甜平衡，回甘持久。",
    equipment: ["手沖壺", "V60 濾杯", "電子秤", "磨豆機"],
    grind: "中細研磨",
    waterTemp: "92°C",
    baseCoffeeG: 15,
    baseWaterMl: 250,
    tips: "悶蒸時間 30 秒，注水要穩定繞圈，避免沖到邊緣。",
    steps: [
      "熱水潤濕濾紙，預熱濾杯",
      "加入 15g 中細研磨咖啡粉",
      "倒入 30ml 熱水悶蒸 30 秒",
      "以細水流繞圈注水至 250ml",
      "靜置待水位下降後享用",
    ],
    authorName: "咖啡達人小明",
    authorId: "user-mock-001",
    sharedAt: now - 1000 * 60 * 30,       // 30 分鐘前
    likes: 42,
    likedBy: ["user-mock-002", "user-mock-003"],
    downloads: 18,
  },
  {
    id: "mock-002",
    name: "冰釀冷萃奶咖",
    method: "奶咖",
    level: "新手",
    minutes: 12,
    tags: ["奶香", "冰飲", "微甜"],
    description: "夏日消暑首選，用冷萃咖啡搭配鮮奶，口感絲滑不澀口。",
    equipment: ["冷萃瓶", "量杯", "攪拌棒"],
    grind: "粗研磨",
    waterTemp: "冷水（4°C）",
    baseCoffeeG: 20,
    baseWaterMl: 200,
    baseMilkMl: 150,
    tips: "冷萃需冷藏 12 小時以上，時間越長風味越濃郁。",
    steps: [
      "將 20g 粗研磨咖啡粉放入冷萃瓶",
      "加入 200ml 冷水（4°C）",
      "蓋緊蓋子，冷藏靜置 12 小時",
      "過濾後取 100ml 冷萃咖啡",
      "加入 150ml 鮮奶與冰塊即可",
    ],
    authorName: "烘豆師阿美",
    authorId: "user-mock-002",
    sharedAt: now - 1000 * 60 * 90,       // 1.5 小時前
    likes: 35,
    likedBy: ["user-mock-001", "user-mock-004"],
    downloads: 27,
  },
  {
    id: "mock-003",
    name: "濃醇義式拿鐵",
    method: "義式",
    level: "中階",
    minutes: 8,
    tags: ["濃郁", "奶香", "經典"],
    description: "黃金比例 espresso 搭配綿密奶泡，在家也能享受咖啡館等級拿鐵。",
    equipment: ["義式咖啡機", "奶泡機", "量杯"],
    grind: "極細研磨",
    waterTemp: "93°C",
    baseCoffeeG: 18,
    baseWaterMl: 36,
    baseMilkMl: 200,
    tips: "萃取 espresso 時，流速約 25-30 秒為佳。打奶泡時奶溫不超過 65°C。",
    steps: [
      "研磨 18g 義式豆，填壓均勻",
      "萃取 36ml espresso（約 25-30 秒）",
      "將 200ml 鮮奶加熱至 60°C 並打出奶泡",
      "先倒入奶泡，再緩緩注入 espresso",
      "可加少許糖漿調味",
    ],
    authorName: "咖啡控大豪",
    authorId: "user-mock-003",
    sharedAt: now - 1000 * 60 * 60 * 3,   // 3 小時前
    likes: 28,
    likedBy: ["user-mock-001"],
    downloads: 15,
  },
  {
    id: "mock-004",
    name: "法壓壺肯亞 AA",
    method: "浸泡",
    level: "新手",
    minutes: 6,
    tags: ["莓果", "醇厚", "濃郁"],
    description: "法壓壺最能展現肯亞豆的莓果調性，操作簡單卻層次豐富。",
    equipment: ["法壓壺", "電子秤", "磨豆機", "計時器"],
    grind: "粗研磨",
    waterTemp: "94°C",
    baseCoffeeG: 20,
    baseWaterMl: 300,
    tips: "浸泡 4 分鐘是關鍵，時間太短萃取不足，太長則過萃。",
    steps: [
      "研磨 20g 肯亞 AA 為粗研磨",
      "法壓壺預熱後倒掉熱水",
      "加入咖啡粉，注入 94°C 熱水至 300ml",
      "輕攪拌後蓋上活塞，靜置 4 分鐘",
      "緩緩下壓活塞，立即倒出享用",
    ],
    authorName: "宅家咖啡師Wendy",
    authorId: "user-mock-004",
    sharedAt: now - 1000 * 60 * 60 * 5,   // 5 小時前
    likes: 19,
    likedBy: [],
    downloads: 9,
  },
  {
    id: "mock-005",
    name: "抹茶玫瑰特調",
    method: "特調",
    level: "進階",
    minutes: 15,
    tags: ["抹茶", "玫瑰", "創意", "限定"],
    description: "將日式抹茶與玫瑰糖漿融入咖啡，創造出獨特的東方花園風味。",
    equipment: ["義式咖啡機", "量杯", "攪拌棒", "裱花袋"],
    grind: "極細研磨",
    waterTemp: "93°C",
    baseCoffeeG: 18,
    baseWaterMl: 36,
    baseMilkMl: 180,
    tips: "抹茶粉要先用少量熱水調開，避免結塊影響口感。",
    steps: [
      "萃取 36ml espresso",
      "抹茶粉 5g 加 20ml 熱水調成抹茶醬",
      "鮮奶 180ml 打成奶泡",
      "杯底加入 10ml 玫瑰糖漿",
      "依序倒入抹茶醬、奶泡、espresso",
      "可用玫瑰花瓣裝飾",
    ],
    authorName: "創意調飲師小芸",
    authorId: "user-mock-005",
    sharedAt: now - 1000 * 60 * 60 * 8,   // 8 小時前
    likes: 50,
    likedBy: ["user-mock-001", "user-mock-002", "user-mock-003"],
    downloads: 32,
  },
  {
    id: "mock-006",
    name: "肉桂奶泡浸泡咖啡",
    method: "浸泡",
    level: "新手",
    minutes: 7,
    tags: ["肉桂", "暖感", "秋冬"],
    description: "用肉桂棒浸泡增添香氣，搭配綿密奶泡，秋冬最療癒的一杯。",
    equipment: ["法壓壺", "奶泡機", "肉桂棒"],
    grind: "中粗研磨",
    waterTemp: "90°C",
    baseCoffeeG: 18,
    baseWaterMl: 280,
    baseMilkMl: 100,
    tips: "肉桂棒可在咖啡萃取完成後加入，避免過度釋放苦味。",
    steps: [
      "研磨 18g 咖啡豆為中粗研磨",
      "法壓壺加入咖啡粉，注入 90°C 熱水 280ml",
      "放入一根肉桂棒，浸泡 4 分鐘",
      "下壓活塞後倒出咖啡",
      "頂部加上打發的熱奶泡",
      "撒少許肉桂粉裝飾",
    ],
    authorName: "慢活系咖啡人阿哲",
    authorId: "user-mock-006",
    sharedAt: now - 1000 * 60 * 60 * 20,  // 20 小時前
    likes: 15,
    likedBy: ["user-mock-005"],
    downloads: 7,
  },
  {
    id: "mock-007",
    name: "桂花蜂蜜拿鐵",
    method: "奶咖",
    level: "中階",
    minutes: 10,
    tags: ["桂花", "蜂蜜", "花香", "秋季"],
    description: "台灣秋季限定，桂花香氣與蜂蜜甜味完美融合咖啡，喝一口就是秋天。",
    equipment: ["摩卡壺", "奶泡機", "量杯"],
    grind: "細研磨",
    waterTemp: "沸水",
    baseCoffeeG: 15,
    baseWaterMl: 80,
    baseMilkMl: 200,
    tips: "桂花釀事先以熱水稀釋再加入，風味更均勻。蜂蜜在最後加入以保留香氣。",
    steps: [
      "摩卡壺萃取 80ml 咖啡液",
      "鮮奶 200ml 加熱至 60°C 打出奶泡",
      "杯底加入桂花釀 10ml 與蜂蜜 5ml",
      "倒入咖啡液拌勻",
      "緩緩注入奶泡",
      "點綴少許乾燥桂花",
    ],
    authorName: "台灣茶咖研究者小倩",
    authorId: "user-mock-007",
    sharedAt: now - 1000 * 60 * 60 * 30,  // 約 1.25 天前
    likes: 38,
    likedBy: ["user-mock-001", "user-mock-004", "user-mock-006"],
    downloads: 22,
  },
  {
    id: "mock-008",
    name: "冰滴黑糖虎紋特調",
    method: "特調",
    level: "進階",
    minutes: 20,
    tags: ["黑糖", "虎紋", "IG打卡", "視覺系"],
    description: "用冰滴咖啡搭配現煮黑糖漿，畫出虎紋效果，視覺與味覺雙重享受。",
    equipment: ["冰滴壺", "鍋子（煮黑糖用）", "擠花瓶", "量杯"],
    grind: "中細研磨",
    waterTemp: "冷水（4°C）",
    baseCoffeeG: 25,
    baseWaterMl: 300,
    baseMilkMl: 200,
    tips: "黑糖漿要趁熱沿杯緣畫圓，冷卻後才能產生漂亮的虎紋效果。",
    steps: [
      "冰滴壺加入 25g 中細研磨咖啡粉",
      "以 4°C 冷水 300ml 慢速滴濾（約 3-4 小時）",
      "黑糖 50g 加水 50ml 小火煮成黑糖漿",
      "杯中放入冰塊",
      "沿杯壁緩緩倒入黑糖漿，形成虎紋",
      "輕輕倒入 200ml 鮮奶",
      "最後倒入冰滴咖啡，拍照後再攪拌享用",
    ],
    authorName: "IG咖啡攝影師老K",
    authorId: "user-mock-008",
    sharedAt: now - 1000 * 60 * 60 * 48,  // 2 天前
    likes: 7,
    likedBy: [],
    downloads: 4,
  },
];

// Mock 資料的本地操作（in-memory，不持久化）
let mockStore: CommunityRecipe[] = [...MOCK_DATA];

// ─── 公開 API ─────────────────────────────────────────────────────────────────

const toNumber = (value: number | string | null | undefined): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};

const rowToCommunityRecipe = (
  row: CommunityRecipeRow,
  overrides?: Partial<Pick<CommunityRecipe, "likes" | "likedBy" | "downloads">>
): CommunityRecipe => ({
  id: row.id,
  name: row.name,
  method: row.method as Recipe["method"],
  level: row.level as Recipe["level"],
  minutes: row.minutes,
  tags: row.tags ?? [],
  description: row.description,
  equipment: row.equipment ?? [],
  grind: row.grind,
  waterTemp: row.water_temp,
  baseCoffeeG: toNumber(row.base_coffee_g),
  baseWaterMl: toNumber(row.base_water_ml),
  baseMilkMl:
    row.base_milk_ml === null || row.base_milk_ml === undefined
      ? undefined
      : toNumber(row.base_milk_ml),
  tips: row.tips,
  steps: row.steps ?? [],
  authorName: row.author_name,
  authorId: row.author_id,
  sharedAt: Date.parse(row.shared_at) || Date.now(),
  likes: overrides?.likes ?? row.likes ?? 0,
  likedBy: overrides?.likedBy ?? row.liked_by ?? [],
  downloads: overrides?.downloads ?? row.downloads ?? 0,
});

/**
 * 讀取社群食譜列表（依 sharedAt 降序，最多 50 筆）
 */
export const fetchCommunityRecipes = async (
  viewerUserId?: string
): Promise<CommunityRecipe[]> => {
  if (useMock()) {
    return [...mockStore]
      .sort((a, b) => b.sharedAt - a.sharedAt)
      .slice(0, 50)
      .map((recipe) => ({
        ...recipe,
        likedBy:
          viewerUserId && recipe.likedBy.includes(viewerUserId)
            ? [viewerUserId]
            : [],
      }));
  }

  const { data, error } = await supabase!
    .from("community_recipes")
    .select("*")
    .order("shared_at", { ascending: false })
    .limit(50);

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as CommunityRecipeRow[];
  if (rows.length === 0) return [];

  const recipeIds = rows.map((row) => row.id);

  const [{ data: likeRows, error: likeError }, { data: downloadRows, error: downloadError }] =
    await Promise.all([
      supabase!
        .from("recipe_likes")
        .select("recipe_id, user_id")
        .in("recipe_id", recipeIds),
      supabase!
        .from("recipe_downloads")
        .select("recipe_id")
        .in("recipe_id", recipeIds),
    ]);

  if (likeError) {
    throw likeError;
  }

  if (downloadError) {
    throw downloadError;
  }

  const likeCountMap = new Map<string, number>();
  const viewerLikedMap = new Map<string, boolean>();
  for (const row of likeRows ?? []) {
    const recipeId = String((row as { recipe_id: string }).recipe_id);
    likeCountMap.set(recipeId, (likeCountMap.get(recipeId) ?? 0) + 1);
    if (
      viewerUserId &&
      String((row as { user_id: string }).user_id) === viewerUserId
    ) {
      viewerLikedMap.set(recipeId, true);
    }
  }

  const downloadCountMap = new Map<string, number>();
  for (const row of downloadRows ?? []) {
    const recipeId = String((row as { recipe_id: string }).recipe_id);
    downloadCountMap.set(recipeId, (downloadCountMap.get(recipeId) ?? 0) + 1);
  }

  return rows.map((row) =>
    rowToCommunityRecipe(row, {
      likes: likeCountMap.get(row.id) ?? 0,
      likedBy:
        viewerUserId && viewerLikedMap.get(row.id) ? [viewerUserId] : [],
      downloads: downloadCountMap.get(row.id) ?? 0,
    })
  );
};

/**
 * 分享食譜到社群
 */
export const shareRecipe = async (
  recipe: Recipe,
  authorName: string,
  authorId: string
): Promise<CommunityRecipe> => {
  const newRecipe: CommunityRecipe = {
    ...recipe,
    authorName,
    authorId,
    sharedAt: Date.now(),
    likes: 0,
    likedBy: [],
    downloads: 0,
  };

  if (useMock()) {
    const mockRecipe: CommunityRecipe = {
      ...newRecipe,
      id: `shared-${Crypto.randomUUID()}`,
    };
    mockStore = [mockRecipe, ...mockStore];
    return mockRecipe;
  }

  const payload = {
    name: recipe.name,
    method: recipe.method,
    level: recipe.level,
    minutes: recipe.minutes,
    tags: recipe.tags,
    description: recipe.description,
    equipment: recipe.equipment,
    grind: recipe.grind,
    water_temp: recipe.waterTemp,
    base_coffee_g: recipe.baseCoffeeG,
    base_water_ml: recipe.baseWaterMl,
    base_milk_ml: recipe.baseMilkMl ?? null,
    tips: recipe.tips,
    steps: recipe.steps,
    author_name: authorName,
    author_id: authorId,
    shared_at: new Date().toISOString(),
  };

  const { data, error } = await supabase!
    .from("community_recipes")
    .insert(payload)
    .select("*")
    .single();

  if (error || !data) {
    throw error ?? new Error("Share recipe failed");
  }

  return rowToCommunityRecipe(data as CommunityRecipeRow);
};

/**
 * 按讚 / 取消按讚
 */
export const toggleLike = async (
  recipeId: string,
  userId: string
): Promise<void> => {
  if (useMock()) {
    mockStore = mockStore.map((r) => {
      if (r.id !== recipeId) return r;
      const hasLiked = r.likedBy.includes(userId);
      return {
        ...r,
        likes: hasLiked ? r.likes - 1 : r.likes + 1,
        likedBy: hasLiked
          ? r.likedBy.filter((id) => id !== userId)
          : [...r.likedBy, userId],
      };
    });
    return;
  }

  const { data, error } = await supabase!
    .from("recipe_likes")
    .select("recipe_id")
    .eq("recipe_id", recipeId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (data) {
    const { error: deleteError } = await supabase!
      .from("recipe_likes")
      .delete()
      .eq("recipe_id", recipeId)
      .eq("user_id", userId);

    if (deleteError) {
      throw deleteError;
    }
    return;
  }

  const { error: insertError } = await supabase!
    .from("recipe_likes")
    .insert({ recipe_id: recipeId, user_id: userId });

  if (insertError) {
    throw insertError;
  }
};

/**
 * 增加下載計數
 */
export const incrementDownload = async (
  recipeId: string,
  userId?: string
): Promise<void> => {
  if (useMock()) {
    const recipe = mockStore.find((r) => r.id === recipeId);
    if (recipe) recipe.downloads += 1;
    return;
  }

  if (!userId) {
    return;
  }

  const { error } = await supabase!
    .from("recipe_downloads")
    .upsert(
      { recipe_id: recipeId, user_id: userId },
      { onConflict: "recipe_id,user_id", ignoreDuplicates: true }
    );

  if (error) {
    console.error("[communityService] incrementDownload failed:", error);
  }
};

/**
 * 刪除自己的分享
 */
export const deleteSharedRecipe = async (recipeId: string): Promise<void> => {
  if (useMock()) {
    mockStore = mockStore.filter((r) => r.id !== recipeId);
    return;
  }

  const { error } = await supabase!
    .from("community_recipes")
    .delete()
    .eq("id", recipeId);

  if (error) {
    throw error;
  }
};

/**
 * 更新自己的分享
 */
export const updateSharedRecipe = async (
  recipeId: string,
  recipe: Omit<Recipe, "id">,
  authorName: string
): Promise<CommunityRecipe> => {
  if (useMock()) {
    let updated: CommunityRecipe | null = null;
    mockStore = mockStore.map((item) => {
      if (item.id !== recipeId) return item;
      updated = {
        ...item,
        ...recipe,
        authorName,
      };
      return updated;
    });

    if (!updated) {
      throw new Error("Shared recipe not found");
    }

    return updated;
  }

  const payload = {
    name: recipe.name,
    method: recipe.method,
    level: recipe.level,
    minutes: recipe.minutes,
    tags: recipe.tags,
    description: recipe.description,
    equipment: recipe.equipment,
    grind: recipe.grind,
    water_temp: recipe.waterTemp,
    base_coffee_g: recipe.baseCoffeeG,
    base_water_ml: recipe.baseWaterMl,
    base_milk_ml: recipe.baseMilkMl ?? null,
    tips: recipe.tips,
    steps: recipe.steps,
    author_name: authorName,
  };

  const { data, error } = await supabase!
    .from("community_recipes")
    .update(payload)
    .eq("id", recipeId)
    .select("*")
    .single();

  if (error || !data) {
    throw error ?? new Error("Update shared recipe failed");
  }

  return rowToCommunityRecipe(data as CommunityRecipeRow);
};
