"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { StudyCard } from "@/components/StudyCard";
import { AnswerFeedback } from "@/components/AnswerFeedback";
import { NoticingCard } from "@/components/NoticingCard";
import { MemoryHookCard } from "@/components/MemoryHookCard";
import { SpeakButton } from "@/components/SpeakButton";
import { PatternChips } from "@/components/PatternChips";
import {
  getCardProgress,
  logSession,
  recordResult,
} from "@/lib/progress";
import { buildSession, STUDY_MODES } from "@/lib/studyPlan";
import { applyGrade } from "@/lib/srs";
import { verbIdForAnswer } from "@/lib/derive";
import type { Grade, StudyItem, StudyMode } from "@/lib/types";

const VALID_MODES = new Set<StudyMode>([
  "recommended",
  "quick_review",
  "new_words",
  "confusion_drill",
  "fluency_sprint",
]);

interface Answered {
  correct: boolean;
  input: string;
  chosenVerbId?: string;
}

function StudyInner() {
  const params = useSearchParams();
  const rawMode = params.get("mode") as StudyMode | null;
  const mode: StudyMode =
    rawMode && VALID_MODES.has(rawMode) ? rawMode : "recommended";
  const modeMeta = STUDY_MODES.find((m) => m.mode === mode);

  const [session, setSession] = useState<StudyItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [doneCount, setDoneCount] = useState(0);

  const startedAt = useRef<string>("");
  const stats = useRef({ correct: 0, wrong: 0 });
  const cardIds = useRef<string[]>([]);
  const logged = useRef(false);

  useEffect(() => {
    startedAt.current = new Date().toISOString();
    setSession(buildSession(mode));
  }, [mode]);

  const current = session ? session[index] : undefined;
  const total = session?.length ?? 0;
  const progressPct = useMemo(
    () => (total > 0 ? Math.round((doneCount / total) * 100) : 0),
    [doneCount, total]
  );

  // セッション完了時に一度だけログ保存
  useEffect(() => {
    if (session && session.length > 0 && index >= session.length && !logged.current) {
      logged.current = true;
      logSession({
        id: `${startedAt.current}-${mode}`,
        startedAt: startedAt.current,
        endedAt: new Date().toISOString(),
        mode,
        cardIds: cardIds.current,
        correctCount: stats.current.correct,
        wrongCount: stats.current.wrong,
      });
    }
  }, [session, index, mode]);

  function advance() {
    setAnswered(null);
    setDoneCount((c) => c + 1);
    setIndex((i) => i + 1);
  }

  // noticing（導入）を「覚えた」→ recognition 段階へ、採点なしで次へ
  function handleLearned() {
    if (!current) return;
    const updated = applyGrade(getCardProgress(current.card.id), "good");
    recordResult(
      { card: current.card, verb: current.verb, correct: true, grade: "good", mode },
      updated
    );
    cardIds.current.push(current.card.id);
    advance();
  }

  function handleAnswer(input: string, correct: boolean) {
    const chosenVerbId = verbIdForAnswer(input);
    setAnswered({ correct, input, chosenVerbId });
  }

  function handleGrade(grade: Grade) {
    if (!current || !answered) return;
    const updated = applyGrade(getCardProgress(current.card.id), grade);
    recordResult(
      {
        card: current.card,
        verb: current.verb,
        correct: answered.correct,
        grade,
        mode,
        chosenText: answered.input,
        chosenVerbId: answered.chosenVerbId,
      },
      updated
    );
    cardIds.current.push(current.card.id);
    if (answered.correct) stats.current.correct += 1;
    else stats.current.wrong += 1;
    advance();
  }

  function restart() {
    logged.current = false;
    startedAt.current = new Date().toISOString();
    stats.current = { correct: 0, wrong: 0 };
    cardIds.current = [];
    setSession(buildSession(mode));
    setIndex(0);
    setDoneCount(0);
    setAnswered(null);
  }

  if (!session) {
    return <p className="pt-8 text-center text-sm text-slate-400">読み込み中…</p>;
  }

  if (session.length === 0) {
    return (
      <div className="space-y-4 pt-8 text-center">
        <p className="text-4xl">🎉</p>
        <p className="text-slate-600">
          「{modeMeta?.title}」の対象がありません。
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
        >
          ホームへ
        </Link>
      </div>
    );
  }

  if (index >= session.length) {
    const { correct, wrong } = stats.current;
    const answeredCount = correct + wrong;
    return (
      <div className="space-y-5 pt-8 text-center">
        <p className="text-5xl">✅</p>
        <div>
          <h2 className="text-xl font-bold text-slate-900">セッション完了！</h2>
          <p className="mt-1 text-sm text-slate-500">
            {session.length}問を学習
            {answeredCount > 0 && (
              <>
                {" "}
                / 正答 {correct}・誤答 {wrong}
              </>
            )}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={restart}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-6 py-3 font-bold text-indigo-700"
          >
            もう一度
          </button>
          <Link
            href="/"
            className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
          >
            ホームへ
          </Link>
          <Link
            href="/progress"
            className="rounded-xl px-6 py-3 font-medium text-slate-500"
          >
            進捗を見る
          </Link>
        </div>
      </div>
    );
  }

  const isNoticing = current?.card.type === "noticing";

  return (
    <div className="space-y-5">
      {/* ヘッダー：モード + 進捗 */}
      <div className="flex items-center gap-3">
        <Link href="/" className="text-sm text-slate-400" aria-label="中断">
          ✕
        </Link>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="w-12 text-right text-xs tabular-nums text-slate-400">
          {index + 1}/{total}
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span aria-hidden>{modeMeta?.emoji}</span>
        <span className="font-semibold text-slate-500">{modeMeta?.title}</span>
      </div>

      {/* noticing（導入）：フックを見せてから進む */}
      {current && isNoticing && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {current.verb.lemma}
              </span>
              <span className="text-sm text-slate-400">
                / {current.verb.past}
              </span>
              <SpeakButton
                text={`${current.verb.lemma}. ${current.verb.past}.`}
                rate={0.9}
                size="sm"
                className="ml-auto"
              />
            </div>
            <p className="mt-1 text-[15px] font-semibold text-slate-800">
              {current.verb.core_ja}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {current.verb.nuance_ja}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              核: {current.verb.core_metaphor_ja}
            </p>
          </div>
          <NoticingCard verb={current.verb} />
          <MemoryHookCard verb={current.verb} />
          {current.verb.common_patterns.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-2 text-sm font-bold text-slate-700">
                よく使う形（チャンクで覚える・タップで読み上げ）
              </div>
              <PatternChips patterns={current.verb.common_patterns} />
            </div>
          )}
          <button
            onClick={handleLearned}
            className="w-full rounded-xl bg-indigo-600 py-3.5 text-base font-bold text-white active:bg-indigo-700"
          >
            覚えた、次へ →
          </button>
        </div>
      )}

      {/* 出題 */}
      {current && !isNoticing && !answered && (
        <StudyCard
          key={current.card.id}
          card={current.card}
          verb={current.verb}
          mode={mode}
          onAnswer={handleAnswer}
        />
      )}

      {/* フィードバック */}
      {current && !isNoticing && answered && (
        <AnswerFeedback
          card={current.card}
          verb={current.verb}
          correct={answered.correct}
          userInput={answered.input}
          chosenVerbId={answered.chosenVerbId}
          onGrade={handleGrade}
        />
      )}
    </div>
  );
}

export default function StudyPage() {
  return (
    <Suspense
      fallback={
        <p className="pt-8 text-center text-sm text-slate-400">読み込み中…</p>
      }
    >
      <StudyInner />
    </Suspense>
  );
}
