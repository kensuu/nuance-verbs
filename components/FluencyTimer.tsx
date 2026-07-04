"use client";

// 流暢性スプリント用の簡易タイマー（1問15秒目安）。
// 時間切れの厳密処理はしない（表示のみ）。key を変えると各問でリセットされる。

import { useEffect, useState } from "react";

export function FluencyTimer({ seconds = 15 }: { seconds?: number }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    setLeft(seconds);
    const id = setInterval(() => {
      setLeft((v) => (v > 0 ? v - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [seconds]);

  const pct = (left / seconds) * 100;
  const urgent = left <= 5;

  return (
    <div className="flex items-center gap-2">
      <span aria-hidden>⏱️</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all ${
            urgent ? "bg-rose-500" : "bg-amber-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span
        className={`w-8 text-right text-xs font-bold tabular-nums ${
          urgent ? "text-rose-600" : "text-slate-500"
        }`}
      >
        {left}s
      </span>
    </div>
  );
}
