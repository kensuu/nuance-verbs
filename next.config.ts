import type { NextConfig } from "next";

// GitHub Pages（https://<user>.github.io/nuance-verbs/）配信時はサブパスになる。
// CI では GITHUB_PAGES=true を設定してビルドする。ローカル開発時は空。
const isGitHubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPages ? "/nuance-verbs" : "";

const nextConfig: NextConfig = {
  // 完全クライアント動作のため静的書き出し（out/ を生成）
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    // manifest / Service Worker 登録でサブパスを組み立てるために公開する
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
