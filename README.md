# Coffee Craft ☕

手把手學會各種咖啡做法 — 50+ 種食譜、步驟引導計時器、社群分享、沖煮日記、成就系統。

## 功能

- **50+ 種咖啡食譜** — 手沖、浸泡、義式、奶咖、特調五大分類
- **步驟式引導計時器** — 每步獨立計時 + 震動提示 + 自動跳轉
- **五維品嘗評分** — 香氣/甜度/酸質/苦味/醇厚 雷達圖
- **沖煮日記** — 記錄每次沖煮參數 + 統計分析
- **社群分享** — Supabase 驅動的食譜分享 + 按讚
- **成就徽章** — 20 個成就（學習/探索/沖煮/社群）
- **自訂食譜** — 建立、編輯、刪除你的配方
- **iPad 響應式** — 自動適配 1/2/3 欄佈局

## 技術棧

- **Expo** ~54 + **React Native** 0.81
- **TypeScript** 5.9
- **Supabase Postgres + RLS**（社群功能，可選）
- **AsyncStorage**（本地持久化）
- **expo-crypto**（UUID 生成）
- **react-native-safe-area-context**（安全區域）

## 開發環境設定

### 前置需求

- Node.js >= 18
- npm 或 yarn
- [EAS CLI](https://docs.expo.dev/eas/) >= 13.3.0
- iOS: Xcode（Mac only）
- Android: Android Studio

### 安裝

```bash
git clone <repo-url>
cd coffee-craft-app
npm install
```

### 啟動開發（Development Build）

```bash
# 建置開發版（首次或原生模組變更時）
npx eas build --profile development --platform ios
npx eas build --profile development --platform android

# 啟動 Metro bundler
npx expo start --dev-client
```

### 啟動開發（Expo Go，功能受限）

```bash
npx expo start
```

> 注意：expo-crypto 等原生模組在 Expo Go 中可能不可用，建議使用 Development Build。

### Supabase 設定（社群功能）

1. 到 [Supabase](https://supabase.com) 建立 project
2. 到 `Authentication -> Providers -> Anonymous` 開啟 Anonymous Sign-Ins
3. SQL Editor 執行 [`supabase/init_community_recipes.sql`](supabase/init_community_recipes.sql)
4. 在 `Project Settings -> API Keys` 複製：
- `Publishable key`
- `Data API URL`
5. 建立 `.env` 檔案：

```env
EXPO_PUBLIC_SUPABASE_URL=your_data_api_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
EXPO_PUBLIC_DEMO_MODE=false
```

6. 若暫時不接雲端，設定 `EXPO_PUBLIC_DEMO_MODE=true` 使用本地展示資料

> 注意：目前的初始化 SQL 會重建社群相關資料表，適合開發期重新套用安全規則。

### 建置正式版

```bash
# iOS（產出 .ipa）
npx eas build --profile production --platform ios

# Android（產出 .aab）
npx eas build --profile production --platform android
```

### 提交到商店

```bash
# iOS App Store
npx eas submit --platform ios --profile production

# Google Play（首次需手動上傳 AAB）
npx eas submit --platform android --profile production
```

## 專案結構

```
├── App.tsx                          # 主應用 + Tab 導航
├── index.tsx                        # 入口（SafeAreaProvider）
├── src/
│   ├── components/
│   │   ├── RecipeCard.tsx           # 食譜卡片（響應式）
│   │   ├── RecipeModal.tsx          # 食譜詳情 Modal
│   │   ├── StepTimer.tsx            # 步驟式計時器
│   │   ├── TastingRadar.tsx         # 五維品嘗評分
│   │   ├── CommunityScreen.tsx      # 社群分頁
│   │   ├── BrewLogScreen.tsx        # 沖煮日記分頁
│   │   ├── AchievementScreen.tsx    # 成就分頁
│   │   ├── CreateRecipeModal.tsx    # 新增食譜表單
│   │   ├── AddBrewEntryModal.tsx    # 記錄沖煮表單
│   │   ├── SearchBar.tsx            # 搜尋列
│   │   ├── FilterChips.tsx          # 篩選器
│   │   └── ProgressCard.tsx         # 學習進度卡
│   ├── hooks/
│   │   ├── useStorage.ts            # 收藏/已學/筆記持久化
│   │   ├── useCustomRecipes.ts      # 自訂食譜 CRUD
│   │   ├── useBrewLog.ts            # 沖煮日記 CRUD
│   │   ├── useCommunity.ts          # 社群操作
│   │   ├── useTastingScores.ts      # 品嘗評分
│   │   └── useAchievements.ts       # 成就計算
│   ├── data/
│   │   └── recipes.ts               # 50+ 內建食譜
│   ├── services/
│   │   └── communityService.ts      # Supabase / Mock 服務層
│   ├── lib/
│   │   └── supabase.ts              # Supabase client 初始化
│   └── types/
│       └── index.ts                 # TypeScript 型別定義
├── app.json                         # Expo 配置（iOS + Android）
├── eas.json                         # EAS Build 配置
└── package.json
```

## 上架文件

- [商店文案草稿](docs/store-copy-draft.md)
- [上架素材清單](docs/store-assets-checklist.md)
- [Feature graphic 設計稿](docs/feature-graphic-brief.md)
- [五張截圖文案腳本](docs/store-screenshot-script.md)
- [版本號與 Build 流程](docs/release-version-build-plan.md)
- [Production 發佈照抄版](docs/production-release-cheatsheet.md)
- [正式版資料源檢查](docs/release-data-source-audit.md)
- [隱私政策草稿](docs/privacy-policy.md)
- [Notion 隱私政策發佈指引](docs/notion-privacy-policy-publish-guide.md)
- [真機驗收流程表](docs/device-qa-flow.md)
- [UX 檢查清單](docs/release-ux-checklist.md)
- [器具圖片來源](docs/equipment-image-credits.md)

## 授權

Private
