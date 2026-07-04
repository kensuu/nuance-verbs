// ============================================================
// SRS（間隔反復）ロジック
// MVPとしてシンプルな倍率ベースの実装
// ============================================================

import type { CardProgress, Grade } from "./types";

const MIN = 1;
const DAY = 60 * 24; // 1日 = 1440分

/** 新規カードの初期進捗を作る（未学習状態） */
export function createInitialProgress(cardId: string): CardProgress {
  return {
    cardId,
    dueAt: new Date().toISOString(), // 未学習は「今すぐ出題可能」扱い
    intervalMinutes: 0,
    ease: 2.5,
    reviews: 0,
    lapses: 0,
    correctCount: 0,
    wrongCount: 0,
  };
}

/**
 * 自己評価に基づき、次回の進捗を計算する。
 * - 初回（reviews === 0）は固定間隔
 * - 2回目以降は現在の interval に倍率をかける
 */
export function applyGrade(
  progress: CardProgress,
  grade: Grade,
  now: Date = new Date()
): CardProgress {
  const isFirst = progress.reviews === 0;
  let intervalMinutes: number;
  let lapses = progress.lapses;

  if (grade === "again") {
    intervalMinutes = 10 * MIN;
    lapses += 1;
  } else if (isFirst) {
    // 初回学習時の固定間隔
    if (grade === "hard") intervalMinutes = 1 * DAY;
    else if (grade === "good") intervalMinutes = 3 * DAY;
    else intervalMinutes = 7 * DAY; // easy
  } else {
    // 2回目以降は倍率
    const base = progress.intervalMinutes > 0 ? progress.intervalMinutes : 1 * DAY;
    if (grade === "hard") intervalMinutes = Math.round(base * 1.2);
    else if (grade === "good") intervalMinutes = Math.round(base * 2.2);
    else intervalMinutes = Math.round(base * 3.5); // easy
  }

  const dueAt = new Date(now.getTime() + intervalMinutes * 60 * 1000).toISOString();

  // ease の軽い調整（MVP: 表示・将来用）
  let ease = progress.ease;
  if (grade === "again") ease = Math.max(1.3, ease - 0.2);
  else if (grade === "hard") ease = Math.max(1.3, ease - 0.05);
  else if (grade === "easy") ease = ease + 0.1;

  const isCorrect = grade !== "again";

  return {
    ...progress,
    intervalMinutes,
    dueAt,
    ease,
    lapses,
    reviews: progress.reviews + 1,
    correctCount: progress.correctCount + (isCorrect ? 1 : 0),
    wrongCount: progress.wrongCount + (isCorrect ? 0 : 1),
    lastReviewedAt: now.toISOString(),
  };
}

/** そのカードが「今、復習対象か（期限到来 & 一度でも学習済み）」 */
export function isDue(progress: CardProgress, now: Date = new Date()): boolean {
  return progress.reviews > 0 && new Date(progress.dueAt).getTime() <= now.getTime();
}

/** 未学習か */
export function isNew(progress: CardProgress | undefined): boolean {
  return !progress || progress.reviews === 0;
}

/** 間隔（分）を人間向けの文字列にする */
export function formatInterval(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)}分`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)}時間`;
  const days = hours / 24;
  return `${Math.round(days)}日`;
}

/** grade ボタンの押下で得られる次回間隔のプレビュー（ボタン表示用） */
export function previewInterval(progress: CardProgress, grade: Grade): string {
  const next = applyGrade(progress, grade);
  return formatInterval(next.intervalMinutes);
}
