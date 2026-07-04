// ============================================================
// 学習状態の localStorage 永続化 & 集計（v2）
// - CardProgress は維持しつつ、AppProgress でラップ
// - v1 (Record<cardId, CardProgress>) から自動移行
// - VerbProgress（習熟段階）/ ConfusionPair / SessionLog を追加
// ============================================================

import { getAllStudyItems, getVerbById, getVerbs } from "./data";
import { getCardStrand } from "./derive";
import { createInitialProgress, isDue, isNew } from "./srs";
import type {
  AppProgress,
  Card,
  CardProgress,
  ConfusionPair,
  Grade,
  LearningStrand,
  MasteryStage,
  StudyMode,
  StudySessionLog,
  Verb,
  VerbProgress,
} from "./types";

const KEY_V2 = "nuance_verbs_app_v2";
const KEY_V1 = "nuance_verbs_progress_v1"; // 旧フォーマット（移行元）

// ------------------------------------------------------------
// 習熟段階
// ------------------------------------------------------------

export const STAGE_ORDER: MasteryStage[] = [
  "new",
  "recognition",
  "controlled_recall",
  "contrastive_recall",
  "production",
  "fluency",
];

export const STAGE_LABEL_JA: Record<MasteryStage, string> = {
  new: "未学習",
  recognition: "意味がわかる",
  controlled_recall: "穴埋めで出せる",
  contrastive_recall: "似た語と区別",
  production: "英作文できる",
  fluency: "すばやく出せる",
};

/** カードに正解したとき、その動詞が到達しうる段階 */
function stageForCard(card: Card): MasteryStage {
  switch (card.type) {
    case "multiple_choice":
    case "noticing":
    case "context":
      return "recognition";
    case "cloze":
    case "jp_to_en":
      return "controlled_recall";
    case "contrast":
      return "contrastive_recall";
    case "production":
      return "production";
    case "fluency":
      return "fluency";
    default:
      return "recognition";
  }
}

function stageIndex(s: MasteryStage): number {
  return STAGE_ORDER.indexOf(s);
}

function maxStage(a: MasteryStage, b: MasteryStage): MasteryStage {
  return stageIndex(a) >= stageIndex(b) ? a : b;
}

// ------------------------------------------------------------
// 読み書き（移行付き）
// ------------------------------------------------------------

function emptyApp(): AppProgress {
  return { cards: {}, verbs: {}, confusionPairs: [], sessions: [], strandCounts: {} };
}

export function loadApp(): AppProgress {
  if (typeof window === "undefined") return emptyApp();
  try {
    const raw = window.localStorage.getItem(KEY_V2);
    if (raw) {
      const parsed = JSON.parse(raw) as AppProgress;
      return {
        cards: parsed.cards ?? {},
        verbs: parsed.verbs ?? {},
        confusionPairs: parsed.confusionPairs ?? [],
        sessions: parsed.sessions ?? [],
        strandCounts: parsed.strandCounts ?? {},
      };
    }
    // v1 からの移行
    const v1 = window.localStorage.getItem(KEY_V1);
    if (v1) {
      const cards = JSON.parse(v1) as Record<string, CardProgress>;
      const app = emptyApp();
      app.cards = cards ?? {};
      rebuildVerbStages(app); // 既存カード実績から段階を再構築
      saveApp(app);
      return app;
    }
  } catch {
    // 壊れていたら空で開始
  }
  return emptyApp();
}

export function saveApp(app: AppProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY_V2, JSON.stringify(app));
  } catch {
    // 容量超過などは無視（MVP）
  }
}

/** 既存の cards 実績から、各動詞の段階と正誤を作り直す */
function rebuildVerbStages(app: AppProgress): void {
  const byCard: Record<string, Card> = {};
  const verbOfCard: Record<string, Verb> = {};
  for (const it of getAllStudyItems()) {
    byCard[it.card.id] = it.card;
    verbOfCard[it.card.id] = it.verb;
  }
  for (const [cardId, cp] of Object.entries(app.cards)) {
    const card = byCard[cardId];
    const verb = verbOfCard[cardId];
    if (!card || !verb) continue;
    const vp = ensureVerb(app, verb.id);
    vp.seenCount += cp.reviews;
    vp.correctCount += cp.correctCount;
    vp.wrongCount += cp.wrongCount;
    if (cp.correctCount > 0) vp.stage = maxStage(vp.stage, stageForCard(card));
  }
}

// ------------------------------------------------------------
// Card 単位
// ------------------------------------------------------------

export function getCardProgress(cardId: string): CardProgress {
  const app = loadApp();
  return app.cards[cardId] ?? createInitialProgress(cardId);
}

export function saveCardProgress(progress: CardProgress): void {
  const app = loadApp();
  app.cards[progress.cardId] = progress;
  saveApp(app);
}

// ------------------------------------------------------------
// Verb 単位
// ------------------------------------------------------------

