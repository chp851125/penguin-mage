# CLAUDE.md

## 專案

- 名稱：企鵝法師 PENGUIN MAGE，部署在 GitHub Pages（路徑 /penguin-mage/）
- 單機的復古像素風落下式消除遊戲。世界觀：企鵝法師用元素珠對抗怪物
- 玩法結構仿經典同類遊戲，但名稱、角色、怪物、圖像、音樂、音效一律原創，不得使用任何其他作品的名稱或素材
- 純前端靜態網站，無後端、無資料庫
- 我不看程式碼，只看畫面驗收；請用我看得懂的方式回報

## 原創與版權規範

- 程式碼、註解、README、commit 訊息、PR 內文、頁面文字中，不得出現被仿作品的名稱或其角色名
- 內部命名統一使用：Orb（元素珠）、Monster（怪物）、Barrier（結界）、Mage（企鵝法師），不要使用被仿作品的用語
- 遊戲三種元素與顏色固定為：火（紅）、光（白）、水（藍），顏色定義集中在 config
- 怪物、元素珠、企鵝、結界、音樂的設計都必須原創，不得刻意模仿任何既有作品的造型或旋律

## 技術限制

- Vite + TypeScript（strict），不使用任何遊戲引擎或前端框架
- 繪製用原生 Canvas 2D
- 絕對禁止 localStorage / sessionStorage / cookie / IndexedDB，所有狀態只存在記憶體
- 只支援電腦鍵盤，不做手機觸控
- 所有美術皆用程式產生（像素圖以程式碼內的字串陣列加調色盤定義），音樂與音效用 Web Audio 合成，禁止外部圖片檔與音檔
- 不新增 npm 依賴，除非我明確同意
- package.json scripts：dev、build、lint、typecheck

## 畫面規範

- 使用固定的邏輯解析度，整數倍放大、置中，空間不足時留邊（letterbox）
- Canvas 關閉影像平滑（保持像素銳利），處理 devicePixelRatio，視窗縮放時即時重算
- 必須在 1280×720 到 4K 都正常顯示

## 目錄結構

- `src/core/` 純遊戲邏輯，不得碰 DOM、Canvas、音訊；可獨立驗證
- `src/render/` Canvas 繪製，只讀取 core 的狀態；圖像一律經由精靈註冊表取得
- `src/audio/` 音訊
- `src/input/` 鍵盤輸入
- `src/ui/` 選單與畫面切換

## Git 工作規範

- main 是線上版本，禁止直接 commit 或 push 到 main（專案第一個 commit 與其推送除外）
- 每項工作開新 branch：feature/xxx、fix/xxx 或 chore/xxx；開始前確認在最新的 main 且沒有未提交變更，否則先問我
- commit 訊息用英文，簡短清楚；一個 branch 可有多個 commit
- 禁止 force push，禁止修改 git config 與 remote
- 我只看畫面不看程式碼，所以每項工作完成後自動執行「完成流程」，不用再問我
- 不要用 gh 操作 issue、repo 設定、secrets，除非我明確要求
- 遇到無法判斷的錯誤就停下來問我，不要用破壞性手段（例如 reset --hard）

## 完成流程

1. 跑 typecheck、lint、build，全部通過才繼續
2. commit，然後 `git push -u origin` 該 branch
3. `gh pr create` 發 PR（標題簡短，內文用繁體中文列出改了什麼）
4. `gh pr checks --watch` 等檢查；失敗就修正後再推送，最多重試兩次，仍失敗就停下來告訴我原因
5. 檢查通過後 `gh pr merge --squash --delete-branch`
6. 切回 main 並 `git pull`
7. 用 `gh run list` 確認部署已觸發，並回報部署是否成功
8. 回報只說：做了什麼、PR 連結、部署結果、我該怎麼在網站上驗證

## 工作規範（節省用量）

- 一次只做我指定的範圍，不主動重構、不主動加功能
- 不要通讀整個專案，只讀與任務相關的檔案
- 回報要精簡：說明改了什麼、如何驗證，不要貼大量程式碼
- 遇到錯誤先分析原因再修，不要反覆亂試
- 我回報問題時，只處理那一個問題，不順便改其他地方
