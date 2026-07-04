// 混同ペア（間違えた選択肢と正解の組）の一覧。

import Link from "next/link";
import type { WeakPairView } from "@/lib/progress";

export function ConfusionPairList({ pairs }: { pairs: WeakPairView[] }) {
  if (pairs.length === 0) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-400 shadow-sm">
        混同したペアが見つかるとここに出ます。使い分けドリルの対象になります。
      </p>
    );
  }
  return (
    <div className="space-y-2">
      {pairs.map((p) => (
        <Link
          key={`${p.correctVerb.id}-${p.chosenLabel}`}
          href={`/verbs/${p.correctVerb.id}`}
          className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:bg-slate-50"
        >
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold">
              <span className="text-emerald-700">{p.correctVerb.lemma}</span>
              <span className="mx-1 text-slate-300">↔</span>
              <span className="text-rose-600">{p.chosenLabel}</span>
            </div>
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
              {p.count}回
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            {p.difference_ja}
          </p>
        </Link>
      ))}
    </div>
  );
}
