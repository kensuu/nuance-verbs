"use client";

// Home の学習モード選択。recommended を一番目立たせる。

import Link from "next/link";
import type { StudyModeMeta } from "@/lib/studyPlan";

export function StudyModeSelector({ modes }: { modes: StudyModeMeta[] }) {
  const recommended = modes.find((m) => m.mode === "recommended");
  const others = modes.filter((m) => m.mode !== "recommended");

  return (
    <div className="space-y-3">
      {recommended && (
        <Link
          href={`/study?mode=${recommended.mode}`}
          aria-disabled={recommended.count() === 0}
          className={`block rounded-2xl p-5 shadow-sm transition ${
            recommended.count() === 0
              ? "pointer-events-none bg-slate-200"
              : "bg-indigo-600 active:bg-indigo-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-white">
              <div className="flex items-center gap-2 text-lg font-bold">
                <span aria-hidden>{recommended.emoji}</span>
                {recommended.title}
              </div>
              <p className="mt-1 text-sm text-indigo-100">
                {recommended.description}
              </p>
            </div>
          </div>
          <div className="mt-3 inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-bold text-white">
            {recommended.count()} 問を開始 →
          </div>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3">
        {others.map((m) => {
          const n = m.count();
          const disabled = n === 0;
          return (
            <Link
              key={m.mode}
              href={`/study?mode=${m.mode}`}
              aria-disabled={disabled}
              className={`rounded-2xl border p-4 shadow-sm transition ${
                disabled
                  ? "pointer-events-none border-slate-100 bg-slate-50 opacity-60"
                  : "border-slate-200 bg-white active:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <span aria-hidden>{m.emoji}</span>
                {m.title}
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                {m.description}
              </p>
              <div className="mt-2 text-xs font-semibold text-indigo-600">
                {disabled ? "対象なし" : `${n}問`}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
