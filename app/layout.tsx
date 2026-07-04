import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { PWARegister } from "@/components/PWARegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nuance Verbs — 英語ニュアンス動詞",
  description:
    "日本語の曖昧な表現を、英語の精密な動詞に変換する練習アプリ。記憶フックで覚える。",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NuanceVerbs",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#4f46e5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <PWARegister />
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="text-base font-bold tracking-tight text-slate-900"
            >
              Nuance<span className="text-indigo-600">Verbs</span>
            </Link>
            <nav className="flex gap-4 text-sm text-slate-500">
              <Link href="/verbs" className="hover:text-slate-900">
                一覧
              </Link>
              <Link href="/progress" className="hover:text-slate-900">
                進捗
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-md flex-1 px-4 pb-24 pt-4">
          {children}
        </main>
      </body>
    </html>
  );
}
