# 驗證與部署狀態

## v1.3（2026-11-02）

- 新增分頁：示範病例 6 例（`#cases`，可帶入工具）、考題 20 題（`#quiz`，基礎 10／高階 10，A–D 各 5，順序固定，不儲存）、心智圖（`#map`）。
- 內容來源：BTS 2023 全文、ICS/NCCP 2024 Section 1 全文、Breathe 2024、肝性胸水 review 2026、Biochem Med 2014、Open Access Emerg Med 2012、Indian J Nephrol 2021 全文；ATS 2018、MIST2、TIME2、AMPLE、PILOT、Hemodial Int 2013、Mod Rheumatol 2025 僅讀摘要。
- 修正：pH 7.2–7.4 改依 BTS 2023 原文，LDH >900 IU/L 即考慮放管，glucose ≤72 mg/dL 改為支持因素（v1.1 依 Breathe 2024 Table 2 要求兩者同時成立）。
- 修正：Hct、TG、cholesterol 門檻在 BTS 與 ICS Section 1 查無，工具出處由 [1,2] 改為新增的 [7] Biochem Med 2014、[8] Open Access Emerg Med 2012。
- `node --test tests/*.cjs`：159 項通過。Playwright 實測 index.html 與單檔版（file://）：6 病例即時判讀、帶入工具、20 題作答與重設、心智圖、深層連結、原 7 個教學病例、1280 px 與 375 px（無水平捲動、無 console 錯誤）。內建瀏覽器的 preview 因 5 個伺服器上限未使用。

## v1.2（2026-10-25）

- 修正：感染選「目前不懷疑」時仍顯示「尚未確認感染情境」；現顯示「目前不懷疑感染」並提示何時重新評估（發燒仍優先視為疑似感染）。
- 修正：疑似感染且已輸入 pH 但未確認可靠性時，訊息明確寫出該 pH 及暫不分層原因。
- 修正：漏出液的淋巴球／嗜中性球優勢不再自動加入惡性、結核或感染卡片（細胞分類線索只用於非漏出液）。
- 修正：asset 加上 `?v=1.2`，避免 GitHub Pages 快取舊 app.js 與新 index.html 不一致。
- 新增：胸水／周邊血 Hct（比值 ≥0.5 → 血胸，列入優先處理）、胸水 TG（>110 乳糜胸、50–110 驗 chylomicrons、<50 可能性低）、cholesterol >200 且 TG 未升高 → 假性乳糜胸；摘要同步輸出。新增教學病例「術後乳白胸水・乳糜胸」。
- 優化：手機底部判讀列在判讀卡已在畫面中時自動隱藏；移除已停用的 glucose 單位殘留程式碼。
- `node --test tests/engine.test.cjs`：72 項通過。內建瀏覽器實測 7 個教學病例、桌面與 375 px 手機版（無水平捲動、無 console 錯誤）。

## v1.1（2026-10-20）

- 修正：網站根目錄沒有 index.html，GitHub Pages 只顯示 README；程式移至根目錄並加入 `.nojekyll`，刪除重複的 `pleural-effusion/` 資料夾。
- 修正：pH 7.20–7.40 中度風險改依 BTS 2023（Breathe 2024 Table 2 轉載）：LDH >900 U/L **且** glucose ≤72 mg/dL才符合考慮引流；缺值時提示補驗。
- 修正：漏出液合併肝硬化、腎病症候群或 PD 背景時，不再自動加入「心衰竭」卡片；PD 卡片補充容量評估。
- 優化：手機版底部固定「目前判讀」列，可跳至判讀卡；確認視窗按 Esc 關閉時清除待執行動作；摘要中的無效輸入標示「（無效輸入）」。
- `node --test tests/engine.test.cjs`：56 項通過。內建瀏覽器實測 6 個教學病例、桌面與 375 px 手機版（無水平捲動）。

## v1.0（2026-10-20）

- 48 項臨床規則測試通過；當時未完成瀏覽器驗證與部署。
