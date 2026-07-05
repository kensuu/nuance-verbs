import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryById, getVerbById, getVerbs } from "@/lib/data";
import { noticingInfo } from "@/lib/derive";
import { MemoryHookCard } from "@/components/MemoryHookCard";
import { MinimalPairComparison } from "@/components/MinimalPairComparison";
import { NoticingCard } from "@/components/NoticingCard";
import { VerbMasteryInfo } from "@/components/VerbMasteryInfo";
import { SpeakButton } from "@/components/SpeakButton";
import { PatternChips } from "@/components/PatternChips";
import { RegisterNote } from "@/components/RegisterNote";

// 静的生成：全動詞ぶんのページを用意
export function generateStaticParams() {
  return getVerbs().map((v) => ({ id: v.id }));
}

export default async function VerbDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const verb = getVerbById(id);
  if (!verb) notFound();
  const category = getCategoryById(verb.category_id);
  const noticing = noticingInfo(verb);

  return (
    <div className="space-y-5">
      <Link href="/verbs" className="inline-block text-sm text-slate-400">
        ‹ Verb List
      </Link>

      {/* ヘッダー */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {verb.lemma}
          </h1>
          <span className="text-base text-slate-400">/ {verb.past}</span>
          <SpeakButton
            text={`${verb.lemma}. ${verb.past}.`}
            rate={0.9}
            className="ml-auto"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          {category && (
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-600">
              {category.label_ja}
            </span>
          )}
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">
            neutral: {verb.neutral}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">
            Lv.{verb.level}
          </span>
        </div>
        <p className="mt-3 text-lg font-bold text-slate-900">{verb.core_ja}</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {verb.nuance_ja}
        </p>
      </section>

      {/* あなたの習熟度・混同ペア（クライアント） */}
      <VerbMasteryInfo verbId={verb.id} />

      {/* 記憶フック（domain hook / related uses 込みで目立たせる） */}
      <MemoryHookCard verb={verb} />

      {/* コアイメージ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-bold text-slate-700">核のイメージ</div>
        <p className="mt-1 text-[15px] leading-relaxed text-slate-800">
          {verb.core_metaphor_ja}
        </p>
        {verb.literal_ja.length > 0 && (
          <p className="mt-2 text-sm text-slate-500">
            直訳: {verb.literal_ja.join(" / ")}
          </p>
        )}
      </section>

      {/* common patterns（チャンク・目立たせる） */}
      <section className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-4 shadow-sm">
        <div className="mb-2 flex items-center gap-1.5 text-sm font-bold text-indigo-700">
          <span aria-hidden>🧩</span>
          <span>よく使う形（タップで読み上げ＆解説）</span>
        </div>
        <PatternChips patterns={verb.common_patterns} tone="indigo" size="md" />
      </section>

      {/* Noticing：中立 vs ニュアンス */}
      <NoticingCard verb={verb} />

      {/* 例文 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-bold text-slate-700">例文</div>
        <div className="mt-1 flex items-start justify-between gap-2">
          <div>
            <p className="text-[15px] text-slate-900">{verb.example_en}</p>
            <p className="text-sm text-slate-500">{verb.example_ja}</p>
          </div>
          <SpeakButton text={verb.example_en} size="sm" />
        </div>
      </section>

      {/* 話し言葉では？（使用域） */}
      <RegisterNote verb={verb} />

      {/* Production 例（この語で英作文する練習の見本） */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
        <div className="mb-1 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
          <span aria-hidden>✍️</span>
          <span>英作文で使ってみる</span>
        </div>
        <p className="text-sm text-slate-600">{verb.example_ja}</p>
        <div className="mt-1 flex items-start justify-between gap-2">
          <p className="text-[15px] font-medium text-slate-900">
            {noticing.nuanced}
          </p>
          <SpeakButton text={noticing.nuanced} size="sm" />
        </div>
      </section>

      {/* minimal pairs */}
      <MinimalPairComparison lemma={verb.lemma} pairs={verb.minimal_pairs} />

      <Link
        href="/study?mode=recommended"
        className="block rounded-2xl bg-indigo-600 py-3.5 text-center font-bold text-white active:bg-indigo-700"
      >
        学習を始める
      </Link>
    </div>
  );
}
