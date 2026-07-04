// ============================================================
// 教材データへのアクセス層
// verbs.json を読み込み、型付きで取り出すユーティリティ
// ============================================================

import verbsJson from "@/data/verbs.json";
import type { Card, Category, StudyItem, Verb, VerbsData } from "./types";

const data = verbsJson as VerbsData;

/** 全動詞 */
export function getVerbs(): Verb[] {
  return data.verbs;
}

/** 全カテゴリ */
export function getCategories(): Category[] {
  return data.categories;
}

/** id から動詞を取得 */
export function getVerbById(id: string): Verb | undefined {
  return data.verbs.find((v) => v.id === id);
}

/** id からカテゴリを取得 */
export function getCategoryById(id: string): Category | undefined {
  return data.categories.find((c) => c.id === id);
}

/** 全カード（動詞情報付き）を平坦化して取得 */
export function getAllStudyItems(): StudyItem[] {
  const items: StudyItem[] = [];
  for (const verb of data.verbs) {
    for (const card of verb.cards) {
      items.push({ card, verb });
    }
  }
  return items;
}

/** cardId から StudyItem を取得 */
export function getStudyItemByCardId(cardId: string): StudyItem | undefined {
  return getAllStudyItems().find((it) => it.card.id === cardId);
}

/** そのカードの正解表示に使うテキスト（choice系/入力系を吸収） */
export function getCardAnswerText(card: Card): string {
  return card.answer ?? card.blank_answer ?? "";
}

/** データ全体のカード総数 */
export function getTotalCardCount(): number {
  return getAllStudyItems().length;
}
