# スキマ学習アプリ 設計書

対象：高度情報技術データ・AI試験（DA）、データマネジメント試験（DM）（どちらも2027年秋以降に開始予定）と TOEIC。
形：スマホでもパソコンでも使える Web アプリ（PWA）。ホーム画面に追加でき、オフラインでも動く。

## 1. 方針

- **サーバーを持たない**。学習記録はすべて端末内（IndexedDB）に保存する。
- **機器間の同期は「書き出し／読み込み」**（JSONファイル）で行う。
- **AI は2通り**：
  - APIキー未設定：「Claudeに聞く」ボタンで質問文をコピーし、claude.ai を開く（今の Claude の契約の範囲で使える）
  - APIキー設定時：アプリ内で解説と問題作成（APIの利用料は別途かかる）
- 新試験は過去問がないため、**試験要綱 Ver.2.1.0 とシラバス案 Ver.2.0.2 の分野に沿ったオリジナル問題**で構成する。
- 試験の内部キーは、学習記録を引き継ぐため `pdd` のまま変えない。問題や用語の ID は本文から作るので、既存の問題文・用語名も変えない。

## 2. 画面と機能

| # | 機能 | 画面 | データ・AI | TOEIC |
|---|---|---|---|---|
| 1 | 一問一答カード（間隔をあけて復習） | `/cards` | 用語 | 単語 |
| 2 | 4択問題（分野別・ランダム・間違いのみ） | `/quiz` | DA 科目A-2・A-1／DM 科目A | Part5 |
| 3 | 長文問題（時間計測つき） | `/passage` | 科目B（DA・DM の本番形式、事例練習） | Part7 |
| + | 模擬試験（本番の問題数・時間、中断しても再開可） | `/mock` | ○ | − |
| + | 試験の内容（形式・未決定事項・進め方） | `/exam` | ○ | − |
| 4 | 3分だけモード（5問） | `/quick` | ○ | ○ |
| 5 | 弱点の見える化 | `/stats` | ○ | ○ |
| 6 | 試験日から逆算した学習計画 | ホーム | ○ | ○ |
| 7 | 用語集・単語帳（検索） | `/glossary` | ○ | ○ |
| 8 | SQLの練習場 | `/sql` | ○ | − |
| 9 | 正規化・ER図ドリル | `/quiz?cat=正規化・ER` | ○ | − |
| 10 | 計算ドリル（自動で無限に出題） | `/calc` | ○ | − |
| 11 | AIの解説 | 各問題の解答後 | ○ | ○ |
| 12 | AIの問題作成 | `/ai` | ○ | ○ |
| 13 | 連続日数・カウントダウン・通知 | ホーム／設定 | ○ | ○ |
| 14 | 読み上げモード | `/listen` | ○ | ○ |
| + | リスニング（Part2・Part3/4・書き取り） | `/listening` | − | ○ |
| + | 問題の追加・JSON読み込み | `/custom` | ○ | ○ |

## 3. データ

### 問題（読み取り専用の組み込みデータ ＋ 自作・AI作成）

- `Card`：id, exam, category, front, back, example?, exampleJa?
- `Mcq`：id, exam, category, question, choices[], answer, explanation, terms?
- `Passage`：id, exam, category, title, body, minutes, questions: Mcq[]
- `SqlTask`：id, title, prompt, answerSql, hint, explanation, ordered?
- `ListeningItem`：Part2（質問＋3つの応答）と Part3/4（会話＋設問）
- 計算ドリル：コードで問題を生成（混同行列の指標、統計量、ベイズの定理など）

### 学習記録（IndexedDB / Dexie）

- `srs`：itemId → { ease, interval, due, reps, lapses }（SM-2 を簡略化）
- `logs`：{ itemId, exam, kind, category, correct, at }
- `custom`：自作・AI作成の問題
- `settings`：試験日、1日の目標、通知の時刻、APIキー、モデル、読み上げの速さ

## 4. 技術

React 19 + TypeScript + Vite / vite-plugin-pwa / Dexie（IndexedDB）/ sql.js（ブラウザ内SQLite）/
Web Speech API（読み上げ）/ marked + DOMPurify（表やコードの表示）/ @anthropic-ai/sdk（任意）。
画面遷移は HashRouter（GitHub Pages などの静的ホスティングでそのまま動く）。

## 5. 公開

`npm run build` で `dist/` ができる。GitHub Pages / Cloudflare Pages / Netlify などの無料の静的ホスティングに置けば、
スマホからも HTTPS で開けて「ホーム画面に追加」できる。
