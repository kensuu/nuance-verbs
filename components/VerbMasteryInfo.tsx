"use client";

// Verb Detail 用：この語の習熟段階と、この語が絡む混同ペアを localStorage から表示。

import { useEffect, useState } from "react";
import { getVerbById } from "@/lib/data";
import { loadApp, getVerbProgress, STAGE_LABEL_JA } from "@/lib/progress";
import type { MasteryStage } from "@/lib/types";

const STAGE_BADGE: Record<MasteryStage, string> = {
  new: "bg-slate-100 text-slate-500",
  recognition: "bg-sky-100 text-sky-700",
  controlled_recall: "bg-indigo-100 text-indigo-700",
  contrastive_recall: "bg-violet-100 text-violet-700",
  production: "bg-emerald-100 text-emerald-700",
  fluency: "bg-amber-100 text-amber-700",
};

interface PairRow {
  otherLemma: string;
  count: number;
}

export function VerbMasteryInfo({ verbId }: { verbId: string }) {
  const [stage, setStage] = useState<MasteryStage | null>(null);
  const [pairs, setPairs] = useState<PairRow[]>([]);

  useEffect(() => {
    setStage(getVerbProgress(verbId).stage);
    const app = loadApp();
    const rows: PairRow[] = app.confusionPairs
      .filter((p) => p.correctVerbId === verbId || p.chosenVerbId === verbId)
      .map((p) => {
        const otherId = p.correctVerbId === verbId ? p.chosenVerbId : p.correctVerbId;
        return { otherLemma: getVerbById(otherId)?.lemma ?? otherId, count: p.count };
      });
    setPairs(rows);
  }, [verbId]);

  if (!stage) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-slate-700">あなたの習熟度</span>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STAGE_BADGE[stage]}`}
        >
          {STAGE_LABEL_JA[stage]}
        </span>
      </div>
      {pairs.length > 0 && (
        <div className="mt-3">
          <div className="text-xs font-semibold text-slate-500">
            この語で間違えやすい相手
          </div>
          <div className="mt-1 flex flex-wrap gap-2">
            {pairs.map((p) => (
              <span
                key={p.otherLemma}
                className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs text-rose-600"
              >
                {p.otherLemma} ×{p.count}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
