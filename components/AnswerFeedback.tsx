// 回答後のフィードバック。表示順（spec 8）:
// 1 正誤 → 2 正解 → 3 自分の回答 → 4 一言の差分 → 5 記憶フック
// → 6 minimal pair 比較 → 7 common patterns → 8 Grade
// production は自動採点せず、模範解答と目標語チェックを表示。

import type { Card, Grade, Verb } from "@/lib/types";
import { primaryAnswer } from "@/lib/check";
import { getVerbById } from "@/lib/data";
import { evaluateProduction } from "@/lib/evaluation";
import { getCardProgress } from "@/lib/progress";
import { MemoryHookCard } from "./MemoryHookCard";
import { MinimalPairComparison } from "./MinimalPairComparison";
import { NoticingCard } from "./NoticingCard";
import { GradeButtons } from "./GradeButtons";
import { SpeakButton } from "./SpeakButton";
import { PatternChips } from "./PatternChips";
import { RegisterNote } from "./RegisterNote";

/** 間違えた選択肢について「なぜそれではないか」を作る */
function wrongChoiceReason(verb: Verb, chosenVerbId?: string): string | null {
  if (!chosenVerbId || chosenVerbId === verb.id) return null;
  const chosen = getVerbById(chosenVerbId);
  const mp = verb.minimal_pairs.find(
    (m) => m.verb.toLowerCase() === (chosen?.lemma ?? "").toLowerCase()
  );
  if (mp) {
    return `${chosen?.lemma ?? "その語"} は${mp.difference_ja} この場面では ${verb.lemma}（${verb.core_ja}）が自然です。`;
  }
  if (chosen) {
    return `${chosen.lemma} は「${chosen.core_ja}」の感じ。この場面では ${verb.lemma}（${verb.core_ja}）が自然です。`;
  }
  return null;
}

export function AnswerFeedback({
  card,
  verb,
  correct,
  userInput,
  chosenVerbId,
  onGrade,
}: {
  card: Card;
  verb: Verb;
  correct: boolean;
  userInput?: string;
  chosenVerbId?: string;
  onGrade: (g: Grade) => void;
}) {
  const progress = getCardProgress(card.id);
  const isProduction = card.type === "production";
  const answer = primaryAnswer(card);
  const reason = correct ? null : wrongChoiceReason(verb, chosenVerbId);

  // 読み上げ用の完成文：answer_en が無い cloze 等は空所に正解を埋めて作る
  const completedSentence =
    card.answer_en ??
    (card.prompt_en && /_{2,}/.test(card.prompt_en)
      ? card.prompt_en.replace(/_{2,}/g, answer)
      : undefined);

  // production 用の目標語チェック
  const prodEval = isProduction && userInput
    ? evaluateProduction(userInput, verb)
    : null;

  return (
    <div className="space-y-4">
      {/* 1-3: 正誤・正解・自分の回答 */}
      {isProduction ? (
        <div className="rounded-2xl bg-emerald-50 p-4 text-center shadow-sm">
          <div className="text-sm font-bold text-emerald-800">
            📝 英作文を確認しましょう
          </div>
          {prodEval && (
            <div
              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                prodEval.usedTargetVerb
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {prodEval.usedTargetVerb
                ? `✓ 目標語「${verb.lemma}」を使えています`
                : `目標語「${verb.lemma}」を使ってみましょう`}
            </div>
          )}
        </div>
      ) : (
        <div
          className={`rounded-2xl p-4 text-center shadow-sm ${
            correct ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
          }`}
        >
          <div className="text-sm font-bold">
            {correct ? "◎ 正解！" : "✕ 覚えよう"}
          </div>
          <div className="mt-1 flex items-center justify-center gap-2">
            <span className="text-2xl font-bold tracking-tight">{answer}</span>
            <SpeakButton text={answer} rate={0.9} size="sm" />
          </div>
          {completedSentence && (
            <div className="mt-1 flex items-center justify-center gap-2">
              <span className="text-sm text-slate-500">{completedSentence}</span>
              <SpeakButton text={completedSentence} size="sm" />
            </div>
          )}
        </div>
      )}

      {/* 自分の回答（不正解 or production のとき） */}
      {userInput && (!correct || isProduction) && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm">
          <span className="text-slate-400">あなたの回答: </span>
          <span className="font-medium text-slate-700">{userInput}</span>
        </div>
      )}

      {/* production: 模範解答 */}
      {isProduction && card.sample_answers && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
          <div className="mb-1 text-sm font-bold text-emerald-700">模範解答</div>
          <ul className="space-y-1.5">
            {card.sample_answers.map((s) => (
              <li key={s} className="flex items-center justify-between gap-2">
                <span className="text-[15px] text-slate-900">{s}</span>
                <SpeakButton text={s} size="sm" />
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            意味が近くても、このアプリでは{verb.core_ja}を1語で表す{" "}
            <b>{verb.lemma}</b> を使えるようにするのが目標です。
          </p>
        </div>
      )}

      {/* 4: 一言の差分 / なぜその選択肢ではないか */}
      {reason && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-relaxed text-rose-900 shadow-sm">
          {reason}
        </div>
      )}
      {!reason && card.explanation_ja && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm">
          {card.explanation_ja}
        </div>
      )}

      {/* Noticing: neutral vs nuanced */}
      <NoticingCard verb={verb} />

      {/* 5: 記憶フック */}
      <MemoryHookCard verb={verb} />

      {/* 6: minimal pair 比較（間違えた相手を強調） */}
      <MinimalPairComparison
        lemma={verb.lemma}
        pairs={verb.minimal_pairs}
        highlightVerb={
          chosenVerbId ? getVerbById(chosenVerbId)?.lemma : undefined
        }
      />

      {/* 7: common patterns（チャンク） */}
      {verb.common_patterns.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 text-sm font-bold text-slate-700">
            よく使う形（タップで読み上げ＆解説）
          </div>
          <PatternChips patterns={verb.common_patterns} />
        </div>
      )}

      {/* 話し言葉では？（使用域） */}
      <RegisterNote verb={verb} />

      {/* 8: Grade */}
      <div className="pt-1">
        <div className="mb-2 text-center text-xs text-slate-400">
          {isProduction
            ? "自己評価してください（自動採点はしません）"
            : "手ごたえは？ 次回の出題タイミングが決まります"}
        </div>
        <GradeButtons progress={progress} onGrade={onGrade} />
      </div>
    </div>
  );
}
