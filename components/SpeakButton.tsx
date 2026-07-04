"use client";

// 読み上げボタン。タップで英語テキストを読み上げ、再タップで停止。
// Web Speech API 非対応の環境では何も表示しない。

import { useEffect, useRef, useState } from "react";
import {
  cancelSpeech,
  isSpeaking,
  isSpeechSupported,
  speakEnglish,
} from "@/lib/speech";

export function SpeakButton({
  text,
  rate = 0.95,
  size = "md",
  className = "",
}: {
  text: string;
  rate?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const [supported, setSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const pollRef = useRef<number | null>(null);

  useEffect(() => {
    setSupported(isSpeechSupported());
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
  }, []);

  if (!supported) return null;

  function stopPolling() {
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  function handleClick(e: React.MouseEvent) {
    // カードやリンクの中に置いても安全に
    e.preventDefault();
    e.stopPropagation();

    if (playing) {
      cancelSpeech();
      setPlaying(false);
      stopPolling();
      return;
    }
    speakEnglish(text, rate);
    setPlaying(true);
    stopPolling();
    pollRef.current = window.setInterval(() => {
      if (!isSpeaking()) {
        setPlaying(false);
        stopPolling();
      }
    }, 300);
  }

  const sizeCls =
    size === "sm" ? "h-7 w-7 text-sm" : "h-9 w-9 text-base";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={playing ? "読み上げを停止" : "読み上げる"}
      title={playing ? "停止" : "読み上げ"}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition active:bg-slate-100 ${sizeCls} ${className}`}
    >
      <span aria-hidden>{playing ? "⏹" : "🔊"}</span>
    </button>
  );
}
