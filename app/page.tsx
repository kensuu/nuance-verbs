"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProgressSummary, type StatItem } from "@/components/ProgressSummary";
import { StudyModeSelector } from "@/components/StudyModeSelector";
import { MasteryStageSummary } from "@/components/MasteryStageSummary";
import { getProgressStats, type ProgressStats } from "@/lib/progress";
import { STUDY_MODES } from "@/lib/studyPlan";

export default function HomePage() {
  const [stats, setStats] = useState<ProgressStats | null>(null);
  // localStorage を読むので、モードのメタはクライアントで確定させる
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStats(getProgressStats());
    setReady(true);
  }, []);

  const items: StatItem[] = [
    {
      label: "今日の復習",
      value: stats?.dueToday ?? 0,
      accent: (stats?.dueToday ?? 0) > 0 ? "rose" : "slate",
    },
    { label: "新規で学べる", value: stats?.newAvailable ?? 0, accent: "indigo" },
    { label: "学習した語", value: stats?.studiedVerbs ?? 0, accent: "emerald" },
    {
      label: "正答率",
      value: stats ? `${Math.round(stats.accuracy * 100)}%` : "—",
      accent: "amber",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          今日のニュアンス動詞
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          日本語の曖昧な描写から英語の動詞を思い出し、似た語と使い分ける練習をします。
        </p>
      </section>

      <ProgressSummary items={items} />

      {/* 学習モード選択（recommended を目立たせる） */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-800">今日の学習</h2>
        {ready ? (
          <StudyModeSelector modes={STUDY_MODES} />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-400 shadow-sm">
            読み込み中…
          </div>
        )}
      </section>

      {/* 習熟段階サマリー */}
      {stats && <MasteryStageSummary counts={stats.stageCounts} />}

      {/* リンク */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/verbs"
          className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm active:bg-slate-50"
        >
          <div className="text-base font-bold text-slate-800">Verb List</div>
          <div className="mt-0.5 text-xs text-slate-500">
            {stats?.totalVerbs ?? ""}語の一覧・詳細
          </div>
        </Link>
        <Link
          href="/progress"
          className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm active:bg-slate-50"
        >
          <div className="text-base font-bold text-slate-800">Progress</div>
          <div className="mt-0.5 text-xs text-slate-500">習熟・苦手ペア</div>
        </Link>
      </div>
    </div>
  );
}
