// Noticing（気づき）カード：中立文と、ニュアンスのある文を並べて差分に気づかせる。
// 「なぜ walk ではなく stagger なのか」を可視化する。両文とも読み上げ可能。

import type { Verb } from "@/lib/types";
import { noticingInfo } from "@/lib/derive";
import { SpeakButton } from "./SpeakButton";

export function NoticingCard({ verb }: { verb: Verb }) {
  const { neutral, nuanced, difference } = noticingInfo(verb);
  const neutralBase = verb.neutral.split(/[\s/]+/)[0];

  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 shadow-sm">
      <div className="mb-2 flex items-center gap-1.5 text-sm font-bold text-sky-700">
        <span aria-hidden>🔍</span>
        <span>気づき — なぜこの動詞？</span>
      </div>

      <div className="space-y-2">
        {neutral && (
          <div className="flex items-start justify-between gap-2 rounded-xl bg-white/70 p-3">
            <div>
              <div className="text-[11px] font-semibold text-slate-400">
                中立: {neutralBase}
              </div>
              <div className="text-[15px] text-slate-600">{neutral}</div>
            </div>
            <SpeakButton text={neutral} size="sm" />
          </div>
        )}
        <div className="flex items-start justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-sky-200">
          <div>
            <div className="text-[11px] font-semibold text-sky-600">
              ニュアンス: {verb.lemma}
            </div>
            <div className="text-[15px] font-medium text-slate-900">
              {nuanced}
            </div>
          </div>
          <SpeakButton text={nuanced} size="sm" />
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-sky-900">{difference}</p>
    </div>
  );
}
