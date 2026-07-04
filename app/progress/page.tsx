"use client";

import { useEffect, useState } from "react";
import { ProgressSummary, type StatItem } from "@/components/ProgressSummary";
import { MasteryStageSummary } from "@/components/MasteryStageSummary";
import { ConfusionPairList } from "@/components/ConfusionPairList";
import {
  getProgressStats,
  getRecentSessions,
  resetAllProgress,
  type ProgressStats,
} from "@/lib/progress";
import { STRAND_LABEL_JA } from "@/lib/derive";
import { STUDY_MODES } from "@/lib/studyPlan";
import type { LearningStrand, StudySessionLog } from "@/lib/types";

const STRAND_ORDER: LearningStrand[] = [
  "meaning_focused_input",
  "meaning_focused_output",
  "language_focused_learning",
  "fluency_development",
];

function modeTitle(mode: string): string {
  return STUDY_MODES.find((m) => m.mode === mode)?.title ?? mode;
}

function formatDay(iso: string): string {
  // 端末ローカルの M/D H:MM
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

export default function ProgressPage() {
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [sessions, setSessions] = useState<StudySessionLog[]>([]);

  function reload() {
    setStats(getProgressStats());
    setSessions(getRecentSessions(5));
  }

  useEffect(() => {
    reload();
  }, []);

  if (!stats) {
    return <p className="pt-8 text-center text-sm text-slate-400">読み込み中…</p>;
  }

  const items: StatItem[] = [
    { label: "総語数", value: stats.totalVerbs, accent: "slate" },
    { label: "学習した語", value: stats.studiedVerbs, accent: "emerald" },
    { label: "今日の復習", value: stats.dueToday, accent: "rose" },
    {
      label: "正答率",
      value: `${Math.round(stats.accuracy * 100)}%`,
      accent: "amber",
    },
    { label: "英作文の回数", value: stats.productionCount, accent: "indigo" },
    { label: "スプリント正答", value: stats.fluencyCorrect, accent: "slate" },
  ];

  const strandTotal =
    STRAND_ORDER.reduce((a, s) => a + (stats.strandCounts[s] ?? 0), 0) || 1;

  return (
    <div className="space-y-6">
      <section className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Progress
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          学習の記録は端末内（localStorage）に保存されます。
        </p>
      </section>

      <ProgressSummary items={items} />

      {/* 習熟段階 */}
      <MasteryStageSummary counts={stats.stageCounts} />

      {/* Strand バランス */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 text-sm font-bold text-slate-700">
          学習活動のバランス（4 Strands）
        </div>
        <ul className="space-y-2">
          {STRAND_ORDER.map((s) => {
            const n = stats.strandCounts[s] ?? 0;
            return (
              <li key={s}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{STRAND_LABEL_JA[s]}</span>
                  <span className="font-semibold text-slate-500">{n}回</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-400"
                    style={{ width: `${(n / strandTotal) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 苦手ペア */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-800">苦手ペア</h2>
        <ConfusionPairList pairs={stats.weakPairs} />
      </section>

      {/* 苦手単語 */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-800">苦手単語</h2>
        {stats.weakVerbs.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-400 shadow-sm">
            まだ苦手はありません。
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {stats.weakVerbs.map((w, i) => (
              <a
                key={w.verb.id}
                href={`/verbs/${w.verb.id}`}
                className={`flex items-center justify-between px-4 py-3 active:bg-slate-50 ${
                  i > 0 ? "border-t border-slate-100" : ""
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900">{w.verb.lemma}</div>
                  <div className="text-xs text-slate-500">{w.verb.core_ja}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-rose-600">
                    正答 {Math.round(w.rate * 100)}%
                  </div>
                  <div className="text-[10px] text-slate-400">
                    誤答 {w.wrong} / {w.total}
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* 最近のセッション */}
      {sessions.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800">最近のセッション</h2>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {sessions.map((s, i) => (
              <div
                key={s.id}
                className={`flex items-center justify-between px-4 py-3 ${
                  i > 0 ? "border-t border-slate-100" : ""
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-slate-800">
                    {modeTitle(s.mode)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {formatDay(s.startedAt)}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                  {s.cardIds.length}問
                  {s.correctCount + s.wrongCount > 0 && (
                    <>
                      {" "}
                      / 正答 {s.correctCount}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* リセット */}
      <section className="pt-2">
        <button
          onClick={() => {
            if (window.confirm("すべての学習記録を消去します。よろしいですか？")) {
              resetAllProgress();
              reload();
            }
          }}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 text-sm font-medium text-slate-400 active:bg-slate-50"
        >
          学習記録をリセット
        </button>
      </section>
    </div>
  );
}
