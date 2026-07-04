// 習熟段階ごとの語数を、積み上げバーと内訳で表示する。

import type { MasteryStage } from "@/lib/types";
import { STAGE_LABEL_JA, STAGE_ORDER } from "@/lib/progress";

const STAGE_COLOR: Record<MasteryStage, string> = {
  new: "bg-slate-200",
  recognition: "bg-sky-300",
  controlled_recall: "bg-indigo-400",
  contrastive_recall: "bg-violet-500",
  production: "bg-emerald-500",
  fluency: "bg-amber-500",
};

const STAGE_TEXT: Record<MasteryStage, string> = {
  new: "text-slate-500",
  recognition: "text-sky-600",
  controlled_recall: "text-indigo-600",
  contrastive_recall: "text-violet-600",
  production: "text-emerald-600",
  fluency: "text-amber-600",
};

export function MasteryStageSummary({
  counts,
  compact = false,
}: {
  counts: Record<MasteryStage, number>;
  compact?: boolean;
}) {
  // new を除いた「習得ステージ」を表示（fluency→recognition の順）
  const stages = STAGE_ORDER.filter((s) => s !== "new").reverse();
  const learned = stages.map((s) => counts[s]).reduce((a, b) => a + b, 0);
  const total = STAGE_ORDER.map((s) => counts[s]).reduce((a, b) => a + b, 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-baseline justify-between">
        <div className="text-sm font-bold text-slate-700">習熟段階</div>
        <div className="text-xs text-slate-400">
          学習中 {learned} / 全 {total} 語
        </div>
      </div>

      {/* 積み上げバー */}
      <div className="mb-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        {STAGE_ORDER.filter((s) => s !== "new").map((s) =>
          counts[s] > 0 ? (
            <div
              key={s}
              className={STAGE_COLOR[s]}
              style={{ width: `${(counts[s] / Math.max(1, total)) * 100}%` }}
              title={`${STAGE_LABEL_JA[s]}: ${counts[s]}`}
            />
          ) : null
        )}
      </div>

      {!compact && (
        <ul className="space-y-1.5">
          {stages.map((s) => (
            <li key={s} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full ${STAGE_COLOR[s]}`}
                />
                <span className="text-slate-600">{STAGE_LABEL_JA[s]}</span>
              </span>
              <span className={`font-bold ${STAGE_TEXT[s]}`}>
                {counts[s]}語
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
