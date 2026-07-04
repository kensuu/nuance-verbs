// ============================================================
// 出題計画（学習理論に対応）
// - recommended: due優先 → 苦手ペア → 新規 → production → fluency（最大20）
// - quick_review: due のみ最大10
// - new_words: 新規語を最大3語（hook→recognition→cloze→contrast）
// - confusion_drill: 混同ペアの contrast を優先
// - fluency_sprint: 正答率が高く reviews>=3 のカードを速く
//
// 復習ではカテゴリを混ぜる（interleaving）。contrast は似た語を並べる。
// ============================================================

import { getVerbById, getVerbs } from "./data";
import {
  buildContrastCard,
  buildNoticingCard,
  buildProductionCard,
  toFluencyCard,
} from "./derive";
import {
  getDueItems,
  getNewVerbs,
  getVerbProgress,
  loadApp,
} from "./progress";
import type { Card, StudyItem, StudyMode, Verb } from "./types";

// --- ユーティリティ ---

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** カテゴリを混ぜる（同カテゴリが連続しにくいラウンドロビン） */
function interleaveByCategory(items: StudyItem[]): StudyItem[] {
  const groups = new Map<string, StudyItem[]>();
  for (const it of shuffle(items)) {
    const key = it.verb.category_id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(it);
  }
  const buckets = shuffle(Array.from(groups.values()));
  const out: StudyItem[] = [];
  let remaining = items.length;
  while (remaining > 0) {
    for (const b of buckets) {
      const next = b.shift();
      if (next) {
        out.push(next);
        remaining--;
      }
    }
  }
  return out;
}

function dedupeByCard(items: StudyItem[]): StudyItem[] {
  const seen = new Set<string>();
  const out: StudyItem[] = [];
  for (const it of items) {
    if (seen.has(it.card.id)) continue;
    seen.add(it.card.id);
    out.push(it);
  }
  return out;
}

function cardOfType(verb: Verb, type: Card["type"]): Card | undefined {
  return verb.cards.find((c) => c.type === type);
}

/** fluency 対象カード：reviews>=3 かつ 正答率>=0.6 の基本カード */
function fluencyEligibleItems(): StudyItem[] {
  const app = loadApp();
  const out: StudyItem[] = [];
  for (const v of getVerbs()) {
    for (const c of v.cards) {
      const p = app.cards[c.id];
      if (!p || p.reviews < 3) continue;
      const total = p.correctCount + p.wrongCount;
      const acc = total > 0 ? p.correctCount / total : 0;
      if (acc >= 0.6) out.push({ card: toFluencyCard(c), verb: v });
    }
  }
  return out;
}

/** production 対象：controlled_recall 以上に達した動詞 */
function productionEligibleVerbs(): Verb[] {
  return getVerbs().filter((v) => {
    const s = getVerbProgress(v.id).stage;
    return s === "controlled_recall" || s === "contrastive_recall" || s === "production";
  });
}

/** 混同ペア → contrast カード */
function confusionContrastItems(limit: number): StudyItem[] {
  const app = loadApp();
  const pairs = app.confusionPairs.slice().sort((a, b) => b.count - a.count);
  const out: StudyItem[] = [];
  for (const cp of pairs) {
    if (out.length >= limit) break;
    const verb = getVerbById(cp.correctVerbId);
    if (!verb) continue;
    const chosen = getVerbById(cp.chosenVerbId);
    const rival = chosen?.lemma ?? cp.chosenVerbId;
    out.push({ card: buildContrastCard(verb, [rival]), verb });
  }
  return out;
}

/** minimal_pairs を持つ既習語から contrast を作る（fallback） */
function minimalPairContrastItems(limit: number): StudyItem[] {
  const studied = getVerbs().filter(
    (v) => getVerbProgress(v.id).stage !== "new" && v.minimal_pairs.length > 0
  );
  const out: StudyItem[] = [];
  for (const v of shuffle(studied)) {
    if (out.length >= limit) break;
    out.push({ card: buildContrastCard(v), verb: v });
  }
  return out;
}

