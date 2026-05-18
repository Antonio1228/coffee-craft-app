export const Colors = {
  // --- 背景色（深棕系）---
  background: "#1e1209",       // 最深底色，接近烘焙深焙豆色
  backgroundAlt: "#2b1e18",    // 次底色，用於頁面區塊分隔
  backgroundMuted: "#3a2820",  // 輕微提亮的底色，用於 modal 或 drawer 背景

  // --- 卡片與表面色 ---
  surface: "#4a3127",          // 一般卡片背景（深焦糖棕）
  surfaceRaised: "#5c3d2e",    // 強調卡片或 hover 狀態
  card: "#fff5ee",             // 淺色卡片（奶油米白，用於食譜卡正面）
  cardAlt: "#fdf0e3",          // 次要淺色卡片（暖米色）

  // --- 主題色（焦糖 / 咖啡棕）---
  primary: "#c07830",          // 主要焦糖棕，按鈕、強調元素
  primaryLight: "#d4964a",     // 主題色亮版，hover / 高亮
  primaryDark: "#8f5520",      // 主題色暗版，按壓狀態
  accent: "#e8a45a",           // 強調色，標籤、badge 邊框

  // --- 文字色（多層次）---
  textPrimary: "#fff5ee",      // 主要文字（深色背景上）
  textSecondary: "#d4b896",    // 次要文字（說明、subtitle）
  textMuted: "#9e7d62",        // 弱化文字（時間、輔助資訊）
  textInverse: "#2b1e18",      // 反色文字（淺色卡片上使用）
  textInverseMuted: "#7a5c44", // 反色次要文字（淺色卡片上的描述）
  textLink: "#e8a45a",         // 超連結 / 可點擊文字色

  // --- 狀態色 ---
  success: "#5ca85c",          // 完成狀態（已學會 / 已收藏）
  successLight: "#a8d8a8",     // 完成狀態淺版背景
  selected: "#c07830",         // 已選取（篩選 tab、勾選項目）
  selectedBg: "#3d2510",       // 已選取元素的背景
  unselected: "#6e5040",       // 未選取（inactive tab）
  unselectedText: "#9e7d62",   // 未選取文字色
  warning: "#e0963c",          // 警告色（操作提示）
  error: "#c0503c",            // 錯誤色（表單驗證、刪除確認）

  // --- 計時器色 ---
  timerFace: "#1e1209",        // 計時器錶盤底色
  timerText: "#fff5ee",        // 計時器數字顯示色
  timerAccent: "#e8a45a",      // 計時器強調色（分隔號、秒環）
  timerActive: "#c07830",      // 計時進行中狀態色
  timerPaused: "#9e7d62",      // 計時暫停狀態色
  timerDone: "#5ca85c",        // 計時完成狀態色

  // --- 進度條色 ---
  progressTrack: "#3a2820",    // 進度條底軌（未完成部分）
  progressFill: "#c07830",     // 進度條填充（完成部分）
  progressFillAlt: "#5ca85c",  // 進度條替代色（步驟全數完成時）
  progressStep: "#e8a45a",     // 進度條步驟節點色

  // --- 邊框與分隔線 ---
  border: "#5c3d2e",           // 一般邊框色
  borderLight: "#7a5440",      // 輕量邊框（輸入框、卡片）
  divider: "#3a2820",          // 分隔線色

  // --- 透明疊加 ---
  overlay: "rgba(30, 18, 9, 0.7)",       // 模態背景遮罩
  overlayLight: "rgba(30, 18, 9, 0.4)", // 輕遮罩（圖片蒙版）
} as const;
