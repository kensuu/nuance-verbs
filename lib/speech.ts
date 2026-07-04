// ============================================================
// 読み上げ（Web Speech API）
// 外部APIは使わず、端末内蔵の音声合成で英語を読み上げる。
// SSR安全：window が無い環境では何もしない。
// ============================================================

let listenerRegistered = false;
let cachedVoice: SpeechSynthesisVoice | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** 英語音声を優先度順に選ぶ（Google US English > en-US ローカル > en-US > en-*） */
function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  const en = voices.filter((v) => v.lang?.toLowerCase().startsWith("en"));
  if (en.length === 0) return null;
  return (
    en.find((v) => /google us english/i.test(v.name)) ??
    en.find((v) => v.lang.toLowerCase() === "en-us" && v.localService) ??
    en.find((v) => v.lang.toLowerCase() === "en-us") ??
    en[0]
  );
}

/** voices は非同期で読み込まれるため、変更イベントでキャッシュを更新する */
function ensureVoiceCache(): void {
  if (!isSpeechSupported()) return;
  if (!listenerRegistered) {
    listenerRegistered = true;
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      cachedVoice = pickEnglishVoice();
    });
  }
  if (!cachedVoice) cachedVoice = pickEnglishVoice();
}

/** 英語テキストを読み上げる（進行中の読み上げは打ち切る） */
export function speakEnglish(text: string, rate = 0.95): void {
  if (!isSpeechSupported()) return;
  const t = text.trim();
  if (!t) return;
  ensureVoiceCache();
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = "en-US";
  if (cachedVoice) u.voice = cachedVoice;
  u.rate = rate;
  synth.speak(u);
}

export function cancelSpeech(): void {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}

/** 読み上げ中（開始待ち含む）か */
export function isSpeaking(): boolean {
  if (!isSpeechSupported()) return false;
  const s = window.speechSynthesis;
  return s.speaking || s.pending;
}
