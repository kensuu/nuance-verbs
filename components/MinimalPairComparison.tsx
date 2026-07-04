// 似ている語との違いを比較表で示す。
// highlightVerb を渡すと、間違えた相手の行を強調する。

import type { MinimalPair } from "@/lib/types";

export function MinimalPairComparison({
  lemma,
  pairs,
  highlightVerb,
}: {
  lemma: string;
  pairs: MinimalPair[];
  highlightVerb?: string;
}) {
  if (!pairs || pairs.length === 0) return null;
  const hl = highlightVerb?.toLowerCase();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 text-sm font-bold text-slate-700">
        似ている語との違い
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-100">
        <table className="w-full text-left text-sm">
          <tbody>
            {pairs.map((p, i) => {
              const isHl = hl && p.verb.toLowerCase() === hl;
              return (
                <tr
                  key={p.verb}
                  className={
                    isHl
                      ? "bg-rose-50"
                      : i % 2 === 0
                        ? "bg-slate-50"
                        : "bg-white"
                  }
                >
                  <td
                    className={`w-24 whitespace-nowrap border-r border-slate-100 px-3 py-2 align-top font-semibold ${
                      isHl ? "text-rose-700" : "text-indigo-700"
                    }`}
                  >
                    {lemma}
                    <span className="mx-1 text-slate-300">vs</span>
                    <br />
                    {p.verb}
                  </td>
                  <td className="px-3 py-2 leading-relaxed text-slate-700">
                    {p.difference_ja}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
