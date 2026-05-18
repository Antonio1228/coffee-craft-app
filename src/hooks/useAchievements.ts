import { useMemo } from "react";

export type AchievementAction = {
  tab: "home" | "community" | "my-recipes" | "log" | "achievements";
  label: string;
  filter?: string;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number; // 0-1
  current: number;
  goal: number;
  remaining: number;
  hint: string;
  statusText: string;
  action?: AchievementAction;
  category: "learn" | "explore" | "brew" | "social";
};

type Input = {
  learnedCount: number;
  officialLearnedCount: number;
  officialTotalRecipes: number;
  customRecipesCount: number;
  brewLogCount: number;
  communityShareCount: number;
  favoritesCount: number;
  learnedMethods: string[];
};

export const useAchievements = (input: Input): Achievement[] =>
  useMemo(() => {
    const {
      learnedCount,
      officialLearnedCount,
      officialTotalRecipes,
      customRecipesCount,
      brewLogCount,
      communityShareCount,
      favoritesCount,
      learnedMethods,
    } = input;

    const p = (cur: number, goal: number) => Math.min(cur / goal, 1);
    const has = (m: string) => learnedMethods.includes(m);
    const progressText = (cur: number, goal: number) => `${Math.min(cur, goal)} / ${goal}`;
    const remaining = (cur: number, goal: number) => Math.max(goal - cur, 0);
    const build = (
      base: Omit<Achievement, "progress" | "current" | "goal" | "remaining" | "statusText">
        & { current: number; goal: number }
    ): Achievement => ({
      ...base,
      progress: p(base.current, base.goal),
      remaining: remaining(base.current, base.goal),
      statusText: base.unlocked
        ? "已完成"
        : `還差 ${remaining(base.current, base.goal)}${base.goal === 1 ? " 步" : " 次"}`,
    });

    return [
      // ── 學習 ──
      build({ id: "first-brew", title: "初嘗咖啡", description: "學會第一個配方", icon: "🌱", unlocked: learnedCount >= 1, current: learnedCount, goal: 1, hint: "到食譜庫挑一杯喜歡的，按下「加入已學會」。", action: { tab: "home", label: "去食譜庫" }, category: "learn" }),
      build({ id: "apprentice", title: "咖啡學徒", description: "學會 5 個配方", icon: "📚", unlocked: learnedCount >= 5, current: learnedCount, goal: 5, hint: `目前 ${progressText(learnedCount, 5)}，再多學幾杯就能解鎖。`, action: { tab: "home", label: "繼續探索食譜" }, category: "learn" }),
      build({ id: "barista", title: "業餘咖啡師", description: "學會 15 個配方", icon: "☕", unlocked: learnedCount >= 15, current: learnedCount, goal: 15, hint: `已學會 ${learnedCount} 杯，照自己的節奏慢慢累積就好。`, action: { tab: "home", label: "去看看下一杯" }, category: "learn" }),
      build({ id: "coffee-master", title: "咖啡大師", description: "學會 30 個配方", icon: "👨‍🍳", unlocked: learnedCount >= 30, current: learnedCount, goal: 30, hint: "把不同方法都試一輪，會比單純刷數量更有成就感。", action: { tab: "home", label: "探索更多方法" }, category: "learn" }),
      build({ id: "completionist", title: "全配方制霸", description: "學會所有官方配方", icon: "🏆", unlocked: officialLearnedCount >= officialTotalRecipes && officialTotalRecipes > 0, current: officialLearnedCount, goal: Math.max(officialTotalRecipes, 1), hint: `這個目標只計算官方配方，現在是 ${progressText(officialLearnedCount, Math.max(officialTotalRecipes, 1))}。`, action: { tab: "home", label: "查看官方配方" }, category: "learn" }),

      // ── 探索 ──
      build({ id: "pour-over-fan", title: "手沖達人", description: "學會至少 1 種手沖", icon: "💧", unlocked: has("手沖"), current: has("手沖") ? 1 : 0, goal: 1, hint: "把篩選切到手沖，完成一杯後標記已學會。", action: { tab: "home", label: "去看手沖配方", filter: "手沖" }, category: "explore" }),
      build({ id: "immersion-fan", title: "浸泡專家", description: "學會至少 1 種浸泡", icon: "🫖", unlocked: has("浸泡"), current: has("浸泡") ? 1 : 0, goal: 1, hint: "試一杯法壓或冷萃，完成後標記已學會。", action: { tab: "home", label: "去看浸泡配方", filter: "浸泡" }, category: "explore" }),
      build({ id: "espresso-fan", title: "義式玩家", description: "學會至少 1 種義式", icon: "⚡", unlocked: has("義式"), current: has("義式") ? 1 : 0, goal: 1, hint: "想解鎖它，先從一杯義式或美式開始。", action: { tab: "home", label: "去看義式配方", filter: "義式" }, category: "explore" }),
      build({ id: "milk-fan", title: "奶咖愛好者", description: "學會至少 1 種奶咖", icon: "🥛", unlocked: has("奶咖"), current: has("奶咖") ? 1 : 0, goal: 1, hint: "奶咖系列通常最容易上手，挑一杯試試。", action: { tab: "home", label: "去看奶咖配方", filter: "奶咖" }, category: "explore" }),
      build({ id: "special-fan", title: "特調實驗家", description: "學會至少 1 種特調", icon: "🍹", unlocked: has("特調"), current: has("特調") ? 1 : 0, goal: 1, hint: "想玩創意風味，就從特調類開始。", action: { tab: "home", label: "去看特調配方", filter: "特調" }, category: "explore" }),
      build({ id: "versatile", title: "全方位咖啡人", description: "五種方法各學會至少一種", icon: "🌟", unlocked: learnedMethods.length >= 5, current: learnedMethods.length, goal: 5, hint: `你已經解鎖 ${learnedMethods.length} / 5 種沖煮方法，再補齊剩下的方法就完成。`, action: { tab: "home", label: "回食譜庫探索" }, category: "explore" }),
      build({ id: "collector", title: "配方收藏家", description: "收藏 10 個配方", icon: "⭐", unlocked: favoritesCount >= 10, current: favoritesCount, goal: 10, hint: `把喜歡的食譜點成收藏，現在是 ${progressText(favoritesCount, 10)}。`, action: { tab: "home", label: "去收藏食譜" }, category: "explore" }),

      // ── 沖煮 ──
      build({ id: "first-log", title: "記錄開始", description: "完成第一筆沖煮日記", icon: "📝", unlocked: brewLogCount >= 1, current: brewLogCount, goal: 1, hint: "沖完一杯後，到日記分頁新增第一筆紀錄。", action: { tab: "log", label: "去日記分頁" }, category: "brew" }),
      build({ id: "regular", title: "規律沖煮", description: "累計沖煮 10 次", icon: "🔁", unlocked: brewLogCount >= 10, current: brewLogCount, goal: 10, hint: `你已記錄 ${brewLogCount} 次，這類成就最適合慢慢累積。`, action: { tab: "log", label: "繼續寫日記" }, category: "brew" }),
      build({ id: "dedicated", title: "咖啡狂熱者", description: "累計沖煮 50 次", icon: "🔥", unlocked: brewLogCount >= 50, current: brewLogCount, goal: 50, hint: "每次試新參數都記一筆，進度會長得很快。", action: { tab: "log", label: "回到沖煮日記" }, category: "brew" }),
      build({ id: "century", title: "百杯達成", description: "累計沖煮 100 次", icon: "💯", unlocked: brewLogCount >= 100, current: brewLogCount, goal: 100, hint: "這是一個長線目標，不用急，保持習慣就會達成。", action: { tab: "log", label: "看我的日記" }, category: "brew" }),

      // ── 社群 ──
      build({ id: "creator", title: "食譜創作者", description: "建立第一個自訂食譜", icon: "✏️", unlocked: customRecipesCount >= 1, current: customRecipesCount, goal: 1, hint: "到我的食譜按下新增，做出第一張自己的配方卡。", action: { tab: "my-recipes", label: "去新增食譜" }, category: "social" }),
      build({ id: "prolific-creator", title: "多產創作者", description: "建立 5 個自訂食譜", icon: "📖", unlocked: customRecipesCount >= 5, current: customRecipesCount, goal: 5, hint: `現在有 ${progressText(customRecipesCount, 5)}，再把常喝的幾杯整理進來就很接近。`, action: { tab: "my-recipes", label: "回我的食譜" }, category: "social" }),
      build({ id: "sharer", title: "樂於分享", description: "分享第一個食譜到社群", icon: "📤", unlocked: communityShareCount >= 1, current: communityShareCount, goal: 1, hint: "先在社群設定暱稱，再把你最常喝的一杯分享出去。", action: { tab: "community", label: "去社群設定" }, category: "social" }),
      build({ id: "influencer", title: "社群影響力", description: "分享 5 個食譜到社群", icon: "🌐", unlocked: communityShareCount >= 5, current: communityShareCount, goal: 5, hint: `已分享 ${progressText(communityShareCount, 5)}，把你的拿手配方陸續發出去就會完成。`, action: { tab: "community", label: "去看看社群" }, category: "social" }),
    ];
  }, [input]);
