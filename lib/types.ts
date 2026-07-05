// ============================================================
// 教材データ・学習状態の型定義
// データ構造(JSON) と UI/ロジックの境界をここに集約する
// 既存フィールドは維持し、追加分はすべて optional（後方互換）
// ============================================================

/** カードの種類 */
export type CardType =
  | "jp_to_en" // 日本語文 → 英語動詞を入力（production寄り）
  | "cloze" // 英文の穴埋め入力
  | "multiple_choice" // 4択
  | "contrast" // 似ている語の弁別(4択+解説)
  | "context" // 文脈から選ぶ(4択)
  | "noticing" // 気づき/導入（neutral vs nuanced を見る）
  | "production" // 日本語場面から英作文（自動採点なし・自己評価）
  | "fluency"; // 流暢性スプリント（速く答える）

/** 難易度（1=易 … 5=難） */
export type CardDifficulty = 1 | 2 | 3 | 4 | 5;

/** 4 Strands（学習活動の種類） */
export type LearningStrand =
  | "meaning_focused_input" // 文脈の中で意味理解
  | "meaning_focused_output" // 場面から英語で表現
  | "language_focused_learning" // ニュアンス・フック・パターンを明示的に学ぶ
  | "fluency_development"; // 既習語を素早く

/** 習熟段階 */
export type MasteryStage =
  | "new" // 未学習
  | "recognition" // 見たら意味がわかる
  | "controlled_recall" // 穴埋めで思い出せる
  | "contrastive_recall" // 似た語と区別できる
  | "production" // 日本語から英語文を作れる
  | "fluency"; // すばやく自然に出せる

/** 学習セッションの種類 */
export type StudyMode =
  | "recommended"
  | "quick_review"
  | "new_words"
  | "confusion_drill"
  | "fluency_sprint";

/** 1枚のカード（出題単位） */
export interface Card {
  id: string;
  type: CardType;
  /** 日本語プロンプト（jp_to_en / contrast / context / production などで使用） */
  prompt_ja?: string;
  /** 英語プロンプト（穴あき文など） */
  prompt_en?: string;
  /** 正解の完成文（jp_to_en で表示） */
  answer_en?: string;
  /** 入力式の正解（jp_to_en） */
  blank_answer?: string;
  /** 入力/選択式の正解（cloze / choice系） */
  answer?: string;
  /** 選択肢（choice系） */
  choices?: string[];
  /** 許容される別解（大小・空白は別途正規化） */
  acceptable_answers?: string[];
  /** そのカード固有の解説 */
  explanation_ja?: string;

  // --- 追加（すべて optional・後方互換） ---
  /** 難易度。無ければ type から推定 */
  difficulty?: CardDifficulty;
  /** 4 Strands。無ければ type から推定 */
  strand?: LearningStrand;
  /** 対象の動詞 id（派生カード用） */
  target_verb_id?: string;
  /** contrast で並べる動詞 id 群 */
  contrast_verb_ids?: string[];
  /** noticing 用：中立的な文 */
  neutral_sentence_en?: string;
  /** noticing 用：ニュアンスのある文 */
  nuanced_sentence_en?: string;
  /** noticing / contrast 用：差分の説明 */
  difference_ja?: string;
  /** production 用：模範解答 */
  sample_answers?: string[];
}

/** 別分野での用法（記憶フックの補強） */
export interface DomainHook {
  domain: string;
  phrase: string;
  explanation_ja: string;
}

/** 関連する使われ方 */
export interface RelatedUse {
  phrase: string;
  meaning_ja: string;
}

/** 似ている語との違い（比較表用） */
export interface MinimalPair {
  verb: string;
  difference_ja: string;
}

/** 使用域（話し言葉/書き言葉） */
export type RegisterLevel = "spoken" | "both" | "written";

/** 「話し言葉では？」情報（data/register.json から結合） */
export interface RegisterInfo {
  level: RegisterLevel;
  note_ja: string;
  /** 会話での自然な言い方の例 */
  spoken_en?: string;
}

/** 動詞エントリ */
export interface Verb {
  id: string;
  lemma: string;
  past: string;
  category_id: string;
  neutral: string;
  level: number;
  frequency_rank: number;
  core_ja: string;
  nuance_ja: string;
  core_metaphor_ja: string;
  memory_hook_ja: string;
  literal_ja: string[];
  common_patterns: string[];
  example_en: string;
  example_ja: string;
  domain_hook?: DomainHook;
  related_uses?: RelatedUse[];
  minimal_pairs: MinimalPair[];
  acceptable_answers: string[];
  cards: Card[];
  /** 使用域情報（verbs.json とは別の data/register.json から実行時に結合） */
  register?: RegisterInfo;
}

/** カテゴリ */
export interface Category {
  id: string;
  neutral: string;
  label_ja: string;
  description_ja: string;
}

/** verbs.json 全体 */
export interface VerbsData {
  version: string;
  categories: Category[];
  verbs: Verb[];
}

// ============================================================
// 学習状態（localStorage に保存）
// ============================================================

/** 自己評価 */
export type Grade = "again" | "hard" | "good" | "easy";

/** カードごとの学習進捗（既存構造を維持） */
export interface CardProgress {
  cardId: string;
  dueAt: string; // ISO 文字列。次回出題予定
  intervalMinutes: number; // 現在の出題間隔（分）
  ease: number; // 係数（MVPでは補助的に保持）
  reviews: number; // 復習回数
  lapses: number; // Again を押した回数
  correctCount: number;
  wrongCount: number;
  lastReviewedAt?: string;
}

/** 動詞ごとの進捗（習熟段階など） */
export interface VerbProgress {
  verbId: string;
  stage: MasteryStage;
  seenCount: number;
  correctCount: number;
  wrongCount: number;
  productionCount: number;
  fluencyCorrectCount: number;
  lastStudiedAt?: string;
}

/** 混同ペア（間違えた選択肢と正解の組） */
export interface ConfusionPair {
  correctVerbId: string;
  chosenVerbId: string; // データに無い語は lemma をそのまま入れる
  count: number;
  lastOccurredAt: string;
}

/** セッションのログ */
export interface StudySessionLog {
  id: string;
  startedAt: string;
  endedAt?: string;
  mode: StudyMode;
  cardIds: string[];
  correctCount: number;
  wrongCount: number;
}

/** アプリ全体の進捗（v2 保存構造） */
export interface AppProgress {
  cards: Record<string, CardProgress>;
  verbs: Record<string, VerbProgress>;
  confusionPairs: ConfusionPair[];
  sessions: StudySessionLog[];
  /** Strand ごとの学習回数（Progress 表示用・optional） */
  strandCounts?: Partial<Record<LearningStrand, number>>;
}

/** 学習中に、カードと動詞を紐づける単位 */
export interface StudyItem {
  card: Card;
  verb: Verb;
}
