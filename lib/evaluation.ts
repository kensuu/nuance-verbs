// ============================================================
// production カードの簡易判定
// AIは使わない。target lemma / past / acceptable が含まれるかだけを見る。
// 将来 AI 添削に差し替えられるよう、ここに判定を集約する。
// ============================================================

import type { Verb } from "./types";

export interface ProductionEvaluation {
  containsLemma: boolean;
  containsPast: boolean;
  containsAcceptable: boolean;
  /** 目標語（いずれかの形）を使えているか */
  usedTargetVerb: boolean;
}

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function evaluateProduction(
  input: string,
  verb: Verb
): ProductionEvaluation {
  const tokens = new Set(tokenize(input));
  const has = (w: string) => tokens.has(w.toLowerCase());

  const containsLemma = has(verb.lemma);
  const containsPast = has(verb.past);
  const acceptable = verb.acceptable_answers ?? [];
  const containsAcceptable = acceptable.some((a) => has(a));

  return {
    containsLemma,
    containsPast,
    containsAcceptable,
    usedTargetVerb: containsLemma || containsPast || containsAcceptable,
  };
}
