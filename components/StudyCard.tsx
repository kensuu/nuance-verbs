"use client";

// 出題（回答前）の画面。カードタイプごとに入力欄 / 選択肢 / 英作文を出し分ける。
// noticing（導入）は Study ページ側で別画面として扱う。

import { useState } from "react";
import type { Card, StudyMode, Verb } from "@/lib/types";
import { isCorrect } from "@/lib/check";
import { evaluateProduction } from "@/lib/evaluation";
import {
  CARD_TYPE_LABEL_JA,
  getCardDifficulty,
  getCardStrand,
  STRAND_LABEL_JA,
} from "@/lib/derive";
import { FluencyTimer } from "./FluencyTimer";

/** 穴あき英文を、空所を強調して表示 */
function BlankSentence({ text }: { text: string }) {
  const parts = text.split(/(_{2,})/g);
  return (
    <p className="text-lg leading-relaxed text-slate-800">
      {parts.map((part, i) =>
        /_{2,}/.test(part) ? (
          <span
            key={i}
            className="mx-1 inline-block min-w-16 border-b-2 border-indigo-400 align-middle"
          >
            &nbsp;
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

function DifficultyDots({ level }: { level: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`難易度${level}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${
            i <= level ? "bg-indigo-400" : "bg-slate-200"
          }`}
        />
      ))}
    </span>
  );
}

export function StudyCard({
  card,
  verb,
  mode,
  onAnswer,
}: {
  card: Card;
  verb: Verb;
  mode?: StudyMode;
  onAnswer: (input: string, correct: boolean) => void;
}) {
  const [text, setText] = useState("");

  const isChoice = !!card.choices && card.choices.length > 0;
  const isProduction = card.type === "production";
  const isInput = !isChoice && !isProduction;
  const showTimer = card.type === "fluency" || mode === "fluency_sprint";

  const difficulty = getCardDifficulty(card);
  const strand = getCardStrand(card);

  function submitText() {
    const value = text.trim();
    if (!value) return;
    onAnswer(value, isCorrect(card, value));
  }

  function submitProduction() {
    const value = text.trim();
    // 自動採点はしない。目標語を使えたかだけを correct として扱う。
    const ev = evaluateProduction(value, verb);
    onAnswer(value, ev.usedTargetVerb);
  }

  function submitChoice(choice: string) {
    onAnswer(choice, isCorrect(card, choice));
  }

  return (
    <div className="space-y-5">
      {/* メタ情報：タイプ / strand / 難易度 */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          {CARD_TYPE_LABEL_JA[card.type]}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-500">
          {STRAND_LABEL_JA[strand]}
        </span>
        <span className="ml-auto">
          <DifficultyDots level={difficulty} />
        </span>
      </div>

      {showTimer && <FluencyTimer key={card.id} seconds={15} />}

      {/* プロンプト部 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {isProduction && (
          <div className="mb-2 text-xs font-semibold text-emerald-600">
            この場面を、英語1文で表現してください（目標語: {verb.lemma}）
          </div>
        )}
        {card.prompt_ja && (
          <p className="mb-3 text-lg font-bold leading-relaxed text-slate-900">
            {card.prompt_ja}
          </p>
        )}
        {card.prompt_en && <BlankSentence text={card.prompt_en} />}
        {!card.prompt_en && isInput && (
          <p className="text-sm text-slate-400">英語の動詞を入力してください</p>
        )}
      </div>

      {/* 入力式（jp_to_en / cloze / fluency入力） */}
      {isInput && (
        <div className="space-y-3">
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitText()}
            placeholder="動詞を入力（過去形など）"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            onClick={submitText}
            disabled={!text.trim()}
            className="w-full rounded-xl bg-indigo-600 py-3.5 text-base font-bold text-white transition active:bg-indigo-700 disabled:opacity-40"
          >
            答え合わせ
          </button>
          <button
            onClick={() => onAnswer("", false)}
            className="w-full rounded-xl py-2.5 text-sm font-medium text-slate-400 transition active:text-slate-600"
          >
            わからない（答えを見る）
          </button>
        </div>
      )}

      {/* 英作文（production：自動採点なし） */}
      {isProduction && (
        <div className="space-y-3">
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="例：He stormed out of the room."
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
          <button
            onClick={submitProduction}
            disabled={!text.trim()}
            className="w-full rounded-xl bg-emerald-600 py-3.5 text-base font-bold text-white transition active:bg-emerald-700 disabled:opacity-40"
          >
            模範解答を見る
          </button>
        </div>
      )}

      {/* 選択式（mc / contrast / context / fluency選択） */}
      {isChoice && card.choices && (
        <div className="grid grid-cols-1 gap-2.5">
          {card.choices.map((choice) => (
            <button
              key={choice}
              onClick={() => submitChoice(choice)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-4 text-left text-lg font-medium text-slate-800 shadow-sm transition active:border-indigo-400 active:bg-indigo-50"
            >
              {choice}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
