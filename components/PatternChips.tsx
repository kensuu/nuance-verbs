"use client";

// よく使う形（チャンク）のチップ。タップすると読み上げ＋「なぜその前置詞か」の解説を表示。
// 3箇所（Feedback / Verb Detail / 新規学習の導入）で共用。

import { useState } from "react";
import { speakEnglish } from "@/lib/speech";
import { explainPattern } from "@/lib/patternExplain";

export function PatternChips({
  patterns,
  tone = "slate",
  size = "sm",
}: {
  patterns: string[];
  tone?: "slate" | "indigo";
  size?: "sm" | "md";
}) {
  const [selected, setSelected] = useState<string | null>(null);

  if (!patterns || patterns.length === 0) return null;

  const baseCls =
    tone === "indigo"
      ? "border border-indigo-200 bg-white text-indigo-800"
      : "bg-slate-100 text-slate-600";
  const activeCls =
    tone === "indigo"
      ? "border border-indigo-500 bg-indigo-600 text-white"
      : "bg-indigo-600 text-white";
  const sizeCls =
    size === "md" ? "px-2.5 py-1.5 text-sm font-medium" : "px-2.5 py-1 text-xs";

  const exp = selected ? explainPattern(selected) : null;

  function handleTap(p: string) {
    speakEnglish(p, 0.9);
    setSelected(p);
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        {patterns.map((p) => {
          const isActive = p === selected;
          return (
            <li key={p}>
              <button
                type="button"
                onClick={() => handleTap(p)}
                className={`flex items-center gap-1.5 rounded-lg transition active:opacity-70 ${
                  isActive ? activeCls : baseCls
                } ${sizeCls}`}
                aria-label={`「${p}」を読み上げて解説を見る`}
                aria-pressed={isActive}
              >
                <span aria-hidden className="text-[10px] opacity-60">
                  🔊
                </span>
                {p}
              </button>
            </li>
          );
        })}
      </ul>

      {/* 解説パネル */}
      {selected && exp && (
        <div className="mt-3 rounded-xl border border-indigo-200 bg-white p-3 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-400">
                {selected}
              </div>
              <div className="mt-0.5 text-sm font-bold text-indigo-700">
                {exp.title}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="解説を閉じる"
              className="shrink-0 rounded-full px-1.5 text-slate-300 active:text-slate-500"
            >
              ✕
            </button>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            {exp.body}
          </p>
        </div>
      )}
    </div>
  );
}
