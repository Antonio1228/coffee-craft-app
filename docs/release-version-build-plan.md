# Coffee Craft 上架前版本號與 Build 流程整理

更新時間：2026-03-28

## 目前專案版本狀態

- Expo app version：`1.0.0`
- package version：`1.0.0`
- iOS bundle identifier：`com.antonio911228.coffeecraft`
- Android package：`com.antonio911228.coffeecraft`
- EAS `appVersionSource`：`remote`
- `production` profile：`autoIncrement: true`

## 這次上架建議版本策略

### 正式首發

- 對外版本號：`1.0.0`
- iOS build number：交給 EAS remote auto increment
- Android version code：交給 EAS remote auto increment

### 之後的版本建議

- 小修正：`1.0.1`, `1.0.2`
- 功能更新：`1.1.0`
- 大改版：`2.0.0`

## 正式發佈前檢查

1. `npx tsc --noEmit`
2. `npx expo-doctor`
3. 真機走完：
   - 食譜庫
   - 我的食譜
   - 沖煮日記
   - 成就
   - 咖啡社群
4. 確認 Supabase production project 正常
5. 檢查 store 素材與文案

## 這次建議的實際流程

### A. 最終程式確認

```bash
cd c:\crypto\coffee-craft-app
npx tsc --noEmit
npx expo-doctor
```

### B. 建 production build

```bash
# iOS
npx eas build --platform ios --profile production

# Android
npx eas build --platform android --profile production
```

## C. 測試 build 結果

- iOS：
  - 先看 build 是否成功
  - 裝到 TestFlight 前，確認 metadata、截圖、隱私內容都已備好
- Android：
  - 先確認產出的是 `.aab`
  - 之後上傳到 Google Play 的測試軌道

## D. 提交到商店

```bash
# iOS App Store Connect
npx eas submit --platform ios --profile production

# Android Google Play
npx eas submit --platform android --profile production
```

## E. Metadata / 文案上傳

如果你要用 Expo Metadata：

```bash
npx eas metadata:push
```

注意：Expo 官方文件明確提醒，在 push store metadata 之前，要先提交新 binary，等商店後台處理完成後再推 metadata。

## iOS 建議發佈順序

1. 建 `production` iOS build
2. 送到 App Store Connect
3. 填：
   - App 名稱
   - 副標題
   - 描述
   - 關鍵字
   - 截圖
   - 隱私資訊
4. 先走 TestFlight 自測
5. 沒問題再送審

## Android 建議發佈順序

1. 建 `production` Android AAB
2. 上傳到 Google Play
3. 先進 internal / closed testing
4. 補齊：
   - Short description
   - Full description
   - Feature graphic
   - 手機截圖
   - Data safety
   - Content rating
5. 測試通過再推正式版

## 這次你可以直接照著跑的最終命令

```bash
cd c:\crypto\coffee-craft-app

# 1. 最終檢查
npx tsc --noEmit
npx expo-doctor

# 2. 建正式版
npx eas build --platform ios --profile production
npx eas build --platform android --profile production

# 3. 提交商店
npx eas submit --platform ios --profile production
npx eas submit --platform android --profile production
```

## 上架當天建議確認

- App icon / splash 是否為最終版
- bundle / package 是否正確
- 社群服務是否指向 production Supabase
- 隱私政策網址已可開啟
- 商店截圖與實際 app UI 相符
- 沒有任何 dev build / test / placeholder 文案

## 官方參考

- Expo Submit to app stores  
  https://docs.expo.dev/submit/introduction/
- Expo app store metadata  
  https://docs.expo.dev/deploy/app-stores-metadata/
- Apple screenshot specifications  
  https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications
- Google Play preview assets  
  https://support.google.com/googleplay/android-developer/answer/9866151