function newVerbProgress(verbId: string): VerbProgress {
  return {
    verbId,
    stage: "new",
    seenCount: 0,
    correctCount: 0,
    wrongCount: 0,
    productionCount: 0,
    fluencyCorrectCount: 0,
  };
}

function ensureVerb(app: AppProgress, verbId: string): VerbProgress {
  if (!app.verbs[verbId]) app.verbs[verbId] = newVerbProgress(verbId);
  return app.verbs[verbId];
}

export function getVerbProgress(verbId: string): VerbProgress {
  const app = loadApp();
  return app.verbs[verbId] ?? newVerbProgress(verbId);
}

export function getVerbStage(verbId: string): MasteryStage {
  return getVerbProgress(verbId).stage;
}

// ------------------------------------------------------------
// 回答の記録（1回答＝1呼び出し）
// ------------------------------------------------------------

export interface RecordInput {
  card: Card;
  verb: Verb;
  correct: boolean;
  grade: Grade;
  mode?: StudyMode;
  /** 選択式で選んだテキスト（混同ペア判定用） */
  chosenText?: string;
  /** 選んだテキストに対応する動詞 id（あれば） */
  chosenVerbId?: string;
}

/**
 * 1回答分を localStorage に反映する。
 * - CardProgress を SRS で更新（applyGrade は呼び出し側で計算済みを渡す）
 * - VerbProgress の正誤・段階を更新
 * - 混同ペアを保存
 */
export function recordResult(input: RecordInput, updatedCard: CardProgress): void {
  const app = loadApp();
  // Card
  app.cards[updatedCard.cardId] = updatedCard;

  // Verb
  const vp = ensureVerb(app, input.verb.id);
  vp.seenCount += 1;
  vp.lastStudiedAt = new Date().toISOString();
  if (input.correct) vp.correctCount += 1;
  else vp.wrongCount += 1;

  if (input.card.type === "production") vp.productionCount += 1;
  if (input.card.type === "fluency" && input.correct) vp.fluencyCorrectCount += 1;

  // 段階アップ（production は good 以上、fluency は正解時のみ）
  if (input.correct) {
    const target = stageForCard(input.card);
    const gradeOk =
      input.card.type !== "production" ||
      input.grade === "good" ||
      input.grade === "easy";
    if (gradeOk) vp.stage = maxStage(vp.stage, target);
  }

  // Strand 集計
  const strand = getCardStrand(input.card);
  app.strandCounts = app.strandCounts ?? {};
  app.strandCounts[strand] = (app.strandCounts[strand] ?? 0) + 1;

  // 混同ペア
  if (!input.correct && input.chosenVerbId && input.chosenVerbId !== input.verb.id) {
    recordConfusionInto(app, input.verb.id, input.chosenVerbId);
  }

  saveApp(app);
}

function recordConfusionInto(
  app: AppProgress,
  correctVerbId: string,
  chosenVerbId: string
): void {
  const now = new Date().toISOString();
  const existing = app.confusionPairs.find(
    (p) => p.correctVerbId === correctVerbId && p.chosenVerbId === chosenVerbId
  );
  if (existing) {
    existing.count += 1;
    existing.lastOccurredAt = now;
  } else {
    app.confusionPairs.push({
      correctVerbId,
      chosenVerbId,
      count: 1,
      lastOccurredAt: now,
    });
  }
}

// ------------------------------------------------------------
// セッションログ
// ------------------------------------------------------------

export function logSession(log: StudySessionLog): void {
  const app = loadApp();
  app.sessions.unshift(log);
  app.sessions = app.sessions.slice(0, 30); // 直近30件
  saveApp(app);
}

export function getRecentSessions(limit = 5): StudySessionLog[] {
  return loadApp().sessions.slice(0, limit);
}

// ------------------------------------------------------------
// リセット
// ------------------------------------------------------------

export function resetAllProgress(): void {
  saveApp(emptyApp());
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(KEY_V1);
    } catch {
      /* noop */
    }
  }
}

// ------------------------------------------------------------
// 集計（一覧・出題計画で使う）
// ------------------------------------------------------------

export type CardState = "new" | "learning" | "due" | "scheduled";

export function getDueCardIds(now: Date = new Date()): Set<string> {
  const app = loadApp();
  const set = new Set<string>();
  for (const [id, p] of Object.entries(app.cards)) {
    if (isDue(p, now)) set.add(id);
  }
  return set;
}

/** 期限到来した「基本カード」（JSON内のカード） */
export function getDueItems(now: Date = new Date()) {
  const app = loadApp();
  return getAllStudyItems().filter((it) => {
    const p = app.cards[it.card.id];
    return p && isDue(p, now);
  });
}

/** まだ学習していない動詞 */
export function getNewVerbs(): Verb[] {
  const app = loadApp();
  return getVerbs().filter((v) => {
    const vp = app.verbs[v.id];
    return !vp || vp.stage === "new";
  });
}

