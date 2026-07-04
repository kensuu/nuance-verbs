"use client";

// よく使う形（チャンク）のチップ。タップするとそのまま読み上げる。
// 3箇所（Feedback / Verb Detail / 新規学習の導入）で共用。

import { speakEnglish } from "@/lib/speech";

export function PatternChips({
  patterns,
  tone = "slate",
  size = "sm",
}: {
  patterns: string[];
  tone?: "slate" | "indigo";
  size?: "sm" | "md";
}) {
  if (!patterns || patterns.length === 0) return null;

  const toneCls =
    tone === "indigo"
      ? "border border-indigo-200 bg-white text-indigo-800"
      : "bg-slate-100 text-slate-600";
  const sizeCls =
    size === "md" ? "px-2.5 py-1.5 text-sm font-medium" : "px-2.5 py-1 text-xs";

  return (
    <ul className="flex flex-wrap gap-2">
      {patterns.map((p) => (
        <li key={p}>
          <button
            type="button"
            onClick={() => speakEnglish(p, 0.9)}
            className={`flex items-center gap-1.5 rounded-lg transition active:opacity-60 ${toneCls} ${sizeCls}`}
            aria-label={`「${p}」を読み上げる`}
          >
            <span aria-hidden className="text-[10px] opacity-60">
              🔊
            </span>
            {p}
          </button>
        </li>
      ))}
    </ul>
  );
}
