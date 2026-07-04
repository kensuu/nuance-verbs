import type { MetadataRoute } from "next";

// PWA マニフェスト（/manifest.webmanifest として静的書き出しされる）
export const dynamic = "force-static";

const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nuance Verbs — 英語ニュアンス動詞",
    short_name: "NuanceVerbs",
    description:
      "日本語の曖昧な表現を、英語の精密な動詞に変換する練習アプリ。記憶フックで覚える。",
    start_url: `${bp}/`,
    scope: `${bp}/`,
    display: "standalone",
    background_color: "#f6f7f9",
    theme_color: "#4f46e5",
    lang: "ja",
    icons: [
      {
        src: `${bp}/icon-192.png`,
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: `${bp}/icon-512.png`,
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: `${bp}/icon-maskable-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