/** 未学習の基本カード */
export function getNewItems() {
  const app = loadApp();
  return getAllStudyItems().filter((it) => isNew(app.cards[it.card.id]));
}

/** 動詞の一覧表示用の状態 */
export function getVerbState(verbId: string, now: Date = new Date()): CardState {
  const verb = getVerbById(verbId);
  if (!verb) return "new";
  const app = loadApp();
  const vp = app.verbs[verbId];
  if (!vp || vp.stage === "new") return "new";
  const anyDue = verb.cards.some((c) => {
    const p = app.cards[c.id];
    return p && isDue(p, now);
  });
  if (anyDue) return "due";
  const allSeen = verb.cards.every((c) => {
    const p = app.cards[c.id];
    return p && p.reviews > 0;
  });
  return allSeen ? "scheduled" : "learning";
}

// ------------------------------------------------------------
// Progress 画面向け統計
// ------------------------------------------------------------

export interface WeakVerb {
  verb: Verb;
  wrong: number;
  total: number;
  rate: number;
}

export interface WeakPairView {
  correctVerb: Verb;
  chosenLabel: string;
  chosenVerb?: Verb;
  count: number;
  difference_ja: string;
}

export interface ProgressStats {
  totalVerbs: number;
  totalCards: number;
  studiedVerbs: number;
  studiedCards: number;
  dueToday: number;
  newAvailable: number; // 未学習の動詞数
  scheduledCount: number;
  totalCorrect: number;
  totalWrong: number;
  accuracy: number;
  productionCount: number;
  fluencyCorrect: number;
  stageCounts: Record<MasteryStage, number>;
  strandCounts: Partial<Record<LearningStrand, number>>;
  weakVerbs: WeakVerb[];
  weakPairs: WeakPairView[];
}

export function getProgressStats(now: Date = new Date()): ProgressStats {
  const app = loadApp();
  const verbs = getVerbs();
  const items = getAllStudyItems();

  let totalCorrect = 0;
  let totalWrong = 0;
  let studiedCards = 0;
  let scheduled = 0;
  for (const [, p] of Object.entries(app.cards)) {
    if (p.reviews > 0) studiedCards += 1;
    if (p.reviews > 0 && !isDue(p, now)) scheduled += 1;
    totalCorrect += p.correctCount;
    totalWrong += p.wrongCount;
  }
  const totalAns = totalCorrect + totalWrong;

  // 段階集計（未学習は「学習済み動詞以外」）
  const stageCounts: Record<MasteryStage, number> = {
    new: 0,
    recognition: 0,
    controlled_recall: 0,
    contrastive_recall: 0,
    production: 0,
    fluency: 0,
  };
  let studiedVerbs = 0;
  let productionCount = 0;
  let fluencyCorrect = 0;
  for (const v of verbs) {
    const vp = app.verbs[v.id];
    const stage = vp?.stage ?? "new";
    stageCounts[stage] += 1;
    if (stage !== "new") studiedVerbs += 1;
    productionCount += vp?.productionCount ?? 0;
    fluencyCorrect += vp?.fluencyCorrectCount ?? 0;
  }

  // 苦手単語（誤答のある動詞を正答率の低い順）
  const weakVerbs: WeakVerb[] = verbs
    .map((v) => {
      const vp = app.verbs[v.id];
      const wrong = vp?.wrongCount ?? 0;
      const correct = vp?.correctCount ?? 0;
      const total = wrong + correct;
      return { verb: v, wrong, total, rate: total > 0 ? correct / total : 0 };
    })
    .filter((r) => r.wrong > 0)
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 5);

  // 苦手ペア（保存済み confusionPairs を count 順）
  const weakPairs: WeakPairView[] = app.confusionPairs
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map((cp) => {
      const correctVerb = getVerbById(cp.correctVerbId);
      const chosenVerb = getVerbById(cp.chosenVerbId);
      const mp = correctVerb?.minimal_pairs.find(
        (m) => m.verb === (chosenVerb?.lemma ?? cp.chosenVerbId)
      );
      return {
        correctVerb: correctVerb!,
        chosenLabel: chosenVerb?.lemma ?? cp.chosenVerbId,
        chosenVerb,
        count: cp.count,
        difference_ja:
          mp?.difference_ja ??
          (correctVerb
            ? `${correctVerb.lemma} は「${correctVerb.core_ja}」。混同に注意。`
            : ""),
      };
    })
    .filter((w) => !!w.correctVerb);

  return {
    totalVerbs: verbs.length,
    totalCards: items.length,
    studiedVerbs,
    studiedCards,
    dueToday: getDueItems(now).length,
    newAvailable: getNewVerbs().length,
    scheduledCount: scheduled,
    totalCorrect,
    totalWrong,
    accuracy: totalAns > 0 ? totalCorrect / totalAns : 0,
    productionCount,
    fluencyCorrect,
    stageCounts,
    strandCounts: app.strandCounts ?? {},
    weakVerbs,
    weakPairs,
  };
}
