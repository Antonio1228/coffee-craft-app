# Coffee Craft Notion 隱私政策發佈指引

最後更新：2026-03-30

這份指引是給 Coffee Craft 上架前使用，用最短路徑把隱私政策變成 App Store 與 Google Play 可接受的公開網址。

## 建議做法

優先使用：**Notion 公開頁網址**

原因：

- 操作最快
- 不需要另外架站
- 是穩定的 HTTPS 公開網址
- 比臨時 tunnel 網址更適合送審

## 為什麼不建議先用 `yao.ngrok.app`

`ngrok` 網址比較適合開發測試或暫時對外展示。

商店送審更在意：

- 網址是否長期穩定
- 任何審核人員是否都能直接打開
- 是否不是一個會變動或失效的臨時頁面

所以目前最保險的做法，是先用 Notion 公開頁送審；之後若你有正式官網，再換成官網網址即可。

## 發佈步驟

1. 在 Notion 建立一個新頁面
   - 頁面名稱建議：`Coffee Craft Privacy Policy`

2. 把這份內容完整貼進去
   - [privacy-policy.md](/c:/crypto/coffee-craft-app/docs/privacy-policy.md)

3. 在 Notion 右上角點 `Share`

4. 開啟 `Publish` 或 `Publish to web`

5. 確認這個頁面：
   - 不需要登入就能看
   - 手機與電腦都能打開
   - 不會跳到編輯畫面

6. 複製公開網址
   - 例如：`https://your-workspace.notion.site/Coffee-Craft-Privacy-Policy-xxxxxxxxxxxx`

7. 把這個網址填到：
   - App Store Connect `Privacy Policy URL`
   - Google Play Console `Privacy Policy URL`
   - App Store Connect `Support URL`（可先暫用同一頁）

## 發佈後的自我檢查

請用以下方式各打開一次：

- iPhone Safari
- Android Chrome
- 電腦無痕模式

確認：

- 能直接開啟
- 沒有權限錯誤
- 不是 404
- 不是需要登入 Notion

## 如果之後想用正式網域

之後若你要把隱私政策改到正式官網，建議使用：

- 你自己的網站
- 或 Notion Sites custom domain

在正式官網可穩定提供內容前，先用 Notion 公開頁最安全。

## 官方參考

- Notion：Publish to web / Notion Sites
  https://www.notion.com/help/public-pages-and-web-publishing
  https://www.notion.com/help/notion-sites

- Apple：App privacy / App Review
  https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy
  https://developer.apple.com/app-store/review/guidelines/

- Google Play：Privacy policy requirements
  https://support.google.com/googleplay/android-developer/answer/10144311
