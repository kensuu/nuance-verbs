// Again / Hard / Good / Easy の自己評価ボタン（次回間隔プレビュー付き）

import type { CardProgress, Grade } from "@/lib/types";
import { previewInterval } from "@/lib/srs";

const BUTTONS: { grade: Grade; label: string; className: string }[] = [
  {
    grade: "again",
    label: "Again",
    className: "bg-rose-100 text-rose-700 active:bg-rose-200",
  },
  {
    grade: "hard",
    label: "Hard",
    className: "bg-orange-100 text-orange-700 active:bg-orange-200",
  },
  {
    grade: "good",
    label: "Good",
    className: "bg-emerald-100 text-emerald-700 active:bg-emerald-200",
  },
  {
    grade: "easy",
    label: "Easy",
    className: "bg-sky-100 text-sky-700 active:bg-sky-200",
  },
];

export function GradeButtons({
  progress,
  onGrade,
}: {
  progress: CardProgress;
  onGrade: (g: Grade) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {BUTTONS.map((b) => (
        <button
          key={b.grade}
          onClick={() => onGrade(b.grade)}
          className={`flex flex-col items-center rounded-xl py-3 font-bold transition ${b.className}`}
        >
          <span className="text-sm">{b.label}</span>
          <span className="mt-0.5 text-[10px] font-medium opacity-70">
            {previewInterval(progress, b.grade)}
          </span>
        </button>
      ))}
    </div>
  );
}
