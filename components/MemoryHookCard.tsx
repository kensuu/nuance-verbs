// 記憶フック（覚えるとっかかり）を学習の中心に据える黄色系カード。
// memory_hook_ja に加え、domain_hook / related_uses も見せて核を掴ませる。

import type { Verb } from "@/lib/types";

export function MemoryHookCard({
  verb,
  text,
}: {
  verb?: Verb;
  /** verb を渡さない簡易利用（後方互換） */
  text?: string;
}) {
  const hook = verb?.memory_hook_ja ?? text ?? "";
  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm">
      <div className="mb-1 flex items-center gap-1.5 text-sm font-bold text-amber-700">
        <span aria-hidden>💡</span>
        <span>覚えるとっかかり</span>
      </div>
      <p className="text-[15px] leading-relaxed text-amber-950">{hook}</p>

      {verb?.domain_hook && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-white/60 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-600">
            {verb.domain_hook.domain}
          </div>
          <div className="font-semibold text-amber-900">
            {verb.domain_hook.phrase}
          </div>
          <div className="text-sm text-amber-800">
            {verb.domain_hook.explanation_ja}
          </div>
        </div>
      )}

      {verb?.related_uses && verb.related_uses.length > 0 && (
        <ul className="mt-3 space-y-1">
          {verb.related_uses.map((r) => (
            <li key={r.phrase} className="text-sm">
              <span className="font-semibold text-amber-900">{r.phrase}</span>
              <span className="text-amber-400"> — </span>
              <span className="text-amber-800">{r.meaning_ja}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