// ------------------------------------------------------------
// モードごとのセッション構築
// ------------------------------------------------------------

export function buildSession(mode: StudyMode): StudyItem[] {
  switch (mode) {
    case "quick_review":
      return buildQuickReview();
    case "new_words":
      return buildNewWords();
    case "confusion_drill":
      return buildConfusionDrill();
    case "fluency_sprint":
      return buildFluencySprint();
    case "recommended":
    default:
      return buildRecommended();
  }
}

function buildRecommended(): StudyItem[] {
  const due = interleaveByCategory(getDueItems()).slice(0, 8);

  let confusion = confusionContrastItems(3);
  if (confusion.length === 0) confusion = minimalPairContrastItems(2);

  const newVerbs = getNewVerbs().slice(0, 3);
  const news: StudyItem[] = newVerbs.map((v) => ({
    card: buildNoticingCard(v),
    verb: v,
  }));

  const prodVerbs = shuffle(productionEligibleVerbs()).slice(0, 2);
  const production: StudyItem[] = prodVerbs.map((v) => ({
    card: buildProductionCard(v),
    verb: v,
  }));

  const fluency = shuffle(fluencyEligibleItems()).slice(0, 4);

  // 復習系（due + fluency）はカテゴリを混ぜる。新規/対比/産出を差し込む。
  const reviewMixed = interleaveByCategory([...due, ...fluency]);
  const combined = dedupeByCard([
    ...reviewMixed,
    ...confusion,
    ...news,
    ...production,
  ]);
  return combined.slice(0, 20);
}

function buildQuickReview(): StudyItem[] {
  return interleaveByCategory(getDueItems()).slice(0, 10);
}

function buildNewWords(): StudyItem[] {
  const verbs = getNewVerbs().slice(0, 3);
  const out: StudyItem[] = [];
  for (const v of verbs) {
    // 1語ごとに hook → recognition → cloze → contrast
    out.push({ card: buildNoticingCard(v), verb: v });
    const mc = cardOfType(v, "multiple_choice");
    if (mc) out.push({ card: mc, verb: v });
    const cloze = cardOfType(v, "cloze");
    if (cloze) out.push({ card: cloze, verb: v });
    out.push({ card: buildContrastCard(v), verb: v });
  }
  return out;
}

function buildConfusionDrill(): StudyItem[] {
  let items = confusionContrastItems(10);
  if (items.length === 0) items = minimalPairContrastItems(8);
  return items;
}

function buildFluencySprint(): StudyItem[] {
  return interleaveByCategory(fluencyEligibleItems()).slice(0, 10);
}

// ------------------------------------------------------------
// モードのメタ情報（Home のセレクタ用）
// ------------------------------------------------------------

export interface StudyModeMeta {
  mode: StudyMode;
  title: string;
  description: string;
  emoji: string;
  /** そのモードで今出せる問題数の目安 */
  count: (now?: Date) => number;
}

export const STUDY_MODES: StudyModeMeta[] = [
  {
    mode: "recommended",
    title: "おすすめセッション",
    description: "復習・新規・使い分け・英作文・スプリントをバランス良く（最大20問）",
    emoji: "⭐",
    count: () => buildRecommended().length,
  },
  {
    mode: "quick_review",
    title: "クイック復習",
    description: "期限が来た復習だけ、5分で（最大10問）",
    emoji: "⚡",
    count: () => buildQuickReview().length,
  },
  {
    mode: "new_words",
    title: "新しい動詞",
    description: "新語をフック→意味→穴埋め→使い分けの順で（最大3語）",
    emoji: "🌱",
    count: () => getNewVerbs().slice(0, 3).length,
  },
  {
    mode: "confusion_drill",
    title: "使い分けドリル",
    description: "間違えやすい似た語だけを集中的に",
    emoji: "🔀",
    count: () => buildConfusionDrill().length,
  },
  {
    mode: "fluency_sprint",
    title: "流暢性スプリント",
    description: "身についた語を、1問15秒でテンポよく",
    emoji: "🏃",
    count: () => buildFluencySprint().length,
  },
];
