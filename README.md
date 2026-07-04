# Nuance Verbs — 英語ニュアンス動詞を学ぶアプリ

日本語の曖昧な表現を、英語の精密な動詞に変換する練習をする学習アプリ（MVP）。
単なる単語帳ではなく、各動詞に「日本語話者向けの記憶フック（覚えるとっかかり）」を持たせ、
瞬間英作文のように使えるようにすることを目指しています。

## 技術スタック

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- 学習状態は localStorage に保存（ログイン不要・外部API不使用）
- 教材データは `data/verbs.json`

## 公開URL（PWA）

**https://kensuu.github.io/nuance-verbs/**

- スマホのChromeで開き「ホーム画面に追加」するとアプリとして使える
- GitHub Pages + GitHub Actions で自動デプロイ（[.github/workflows/deploy.yml](.github/workflows/deploy.yml)）
- `main` に push すると約1分で本番に反映される
- リポジトリ: https://github.com/kensuu/nuance-verbs

## 起動方法

```bash
npm install       # 初回のみ
npm run dev       # 開発サーバ（http://localhost:3000）
```

型チェック・ビルド:

```bash
npx tsc --noEmit  # 型チェック
npm run build     # 本番ビルド
```

## 画面

| パス | 内容 |
| --- | --- |
| `/` | Home。学習モード選択（recommended を強調）・習熟段階サマリー・統計 |
| `/study?mode=...` | Study。1問1画面。導入→出題→正解・気づき・記憶フック・使い分け→自己評価 |
| `/verbs` | Verb List。カテゴリ別の一覧＋学習状態バッジ |
| `/verbs/[id]` | Verb Detail。習熟度・記憶フック・チャンク・気づきを目立たせた詳細 |
| `/progress` | Progress。習熟段階・4 Strands・苦手ペア・英作文/スプリント・履歴 |

## 学習モード（`?mode=`）

- `recommended` … 復習→使い分け→新規→英作文→スプリントを最大20問（毎日推奨）
- `quick_review` … 期限の来た復習のみ最大10問
- `new_words` … 新語を最大3語、フック→意味→穴埋め→使い分けの順で
- `confusion_drill` … 混同したペアだけを使い分け問題で
- `fluency_sprint` … 既習語をタイマー付きで素早く

## カードタイプ

`jp_to_en` / `cloze` / `multiple_choice` / `contrast` / `context` に加え、
実行時派生の `noticing`（気づき）/ `production`（英作文・自動採点なし）/ `fluency`（スプリント）。
`difficulty`(1–5) と `strand`(4 Strands) は未指定なら type から自動推定。

## 読み上げ（音声）

Web Speech API（端末内蔵の音声合成・外部API不使用）で英語を読み上げる。

- `lib/speech.ts` … 英語音声の選択・speak/cancel のラッパー（SSR安全）
- `SpeakButton` … 🔊ボタン。単語・例文・模範解答・気づきの2文に配置
- `PatternChips` … よく使う形のチップ。タップでそのまま読み上げ
- cloze は空所に正解を埋めた完成文を読み上げる
- 非対応ブラウザではボタン自体を非表示にする

## 学習理論との対応

- Retrieval中心 … 意味選択だけでなく、日本語/文脈→英語を思い出す出題
- Noticing … 回答後に neutral 文 vs nuanced 文 + 差分（`NoticingCard`）
- Minimal/Confusion Pair … 誤答をペア保存し、使い分けドリルで再出題
- Interleaving … 復習はカテゴリを混ぜ、contrast は似た語を並べる（`lib/studyPlan.ts`）
- Mastery Stage … new→recognition→controlled→contrastive→production→fluency
- Chunk/Pattern … `common_patterns` を Detail / Feedback で強調

## ディレクトリ

```
app/          各ページ（Home / study / verbs / verbs/[id] / progress）
components/   StudyCard, AnswerFeedback, NoticingCard, MemoryHookCard,
              MinimalPairComparison, ConfusionPairList, MasteryStageSummary,
              FluencyTimer, StudyModeSelector, GradeButtons, ProgressSummary,
              VerbMasteryInfo
lib/          types.ts / data.ts / derive.ts / srs.ts / progress.ts /
              studyPlan.ts / evaluation.ts / check.ts
data/         verbs.json（教材データ・108語）
```

## 保存構造（localStorage）

`nuance_verbs_app_v2` に `AppProgress { cards, verbs, confusionPairs, sessions }`。
旧 `nuance_verbs_progress_v1`（カードのみ）は初回読み込み時に自動移行する。

## SRS（間隔反復）

`lib/srs.ts` にシンプルな倍率ベースで実装。

- 初回: Again=10分 / Hard=1日 / Good=3日 / Easy=7日
- 2回目以降: Again=10分(+lapse) / Hard=×1.2 / Good=×2.2 / Easy=×3.5

## 回答判定

`lib/check.ts`。大文字小文字・前後空白を無視し、
`acceptable_answers` / `answer` / `blank_answer` のいずれかと一致で正解。

## 教材を増やすには

`data/verbs.json` の `verbs` に、`lib/types.ts` の `Verb` 型に沿ったエントリを追加するだけ。
カテゴリを増やす場合は `categories` にも追加します。UI側の変更は不要です。
