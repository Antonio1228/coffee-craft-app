# Coffee Craft Production Build / Submit Cheat Sheet

這份文件是給你「直接照抄就能跑」的版本。

## 0. 先確認你在正確目錄

```bash
cd c:\crypto\coffee-craft-app
```

## 1. 最終檢查

```bash
npx tsc --noEmit
npx expo-doctor
```

## 2. 確認 app 版本

目前專案：

- Expo version: `1.0.0`
- iOS buildNumber: remote auto increment
- Android versionCode: remote auto increment

如果這次是正式首發，就維持 `1.0.0`。
如果要發下一版，再改 `app.json` 和 `package.json` 的 version。

## 3. 建正式版

### iOS

```bash
npx eas build --platform ios --profile production
```

### Android

```bash
npx eas build --platform android --profile production
```

## 4. 建完後你要做的事

### iOS

1. 到 Expo build 頁面確認 build 成功
2. 確認它已送進 App Store Connect
3. 到 App Store Connect 填：
   - 名稱
   - 副標題
   - 描述
   - 關鍵字
   - 截圖
   - 隱私資訊
4. 先進 TestFlight 測
5. 沒問題再送審

### Android

1. 到 Expo build 頁面確認 `.aab` build 成功
2. 到 Google Play Console 建立 release
3. 先進 internal / closed testing
4. 補齊：
   - short description
   - full description
   - feature graphic
   - 截圖
   - data safety
   - content rating
5. 測完再推正式版

## 5. 如果要用 EAS 直接 submit

### iOS submit

```bash
npx eas submit --platform ios --profile production
```

### Android submit

```bash
npx eas submit --platform android --profile production
```

## 6. 如果要推 metadata

```bash
npx eas metadata:push
```

注意：先有新 binary，再推 metadata。

## 7. 上架前最後核對

- icon / splash 是最終版
- bundle / package 正確
- Supabase 指向 production
- 隱私政策網址可開
- 截圖沒有 dev build / error / placeholder
- 社群、日記、成就、教學都用真機走過一遍

## 8. 這次你最常會用到的四行

```bash
cd c:\crypto\coffee-craft-app
npx tsc --noEmit
npx expo-doctor
npx eas build --platform ios --profile production
npx eas build --platform android --profile production
```

## 9. 官方參考

- Expo submit docs
  https://docs.expo.dev/submit/introduction/
- Expo metadata docs
  https://docs.expo.dev/deploy/app-stores-metadata/
