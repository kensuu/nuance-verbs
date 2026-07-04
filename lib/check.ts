// ============================================================
// 回答判定
// 大小無視・前後空白無視・acceptable_answers / answer 系と照合
// ============================================================

import type { Card } from "./types";

/** 正規化：前後空白除去 + 小文字化 + 連続空白を1つに */
function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

/** そのカードの許容される正解一覧をすべて集める */
export function acceptableFor(card: Card): string[] {
  const set = new Set<string>();
  card.acceptable_answers?.forEach((a) => set.add(a));
  if (card.answer) set.add(card.answer);
  if (card.blank_answer) set.add(card.blank_answer);
  return Array.from(set);
}

/** 入力/選択が正解か判定 */
export function isCorrect(card: Card, input: string): boolean {
  const norm = normalize(input);
  if (!norm) return false;
  return acceptableFor(card).some((a) => normalize(a) === norm);
}

/** 表示用の代表的な正解（最初の許容解、無ければ空） */
export function primaryAnswer(card: Card): string {
  return card.answer ?? card.blank_answer ?? acceptableFor(card)[0] ?? "";
}
