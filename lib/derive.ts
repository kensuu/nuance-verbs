// ============================================================
// 派生カード生成 & カードメタ推定
// verbs.json を変更せず、実行時に noticing / production / contrast を作る。
// difficulty / strand が未指定のカードは type から推定する。
// ============================================================

import { getVerbById, getVerbs } from "./data";
import type {
  Card,
  CardDifficulty,
  CardType,
  LearningStrand,
  Verb,
} from "./types";

// --- type → difficulty / strand の既定マッピング ---
const DIFFICULTY_BY_TYPE: Record<CardType, CardDifficulty> = {
  multiple_choice: 1,
  noticing: 1,
  cloze: 2,
  context: 2,
  jp_to_en: 3,
  contrast: 4,
  production: 5,
  fluency: 5,
};

const STRAND_BY_TYPE: Record<CardType, LearningStrand> = {
  multiple_choice: "meaning_focused_input",
  context: "meaning_focused_input",
  cloze: "language_focused_learning",
  noticing: "language_focused_learning",
  contrast: "language_focused_learning",
  jp_to_en: "meaning_focused_output",
  production: "meaning_focused_output",
  fluency: "fluency_development",
};

export function getCardDifficulty(card: Card): CardDifficulty {
  return card.difficulty ?? DIFFICULTY_BY_TYPE[card.type] ?? 2;
}

export function getCardStrand(card: Card): LearningStrand {
  return card.strand ?? STRAND_BY_TYPE[card.type] ?? "meaning_focused_input";
}

export const STRAND_LABEL_JA: Record<LearningStrand, string> = {
  meaning_focused_input: "意味理解（インプット）",
  meaning_focused_output: "意味表現（アウトプット）",
  language_focused_learning: "言語知識（ニュアンス）",
  fluency_development: "流暢性（速く出す）",
};

export const CARD_TYPE_LABEL_JA: Record<CardType, string> = {
  jp_to_en: "日本語 → 英語",
  cloze: "穴埋め",
  multiple_choice: "4択",
  contrast: "使い分け",
  context: "文脈から選ぶ",
  noticing: "気づき",
  production: "英作文",
  fluency: "スプリント",
};

// ------------------------------------------------------------
// 回答テキスト → 動詞 id の逆引き（混同ペア保存に使う）
// ------------------------------------------------------------

function norm(s: string): string {
  return s.trim().toLowerCase();
}

let answerIndex: Map<string, string> | null = null;

function buildAnswerIndex(): Map<string, string> {
  if (answerIndex) return answerIndex;
  const map = new Map<string, string>();
  for (const v of getVerbs()) {
    for (const key of [v.lemma, v.past, ...(v.acceptable_answers ?? [])]) {
      if (key) map.set(norm(key), v.id);
    }
  }
  answerIndex = map;
  return map;
}

/** 回答文字列に対応する動詞 id（無ければ undefined） */
export function verbIdForAnswer(text: string): string | undefined {
  return buildAnswerIndex().get(norm(text));
}

/** lemma から動詞を引く */
export function getVerbByLemma(lemma: string): Verb | undefined {
  const id = buildAnswerIndex().get(norm(lemma));
  return id ? getVerbById(id) : undefined;
}

/** 選択肢に出す語形（データにあれば過去形、無ければそのまま） */
function displayFormOf(lemmaOrId: string): string {
  const byId = getVerbById(lemmaOrId);
  if (byId) return byId.past;
  const byLemma = getVerbByLemma(lemmaOrId);
  if (byLemma) return byLemma.past;
  return lemmaOrId;
}

// ------------------------------------------------------------
// neutral 動詞の過去形（noticing の中立文を作る）
// ------------------------------------------------------------

const NEUTRAL_PAST: Record<string, string> = {
  say: "said",
  speak: "spoke",
  talk: "talked",
  look: "looked",
  see: "saw",
  watch: "watched",
  walk: "walked",
  move: "moved",
  go: "went",
  come: "came",
  leave: "left",
  take: "took",
  grab: "grabbed",
  get: "got",
  hold: "held",
  carry: "carried",
  touch: "touched",
  hit: "hit",
  put: "put",
  throw: "threw",
  break: "broke",
  cut: "cut",
  tear: "tore",
  eat: "ate",
  drink: "drank",
  laugh: "laughed",
  smile: "smiled",
  cry: "cried",
  think: "thought",
  understand: "understood",
  know: "knew",
};

function neutralPastOf(neutral: string): string | undefined {
  const key = norm(neutral).split(/[\s/]+/)[0]; // "say / speak" → "say"
  return NEUTRAL_PAST[key];
}

// ------------------------------------------------------------
// 派生カード生成
// ------------------------------------------------------------

/**
 * 中立動詞に置き換えた文が英語として自然かの簡易チェック。
 * say / look / go は続く語の型が限られるため、ホワイトリスト外なら中立文を出さない。
 * （例: "He said for help." "He looked the room." "They went the country." を防ぐ）
 */
