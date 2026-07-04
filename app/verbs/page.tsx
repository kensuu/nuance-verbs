"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCategories, getVerbs } from "@/lib/data";
import { getVerbState, type CardState } from "@/lib/progress";

const STATE_BADGE: Record<CardState, { label: string; className: string }> = {
  new: { label: "未学習", className: "bg-slate-100 text-slate-500" },
  learning: { label: "学習中", className: "bg-amber-100 text-amber-700" },
  due: { label: "復習", className: "bg-rose-100 text-rose-700" },
  scheduled: { label: "習得", className: "bg-emerald-100 text-emerald-700" },
};

const LEVEL_LABEL = ["", "Lv.1", "Lv.2", "Lv.3"];

export default function VerbsPage() {
  const categories = getCategories();
  const verbs = getVerbs();
  const [states, setStates] = useState<Record<string, CardState>>({});

  useEffect(() => {
    const map: Record<string, CardState> = {};
    for (const v of verbs) map[v.id] = getVerbState(v.id);
    setStates(map);
  }, [verbs]);

  return (
    <div className="space-y-6">
      <section className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Verb List
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          カテゴリ別に {verbs.length} 語。タップで詳細へ。
        </p>
      </section>

      {categories.map((cat) => {
        const catVerbs = verbs.filter((v) => v.category_id === cat.id);
        return (
          <section key={cat.id} className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold text-slate-800">
                {cat.label_ja}
              </h2>
              <span className="text-xs text-slate-400">{cat.neutral}</span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {catVerbs.map((v, i) => {
                const badge = STATE_BADGE[states[v.id] ?? "new"];
                return (
                  <Link
                    key={v.id}
                    href={`/verbs/${v.id}`}
                    className={`flex items-center gap-3 px-4 py-3 active:bg-slate-50 ${
                      i > 0 ? "border-t border-slate-100" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {v.lemma}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {LEVEL_LABEL[v.level] ?? ""}
                        </span>
                      </div>
                      <div className="truncate text-sm text-slate-500">
                        {v.core_ja}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span className="shrink-0 text-slate-300">›</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
