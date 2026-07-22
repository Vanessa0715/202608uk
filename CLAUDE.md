# 202608uk — 英國跟團旅遊行程 Web App

## 專案概要

**旅遊日期：** 2026/08/02–08/11（含提前一晚住宿；旅行社官方行程為 2026/08/03–08/11，9天8夜跟團）
**同行旅伴：** Vanessa、燕子（媽媽）
**目的地：** 英國（倫敦／劍橋／湖區／利物浦／契斯特／史特拉福／牛津／巴斯／巨石陣）
**團名：** 紫愛英國、早鳥省3000雙名校雙遊船、倫敦眼摩天輪、史前巨石彼得兔、披頭四主題飯店九日
**Tour Code：** ELB080309CI6
**團費：** NT$124,900/人（訂金 NT$30,000）
**用途：** 整理跟團行程與打包清單的 Web App，透過 Firebase 即時同步

**8/2 提前住宿：** Vanessa 與燕子在旅行社官方行程開始前一晚，自行加訂桃園機場周邊「綠藤輕旅 Lütel Hotel」（預約號碼 T1E92AE057731，免費送機方案），隔天早上搭飯店接駁到機場再開始跟團。App 裡這天顯示為獨立的「提前住宿」卡片，不算進旅行社的 D1～D9 編號（D1 仍對應 8/3）。

行程資料原始來源（唯讀參考）：
https://tour.colatour.com.tw/itinerary?TourCode=ELB080309CI6&TourDate=2026/08/03

## 與 202610nagoya 專案的差異

這個專案的技術棧完全沿用 `202610nagoya`（名古屋行程 App）的架構，功能面已比照 nagoya 最新版做過同步（2026-07-22），但因為是**跟團**而非自駕自由行、旅伴只有兩人，有幾點不同：

- 「行程」頁 D1～D9 的每日資料是**旅行社公版行程**，時間為系統依景點順序自動排列的估計時間（非旅行社實際發車時刻），實際時間以出發前說明會/導遊公布為準；8/2 提前住宿是額外加的，不算進 D1～D9
- `Tools` 頁的航班編號、駐英代表處緊急電話目前是 **TBD 佔位文字**，收到電子機票／出發前手冊後請手動更新
- 因為飯店可能因客滿改為「同級旅館」，`行程` 頁每個住宿項目的備註欄已列出旅行社公布的候補飯店清單
- **沒有「預算」分頁**（比照 nagoya 拿掉，跟團團費已含機票/住宿/多數餐食門票，自費支出不多，不需要專門記帳頁）
- **沒有「今日路線地圖」與時間軸標籤貼紙插圖**（nagoya 有，但需要大量手繪 SVG 座標與插圖素材，目前跳過）
- 「行前準備」對應 nagoya 的 Visit Japan Web 區塊，換成英國適用的「UK ETA 電子入境許可」＋「GHIC／旅遊平安險」兩張卡

## 技術棧

- **框架：** React + Vite
- **樣式：** Tailwind CSS 4
- **資料庫：** Firebase Realtime Database（即時同步）
- **部署：** GitHub Pages（自動 CI/CD via GitHub Actions）

## Firebase 設定

金鑰放在 `.env.local`（不進 git）：
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

> Firebase 專案已建立：`uk2026trip`（Realtime Database + 匿名登入），金鑰已寫入 `.env.local`。

### 初始化行程資料

`src/components/Seed/index.jsx` 已經寫好完整 10 天行程（8/2 提前住宿＋旅行社 D1～D9，從官網爬取整理）與行李清單，**已於 2026-07-22 執行過一次初始化**，Firebase 目前已有資料。App.jsx 裡還留著「初始化」分頁：

1. `npm run dev` 開啟本機開發伺服器
2. 若之後要重新覆蓋資料，切到「初始化」分頁，點「先確認目前 Firebase 狀態」→「開始初始化 10 天行程」
3. 確認「行程」「行李」頁資料都正確後，**刪除 Seed 分頁**（`src/App.jsx` 裡標記 `TODO` 的三處＋ `src/components/Seed/` 資料夾），比照 nagoya 專案模式

## 功能模組

| 模組 | 說明 |
|------|------|
| 每日行程時間軸 | 提前住宿（8/2）＋ Day 1（8/3）～ Day 9（8/11），可編輯景點、餐食、住宿、標籤、封面圖、參考文章；浮動卡跟著英國當地時間走，GPS 按鈕一鍵導航回今晚住宿 |
| 行李清單 | 固定清單＋重要準備卡片（eSIM、ETA/保險），勾選狀態存在各自手機（不跨裝置同步） |
| 願望 | 額外想去的地點收藏卡，含標籤、封面圖、參考文章、一鍵排入行程 |
| 工具 | 航班資訊、10 天住宿總覽、英國 ETA／GHIC 旅平險行前準備、英國緊急電話 |

## 行程 Tag 對照

景點 / 交通 / 停車 / 早餐 / 午餐 / 晚餐 / 點心 / 備案 / 票券 / 住宿

## 部署設定（尚未建立）

參考 `202610nagoya` 專案的部署流程，需要完成：

1. 在 GitHub 建立 `202608uk` repo（或依實際 repo 名稱調整 `vite.config.js` 的 `base`）
2. GitHub Settings → Pages → Source 設為 GitHub Actions
3. 在 GitHub repo Secrets 設定 7 個 `VITE_FIREBASE_*`
4. `git push` 到 `main` 後 `.github/workflows/deploy.yml` 會自動 build & deploy
5. 發布網址預期為 `https://<github帳號>.github.io/202608uk/`

## 原始碼對應區塊

| 想改的區塊 | 檔案路徑 |
|-----------|---------|
| 每日行程 | `src/components/Itinerary/index.jsx` |
| 行李清單 | `src/components/Packing/index.jsx` |
| 願望 | `src/components/Spots/index.jsx` |
| 工具（航班/住宿/行前準備/緊急電話） | `src/components/Tools/index.jsx` |
| 參考文章解析（標題｜網址） | `src/utils/articles.js` |
| 整體版面／導覽 | `src/App.jsx` |
| 全域樣式 | `src/index.css` |

> 行程內容、打包清單等資料存在 Firebase，初始化完成後直接在網頁上操作即可，不需要改程式碼。

## 本地開發流程

```bash
npm install       # 第一次使用需要先安裝依賴
npm run dev
# → 開瀏覽器看 http://localhost:5173/202608uk/（port 可能不同）
```

確認沒問題後：
```bash
git add . && git commit -m "訊息" && git push
# → GitHub Actions 自動 build & deploy 到 github.io
```

## 注意事項

- **絕對不修改可樂旅遊行程頁面**，該網頁僅作唯讀資料參考
- Firebase 金鑰已寫入 `.env.local`
- `.env.local` 已加入 `.gitignore`，不會進 git
- 沒有預算/記帳頁，團費本身已包含機票、住宿、多數餐食與門票
