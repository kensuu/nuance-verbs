// 数値サマリーを並べる汎用グリッド

export interface StatItem {
  label: string;
  value: string | number;
  accent?: "indigo" | "emerald" | "amber" | "slate" | "rose";
}

const ACCENT: Record<NonNullable<StatItem["accent"]>, string> = {
  indigo: "text-indigo-600",
  emerald: "text-emerald-600",
  amber: "text-amber-600",
  slate: "text-slate-800",
  rose: "text-rose-600",
};

export function ProgressSummary({ items }: { items: StatItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((it) => (
        <div
          key={it.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="text-xs text-slate-500">{it.label}</div>
          <div
            className={`mt-1 text-2xl font-bold ${ACCENT[it.accent ?? "slate"]}`}
          >
            {it.value}
          </div>
        </div>
      ))}
    </div>
  );
}
