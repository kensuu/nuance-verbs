// 「話し言葉では？」— この動詞の使用域（会話OK/使い方しだい/書き言葉寄り）と、
// 会話での自然な言い方を示すカード。

import type { RegisterLevel, Verb } from "@/lib/types";
import { SpeakButton } from "./SpeakButton";

const LEVEL_META: Record<
  RegisterLevel,
  { label: string; badge: string; border: string }
> = {
  spoken: {
    label: "会話でもそのまま◎",
    badge: "bg-emerald-100 text-emerald-700",
    border: "border-slate-200",
  },
  both: {
    label: "使い方しだい",
    badge: "bg-amber-100 text-amber-700",
    border: "border-amber-200",
  },
  written: {
    label: "書き言葉寄り（小説・描写）",
    badge: "bg-violet-100 text-violet-700",
    border: "border-violet-200",
  },
};

export function RegisterNote({ verb }: { verb: Verb }) {
  const r = verb.register;
  if (!r) return null;
  const meta = LEVEL_META[r.level];

  return (
    <div className={`rounded-2xl border bg-white p-4 shadow-sm ${meta.border}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
          <span aria-hidden>🗣️</span>
          <span>話し言葉では？</span>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.badge}`}
        >
          {meta.label}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.note_ja}</p>
      {r.spoken_en && (
        <div className="mt-2 flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3">
          <div>
            <div className="text-[11px] font-semibold text-slate-400">
              会話ならこう
            </div>
            <div className="text-[15px] text-slate-800">{r.spoken_en}</div>
          </div>
          <SpeakButton text={r.spoken_en} size="sm" />
        </div>
      )}
    </div>
  );
}