const NEUTRAL_NEXT_WHITELIST: Record<string, string[]> = {
  said: ["the", "a", "an", "that", "something", "nothing", "it", "his", "her", "my", "your", "their", "our", ""],
  looked: ["at", "into", "through", "around", "out", "over", "toward", "away", "up", "down", "back", ""],
  went: ["into", "out", "to", "down", "up", "across", "through", "around", "from", "off", "away", "toward", "past", "along", "back", "home", "outside", "inside", ""],
};

function neutralSoundsNatural(neutralPast: string, sentence: string): boolean {
  const allow = NEUTRAL_NEXT_WHITELIST[neutralPast];
  if (!allow) return true; // ルールが無い動詞はそのまま許可
  const m = sentence.match(new RegExp(`\\b${neutralPast}\\b[\\s,.!?"']*([A-Za-z']*)`));
  const next = (m?.[1] ?? "").toLowerCase();
  if (next.endsWith("ly")) return true; // 副詞（softly など）は自然
  return allow.includes(next);
}

/** noticing カード：neutral 文 と nuanced 文 を対比 */
export function buildNoticingCard(verb: Verb): Card {
  const nuanced = verb.example_en;
  const neutralPast = neutralPastOf(verb.neutral);
  let neutralSentence: string | undefined;
  if (neutralPast && verb.past && nuanced.includes(verb.past)) {
    const candidate = nuanced.replace(verb.past, neutralPast);
    if (neutralSoundsNatural(neutralPast, candidate)) {
      neutralSentence = candidate;
    }
  }
  const neutralBase = norm(verb.neutral).split(/[\s/]+/)[0];
  const difference = `中立的な ${neutralBase} に対し、${verb.lemma} は「${verb.core_ja}」。${verb.nuance_ja}`;
  return {
    id: `${verb.id}__noticing`,
    type: "noticing",
    target_verb_id: verb.id,
    neutral_sentence_en: neutralSentence,
    nuanced_sentence_en: nuanced,
    difference_ja: difference,
  };
}

/** noticing 表示に必要な情報だけを取り出す（feedback でも使う） */
export function noticingInfo(verb: Verb): {
  neutral?: string;
  nuanced: string;
  difference: string;
} {
  const c = buildNoticingCard(verb);
  return {
    neutral: c.neutral_sentence_en,
    nuanced: c.nuanced_sentence_en ?? verb.example_en,
    difference: c.difference_ja ?? verb.nuance_ja,
  };
}

/** production カード：日本語場面 → 自分で英作文 */
export function buildProductionCard(verb: Verb): Card {
  return {
    id: `${verb.id}__production`,
    type: "production",
    prompt_ja: verb.example_ja,
    target_verb_id: verb.id,
    sample_answers: [verb.example_en],
    acceptable_answers: verb.acceptable_answers,
  };
}

/** fluency カード：既習カードを速く。既存の cloze/mc を fluency として複製 */
export function toFluencyCard(base: Card): Card {
  return { ...base, id: `${base.id}__fluency`, type: "fluency" };
}

/**
 * contrast カード：対象語と、混同しやすい相手（minimal pair）を並べた4択。
 * @param verb 正解の動詞
 * @param rivals 相手の lemma or verbId（無指定なら minimal_pairs から）
 */
export function buildContrastCard(verb: Verb, rivals?: string[]): Card {
  const rivalKeys = (rivals && rivals.length > 0
    ? rivals
    : verb.minimal_pairs.map((m) => m.verb)
  ).slice(0, 3);

  const correct = displayFormOf(verb.id);
  const choiceSet = new Set<string>([correct]);
  for (const r of rivalKeys) {
    const form = displayFormOf(r);
    if (form && norm(form) !== norm(correct)) choiceSet.add(form);
  }
  // 3件に満たない場合は他語からダミーを足す
  if (choiceSet.size < 4) {
    for (const v of getVerbs()) {
      if (choiceSet.size >= 4) break;
      if (v.id === verb.id) continue;
      if (v.category_id !== verb.category_id) continue;
      choiceSet.add(v.past);
    }
  }
  const choices = shuffleStable(Array.from(choiceSet).slice(0, 4), verb.id);

  // 差分説明：minimal_pairs の説明を優先
  const diff =
    verb.minimal_pairs
      .filter((m) => rivalKeys.some((r) => norm(displayFormOf(r)) === norm(displayFormOf(m.verb)) || norm(m.verb) === norm(r)))
      .map((m) => `${verb.lemma} vs ${m.verb}: ${m.difference_ja}`)
      .join("\n") ||
    verb.minimal_pairs.map((m) => `${verb.lemma} vs ${m.verb}: ${m.difference_ja}`).join("\n");

  return {
    id: `${verb.id}__contrast${rivals ? "__" + rivalKeys.map(norm).join("_") : ""}`,
    type: "contrast",
    prompt_ja: `「${verb.core_ja}」に最も近い動詞は？`,
    choices,
    answer: correct,
    acceptable_answers: [verb.lemma, verb.past],
    target_verb_id: verb.id,
    contrast_verb_ids: rivalKeys,
    difference_ja: diff,
    explanation_ja: `${verb.core_ja}（${verb.nuance_ja}）なので ${correct}。`,
    difficulty: 4,
    strand: "language_focused_learning",
  };
}

/** 決定的シャッフル（seed 文字列で並びを固定） */
function shuffleStable<T>(arr: T[], seed: string): T[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
