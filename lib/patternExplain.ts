// ============================================================
// チャンク（common_patterns）の解説エンジン
// 「なぜ for なのか」「なぜ at なのか」を前置詞のコアイメージで説明する。
// 優先順: ①パターン完全一致の手書き解説 → ②イディオム部分一致
//        → ③前置詞・副詞のコアイメージ → ④汎用フォールバック
// ============================================================

export interface PatternExplanation {
  /** 見出し（例: for =「〜を求めて」） */
  title: string;
  /** 本文の説明 */
  body: string;
}

// ------------------------------------------------------------
// ① パターン文字列 完全一致の手書き解説（イディオム・特殊用法）
// ------------------------------------------------------------

const EXACT: Record<string, PatternExplanation> = {
  "mutter under one's breath": {
    title: "under one's breath =「息の下で」",
    body: "声を自分の息の音より小さく沈めるイメージ。周りに聞かせるつもりのない不満のつぶやきの定番形。",
  },
  "stagger to one's feet": {
    title: "to one's feet =「自分の足（で立つ状態）へ」",
    body: "倒れた・座り込んだ状態から立ち上がる定番表現。stagger と組むと「よろよろと立ち上がる」。",
  },
  "shuffle one's feet": {
    title: "shuffle one's feet =「足をもぞもぞ」",
    body: "足を上げずにすり動かすしぐさ。気まずさ・落ち着かなさ・所在なさのサイン。",
  },
  "burst into tears": {
    title: "into =「（状態の）中へ一気に」",
    body: "burst の「弾ける」勢いで涙という状態の中へ飛び込む＝わっと泣き出す。笑いなら burst out laughing。",
  },
  "burst out laughing": {
    title: "out =「外へ弾けて」",
    body: "こらえていた笑いが外へ噴き出すイメージ＝思わず吹き出す。泣くほうは burst into tears。",
  },
  "stumble across": {
    title: "across =「横切った先でばったり」",
    body: "歩いていてつまずく→足元に「たまたま」あった、の連想で「偶然見つける」。stumble upon も同じ。",
  },
  "stumble upon": {
    title: "upon =「〜の上にふと」",
    body: "つまずいた拍子に見つけるイメージで「偶然出くわす」。探していないのに見つかるのがポイント。",
  },
  "take a peek": {
    title: "take a 〜 =「ちょっと一回〜する」",
    body: "動詞を名詞にして take と組むと「軽く1回だけ」の感じ。take a sip（ひと口飲む）も同じ型。",
  },
  "take a sip": {
    title: "take a 〜 =「ちょっと一回〜する」",
    body: "sip を名詞にして「ひと口だけ飲む」。take a peek（ちら見する）と同じ、回数1回の軽さを出す型。",
  },
  "catch a glimpse of": {
    title: "catch =「（一瞬のものを）捕まえる」",
    body: "glimpse は「一瞬だけ見えるもの」。それを catch する＝「ちらっと目に入る」。見えた瞬間を捕まえる感覚。",
  },
  "laugh out loud": {
    title: "out loud =「声に出して」",
    body: "心の中ではなく、外に聞こえる声で笑う。ネットの LOL はこの頭文字。",
  },
  "grin from ear to ear": {
    title: "from ear to ear =「耳から耳まで」",
    body: "口の端が両耳に届きそうなくらい大きくニッと笑う＝満面の笑み。",
  },
  "swallow one's pride": {
    title: "swallow =「（言いたいことごと）飲み込む」",
    body: "プライドを飲み込む＝悔しさをぐっとこらえて頭を下げる。日本語の「ぐっと飲み込む」と同じ発想。",
  },
  "swallow hard": {
    title: "swallow hard =「ごくりと唾を飲む」",
    body: "緊張・恐怖で喉が鳴る、あの「ごくり」。hard は「強く・ぐっと」。",
  },
  "chew over an idea": {
    title: "chew over =「よく噛む→じっくり考える」",
    body: "食べ物をよく噛むように、考えを時間をかけて咀嚼する。日本語の「咀嚼する」と同じ比喩。",
  },
  "drift off": {
    title: "off =「（意識が）離れて」",
    body: "意識がふわっとその場から離れていく＝うとうと眠りに落ちる。流される drift の核そのまま。",
  },
  "drift into sleep": {
    title: "into =「（眠りの）中へ流れ込む」",
    body: "自分の意思ではなく、流されるように眠りの中へ。気づいたら寝ていた、の感じ。",
  },
  "drift apart": {
    title: "apart =「別々の方向へ」",
    body: "二人がそれぞれ別の流れに乗って少しずつ離れる＝自然と疎遠になる。ケンカ別れではないのがポイント。",
  },
  "drop by": {
    title: "by =「そばに」",
    body: "そばにポトッと落ちるイメージ＝予告なくふらっと立ち寄る。",
  },
  "drop someone off": {
    title: "off =「（乗り物から）離して」",
    body: "乗せていた人を目的地でポンと降ろす。車での送り迎えの定番表現。",
  },
  "pick up": {
    title: "up =「つまんで上へ」",
    body: "拾い上げるが核。そこから「車で迎えに行く」「言語を自然に身につける」まで広がる万能チャンク。",
  },
  "snap back": {
    title: "back =「相手へ弾き返して」",
    body: "パチンと弾けて（snap）、そのまま相手へ返す（back）＝間髪入れずにきつく言い返す。",
  },
  "walk with a limp": {
    title: "with =「〜を伴って」",
    body: "limp を名詞にして「引きずる歩き方」を携えて歩く＝（常に）足が不自由な状態を表す。",
  },
  "insist on paying": {
    title: "on =「その上に乗り続けて」",
    body: "「払う」という主張の上に立ち続けて降りない＝どうしても払うと言い張る。insist on は「譲らない」の型。",
  },
  "clutch at someone's sleeve": {
    title: "at =「めがけて（まだ掴めていない）」",
    body: "掴めたかどうかより「すがりつこうと手を伸ばす」必死さ。at は狙っている段階を表せる。",
  },
  "spot the difference": {
    title: "spot the difference =「間違い探し」",
    body: "2枚の絵から違いを見つけるあの遊びの定番名。spot の「一点を見つけ出す」がそのまま。",
  },
  "punch the air": {
    title: "punch the air =「空にパンチ＝ガッツポーズ」",
    body: "嬉しくて空中にこぶしを突き上げる動作。日本語のガッツポーズにあたる定番表現。",
  },
  "crack a joke": {
    title: "crack a joke =「ジョークをポンと飛ばす」",
    body: "crack は「パキッと鋭くひと発」。ジョークを一発カマす軽快さが出る。",
  },
  "smack one's lips": {
    title: "smack one's lips =「唇をぺちゃっと鳴らす」",
    body: "おいしそうなものを前にした舌なめずり。smack の「ぺちっという音」がそのまま。",
  },
  "hurl insults": {
    title: "hurl =「（言葉を）投げつける」",
    body: "石を投げつけるように侮辱の言葉を浴びせる。hurl の乱暴な勢いが言葉にも乗る。",
  },
  "admit defeat": {
    title: "admit defeat =「負けを認める」",
    body: "受け入れたくない「負け」という事実を、心の中に入れて（admit）認める＝白旗を上げる。",
  },
  "hold a meeting": {
    title: "hold =「（場を）持つ＝開催する」",
    body: "会議やイベントを「手に持つ」→主催して開く。日本語の「会を持つ」と同じ発想。",
  },
  "hold hands": {
    title: "hold hands =「手をつなぐ」",
    body: "お互いの手を持ち合う＝手をつなぐ。複数形 hands になるのがポイント。",
  },
  "carry responsibility": {
    title: "carry =「（重さを）背負って運ぶ」",
    body: "責任を重い荷物のように担いで運ぶ。日本語の「責任を背負う」と同じ比喩。",
  },
  "drag and drop": {
    title: "drag and drop =「ドラッグ＆ドロップ」",
    body: "PCの操作そのまま。引きずって（drag）、離して落とす（drop）。dragの「重いものを引きずる」が核。",
  },
  "long-haul flight": {
    title: "long-haul =「長距離輸送の」",
    body: "haul は「重いものを長く運ぶ」。long-haul flight で長距離フライト。",
  },
  "mind wanders": {
    title: "mind wanders =「心がさまよう」",
    body: "意識があてもなくフラフラ出歩く＝気が散る・上の空。wander の核がそのまま心に。",
  },
  "as i recall": {
    title: "as I recall =「私の記憶では」",
    body: "「思い出せる限りでは」と前置きする決まり文句。記憶を呼び戻す recall の丁寧な使い方。",
  },
  "i was wondering": {
    title: "I was wondering =「〜かなと思って」",
    body: "お願いや質問をやわらかく切り出す超定番。過去進行形にすることで遠慮がにじむ。",
  },
  "i guess": {
    title: "I guess =「まあ〜だろうね」",
    body: "確信はないけど、と軽く推測する口ぐせ。文頭・文末にポンと付く。",
  },
  "hurl oneself": {
    title: "hurl oneself =「身を投げ出す」",
    body: "投げつける対象が自分自身。ソファに身を投げる、相手に飛びかかる、の勢い。",
  },
  "a smug smirk": {
    title: "smug =「ドヤ顔の」",
    body: "自分に満足しきった得意げなニヤニヤ。smirk のいけ好かない感じを smug が倍増させる。",
  },
  "tap one's foot": {
    title: "tap one's foot =「足をトントン」",
    body: "床を爪先でトントン鳴らすしぐさ。いらいら・待ちくたびれ・リズム取りのサイン。",
  },
  "wonder why": {
    title: "wonder why =「なぜだろうと思う」",
    body: "答えの出ない問いを頭の中で転がす感じ。wonder if なら「〜かどうかな」。",
  },
  "wonder if": {
    title: "wonder if =「〜かなあと思う」",
    body: "if 以下が本当かどうか、頭の中で問い続ける。丁寧な依頼の I was wondering if... にも発展。",
  },
  "warning sign": {
    title: "warning sign =「警告サイン・前兆」",
    body: "危険を前もって知らせる表示や兆候。warn の「先に赤信号を出す」が名詞になった形。",
  },
  "brush stroke": {
    title: "brush stroke =「筆のひとなで」",
    body: "stroke は「なでる一動作」。絵画の筆致・タッチのこと。",
  },
  "mosquito bite": {
    title: "mosquito bite =「虫刺され」",
    body: "蚊の「ひと噛み」。bite は噛む動作1回分が名詞になる。",
  },
  "fish nibble": {
    title: "nibble =「ちょんちょんかじる」",
    body: "魚がエサを少しずつつつくあの感じ。人が使えば「ちびちび食べる」。",
  },
  "smash hit": {
    title: "smash hit =「大ヒット」",
    body: "打ち砕く（smash）ほどの勢いのヒット作。smash の破壊力がプラス方向に。",
  },
  "a glare of light": {
    title: "glare（名詞）=「ギラつく光」",
    body: "にらむ glare と同じ単語。まぶしい反射光・ギラつき。視線でも光でも「刺すような強さ」が核。",
  },
  "the murmur of voices": {
    title: "murmur（名詞）=「低いざわめき」",
    body: "人々の声が混ざった、柔らかく低い連続音。せせらぎにも使う。動詞と同じ「低く流れる音」が核。",
  },
  "lose grip": {
    title: "lose grip =「握る力を失う」",
    body: "文字通りは手が滑ること。比喩で「状況のコントロールを失う」にも。グリップ力の grip。",
  },
  "escape notice": {
    title: "escape notice =「気づかれずに済む」",
    body: "notice（気づき）から逃げる＝誰の目にも留まらない。escape の目的語が「人の注意」になる型。",
  },
  "seize the opportunity": {
    title: "seize =「むんずと掴む」",
    body: "チャンスを force 強めにガシッと掴む＝好機を逃さない。日本語の「チャンスをものにする」。",
  },
  "grab a coffee": {
    title: "grab a coffee =「さくっと一杯」",
    body: "コーヒーをサッと掴む＝「ちょっとコーヒーでも」の軽いノリ。grab の気軽さが効く定番。",
  },
  "devour a book": {
    title: "devour =「むさぼり食う→夢中で読む」",
    body: "本をがつがつ平らげるように一気読みする。devour の「勢いよく食い尽くす」が読書に。",
  },
  "eat out": {
    title: "out =「外で」",
    body: "家の外で食べる＝外食する。out ひとつで「外食」まで言えてしまう定番。",
  },
  "eat up": {
    title: "up =「最後まで＝完了」",
    body: "up は「上へ」だけでなく「し切る」の完了も表す。eat up＝残さずたいらげる。",
  },
  "pat someone on the back": {
    title: "on the back =「背中に触れて」",
    body: "背中をぽんぽん＝「よくやった」のねぎらい。touch 系は〈動詞＋人＋on the 部位〉の型を取る。",
  },
  "be touched by": {
    title: "be touched =「心に触れられる」",
    body: "物理の touch が心に及ぶと「感動する」。日本語の「心に触れる」「琴線に触れる」と同じ発想。",
  },
  "poke around": {
    title: "around =「あちこちを」",
    body: "そこらじゅうを突いて回る＝詮索する・ガサゴソ物色する。",
  },
  "rip off": {
    title: "off =「剥ぎ取って」",
    body: "ベリッと剥がし取るが核。スラングでは「ぼったくる」。rip の乱暴な速さ＋off の分離。",
  },
  "tear down": {
    title: "down =「倒す方向へ」",
    body: "引き裂いて下へ＝建物を取り壊す。破いて壊すの tear が大規模になった形。",
  },
  "break down": {
    title: "down =「機能停止へ」",
    body: "壊れて動かなくなる（故障する）。人に使うと「泣き崩れる・精神的に参る」。",
  },
  "break a promise": {
    title: "break a promise =「約束を破る」",
    body: "日本語とまったく同じ発想！約束を「壊す」。break the rules（規則を破る）も同じ。",
  },
  "shatter dreams": {
    title: "shatter =「粉々に砕く」",
    body: "夢をガラスのように粉砕する。break より徹底的で、修復不能な壊れ方。",
  },
  "be shattered": {
    title: "be shattered =「打ちのめされる」",
    body: "心がガラスのように粉々＝ショックで立ち直れない。英国口語では「くたくたに疲れた」も。",
  },
  "put on clothes": {
    title: "on =「体にくっつけて」",
    body: "服を体の上に接触させる＝着る。off なら take off（脱ぐ）。on/off の対で覚える。",
  },
  "put away": {
    title: "away =「定位置へ遠ざけて」",
    body: "出ているものを視界から離して収める＝片付ける。away の「離れて」が「しまう」になる。",
  },
  "stare into space": {
    title: "into space =「何もない空間の中へ」",
    body: "視線の先に対象がなく、宙の中をじっと見る＝ぼーっと放心して見つめる。",
  },
  "squint to read": {
    title: "to read =「読むために」",
    body: "to＋動詞は「〜するために」の目的。読もうとして目を細める、の因果がこの2語に入っている。",
  },
  "fling the door open": {
    title: "〜 open =「開いた状態まで一気に」",
    body: "fling（投げつけるように）＋open（開いた状態）＝ドアをバーンと開け放つ。結果の状態を後ろに置く型。",
  },
  "shove the door open": {
    title: "〜 open =「開いた状態まで押し込む」",
    body: "shove（乱暴にドンと押す）＋open＝力任せに押し開ける。fling より「押す」寄り。",
  },
  "stop complaining": {
    title: "stop -ing =「〜するのをやめる」",
    body: "stop の後ろに -ing で「今している行為をやめる」。Stop complaining!＝文句ばっかり言わないの！",
  },
  "start giggling": {
    title: "start -ing =「〜し始める」",
    body: "クスクス笑いが始まる瞬間。giggle は「こらえきれず漏れる笑い」なので start と相性がいい。",
  },
  "ask someone to do": {
    title: "ask 人 to do =「人に〜してと頼む」",
    body: "依頼の超基本形。ask him to wait（彼に待つよう頼む）のように、頼む相手→してほしいことの順。",
  },
  "retreat into silence": {
    title: "into silence =「沈黙の中へ退く」",
    body: "会話から撤退して沈黙にこもる＝黙り込む。retreat（退却）の心理版。",
  },
  "march in protest": {
    title: "in protest =「抗議の意思のうちに」",
    body: "in は状態。「抗議という状態の中で」行進する＝デモ行進。march の隊列感が効く。",
  },
  "sob into a pillow": {
    title: "into a pillow =「枕に（顔をうずめて）」",
    body: "泣き声が枕の中へ向かう＝枕に顔を押しつけてしゃくり上げる。泣く場面の定番描写。",
  },
  "yell in pain": {
    title: "in pain =「痛みの中で」",
    body: "in は状態の中。「痛みに包まれた状態で」叫ぶ。in surprise（驚いて）、in fear（恐怖で）も同じ型。",
  },
  "gulp down water": {
    title: "down =「喉の下へ一気に」",
    body: "ごくごくと喉の奥へ流し込む。down の「下方向」が飲み込む勢いを強調する。",
  },
  "scoop a child up": {
    title: "up =「ひょいとすくい上げて」",
    body: "アイスをすくう scoop で子どもを抱き上げる＝ひょいっと軽々抱え上げる愛情表現。",
  },
  "pluck a string": {
    title: "pluck a string =「弦をはじく」",
    body: "ギターの弦をつまんで弾くあの動作。pluck は「つまんで引く」が核（花を摘むのも同じ）。",
  },
  "snatch a chance": {
    title: "snatch =「さっとかっさらう」",
    body: "わずかな隙にチャンスを素早く奪い取る。snatch のスピード感が「逃さない」を強調。",
  },
};

// ------------------------------------------------------------
// ② 部分一致イディオム（複数の動詞で共通の型）
// ------------------------------------------------------------

const CONTAINS: { match: string; exp: PatternExplanation }[] = [
  {
    match: "under one's breath",
    exp: {
      title: "under one's breath =「息の下で」",
      body: "声を息の音より小さく沈める＝周りに聞こえないように言う。",
    },
  },
  {
    match: "to oneself",
    exp: {
      title: "to oneself =「自分に向けて」",
      body: "聞き手は自分だけ＝独り言・心の中で。smile to oneself なら「ひとりでにやりとする」。",
    },
  },
  {
    match: "to one's feet",
    exp: {
      title: "to one's feet =「立っている状態へ」",
      body: "倒れた・座った状態から「自分の足で立つ状態」へ戻る＝立ち上がる、の定番。",
    },
  },
  {
    match: "that ...",
    exp: {
      title: "that ... =「〜ということを」",
      body: "後ろに文をまるごと続けられる型。insist that I'm right（自分が正しいと言い張る）のように使う。",
    },
  },
];

// ------------------------------------------------------------
// ③ 前置詞・副詞のコアイメージ辞書
// （複数語のものを先に置く。上から順に最初に見つかったものを使う）
// ------------------------------------------------------------

const PARTICLES: { key: string; core: string; note: string }[] = [
  {
    key: "out of",
    core: "中から外へ",
    note: "囲いの中から抜け出す方向。stagger out of the bar なら「バーの中から外へ」よろめき出る。",
  },
  {
    key: "into",
    core: "外から中へ入り込む",
    note: "境界を越えて中へ。場所だけでなく状態にも使え、勢い・変化のニュアンスが出る（rush into＝飛び込む）。",
  },
  {
    key: "across",
    core: "横切って向こう側へ",
    note: "部屋・通り・舞台のような「面」を端から端まで渡る。shout across the room＝部屋の反対側の人まで距離を越えて叫ぶ。",
  },
  {
    key: "through",
    core: "中を通り抜けて",
    note: "トンネルのように何かの中をくぐってその先へ。peek through the door＝ドア（の隙間）を通して覗く。",
  },
  {
    key: "at",
    core: "一点をめがけて",
    note: "対象を的（まと）にして狙いを定める。視線・表情なら「向ける」（smile at）、声を張る動詞と組むと「ぶつける」感じで非難っぽくなる（shout at＝怒鳴りつける）。単に届けたいなら to。",
  },
  {
    key: "toward",
    core: "〜の方へ",
    note: "方向だけを示し、着いたかどうかは言わない。creep toward＝そちらへじわじわ近づいていく。",
  },
  {
    key: "to",
    core: "到達点まで届けて",
    note: "矢印が相手まで届くイメージ。whisper to someone＝声をそっと届ける。at のような攻撃性はなく中立。",
  },
  {
    key: "for",
    core: "〜を求めて",
    note: "欲しいもの・目的に向かって手を伸ばす方向。shout for help＝助けを求めて叫ぶ。scan for errors＝エラーを探して見る。",
  },
  {
    key: "from",
    core: "起点から離れて",
    note: "出発点・逃れる元を示す。flee from danger＝危険を起点にそこから離れる方向へ走る。",
  },
  {
    key: "over",
    core: "上を越えて・覆って",
    note: "上からかぶせるように全体へ。glance over＝ざっと上から目を走らせる。weep over＝そのことに覆いかぶさるように泣く。",
  },
  {
    key: "around",
    core: "ぐるっと周りに",
    note: "一点ではなく周囲のあちこちへ。glance around＝あたりを見回す。wander around＝そのへんをぶらぶらする。",
  },
  {
    key: "past",
    core: "そばを通り過ぎて",
    note: "対象の脇をかすめて先へ行く。sneak past the guard＝見張りの横をこっそりすり抜ける。",
  },
  {
    key: "along",
    core: "〜に沿って",
    note: "線に沿って進み続ける。shuffle along＝道なりにのろのろ進む。drag someone along＝人を引きずって連れ歩く。",
  },
  {
    key: "onto",
    core: "〜の上へ（乗せて）",
    note: "移動して上に着地する。fling a bag onto the bed＝バッグをベッドの上へ放り投げる。",
  },
  {
    key: "upon",
    core: "〜の上にふと",
    note: "on の硬い形。stumble upon＝つまずくように偶然出くわす。",
  },
  {
    key: "up",
    core: "上へ／仕上げまで",
    note: "物理の「上」に加えて「完了・接近」も表す。scoop up＝すくい上げる。creep up＝じわじわ迫る。chop up＝刻み切る。",
  },
  {
    key: "down",
    core: "下へ／どっしり収めて",
    note: "gulp down＝喉の下へ流し込む。set down＝置き据える。march down the street の down は「通りに沿って進む」。",
  },
  {
    key: "inside",
    core: "内側へ",
    note: "peek inside＝中をこっそり覗く。外から内部への視線・移動。",
  },
  {
    key: "outside",
    core: "外側へ",
    note: "step outside＝ちょっと外へ出る。内から外への移動。",
  },
  {
    key: "in",
    core: "〜の中で・中に",
    note: "場所にも状態にも。whisper in my ear＝耳の中にささやく。spot someone in the crowd＝人混みの中で見つける。",
  },
  {
    key: "on",
    core: "接触して・その上に",
    note: "くっついている感じ。tap someone on the shoulder＝肩にトンと触れる。nibble on＝〜をちびちびかじる。",
  },
  {
    key: "about",
    core: "〜の周りを",
    note: "話題の周辺をぐるぐる回る＝「〜について」。complain about the noise＝騒音のことであれこれ文句を言う。",
  },
  {
    key: "with",
    core: "〜と共に・〜を添えて",
    note: "reply with a smile＝笑顔を添えて返す。laugh with someone＝一緒に笑う（at だと笑いものにする）。",
  },
  {
    key: "of",
    core: "〜の（中身・つながり）",
    note: "所属や中身を示す。boast of＝〜を（自分の中身として）誇る。",
  },
  {
    key: "away",
    core: "遠ざかって",
    note: "その場からスーッと離れる。slip away＝気づかれず抜け出す。snatch away＝さっと奪い去る。",
  },
  {
    key: "aside",
    core: "脇へ",
    note: "進路から横へどける。shove someone aside＝押しのける。toss aside＝ぽいっと脇へ放る。",
  },
  {
    key: "apart",
    core: "バラバラに離れて",
    note: "一つだったものが別々の方向へ。tear apart＝引き裂く。drift apart＝少しずつ疎遠になる。",
  },
  {
    key: "back",
    core: "元へ・相手へ返して",
    note: "来た方向へ戻す。step back＝一歩下がる。snap back＝鋭く言い返す。",
  },
  {
    key: "off",
    core: "くっついていた所から離れて",
    note: "接触面からポンと離れる。storm off＝その場を蹴るように去る。pluck out/off＝つまみ取る。",
  },
  {
    key: "out",
    core: "外へ",
    note: "中から外へ出る・現れる。blurt out＝言葉が口の外へ飛び出す。gaze out the window＝視線を窓の外へ。",
  },
  {
    key: "by",
    core: "そばに",
    note: "近くを通る・近くに寄る。drop by＝ふらっと立ち寄る。",
  },
];

// ------------------------------------------------------------
// ④ 様子を表す副詞（〜ly など）
// ------------------------------------------------------------

const ADVERBS: Record<string, string> = {
  softly: "そっと・柔らかく",
  quickly: "すばやく",
  slowly: "ゆっくり",
  carefully: "注意深く",
  blankly: "ぼんやりと（頭が空白のまま）",
  angrily: "怒って",
  politely: "礼儀正しく",
  widely: "大きく（口を横に広げて）",
  knowingly: "訳知り顔で",
  nervously: "そわそわと落ち着かない様子で",
  loudly: "大声で",
  silently: "声を立てずに",
  uncontrollably: "抑えきれずに",
  gently: "やさしく",
  firmly: "しっかりと",
  tightly: "ぎゅっと",
  barely: "かろうじて（ほとんど〜ない）",
  suddenly: "突然",
  clearly: "はっきりと",
};

// ------------------------------------------------------------
// ⑤ フォールバック（前置詞なしの 動詞+目的語 など）
// ------------------------------------------------------------

const FALLBACK: PatternExplanation = {
  title: "定番のかたまり",
  body: "理屈より「この組み合わせでよく使う」タイプのチャンク。そのまま何度も口に出して、ひとかたまりで覚えるのが早い。",
};

// ------------------------------------------------------------
// 解説の取得
// ------------------------------------------------------------

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

export function explainPattern(pattern: string): PatternExplanation {
  const p = normalize(pattern);

  // ① 完全一致
  const exact = EXACT[p];
  if (exact) return exact;

  // ② 部分一致イディオム
  for (const { match, exp } of CONTAINS) {
    if (p.includes(match)) return exp;
  }

  // ③ 前置詞・副詞（動詞である先頭語は除いて探す）
  const rest = " " + p.split(/\s+/).slice(1).join(" ") + " ";
  for (const { key, core, note } of PARTICLES) {
    if (rest.includes(` ${key} `)) {
      return { title: `${key} =「${core}」`, body: note };
    }
  }
  // 末尾に来る副詞（glance over など目的語なし）にも対応
  for (const { key, core, note } of PARTICLES) {
    if (rest.endsWith(` ${key} `)) {
      return { title: `${key} =「${core}」`, body: note };
    }
  }

  // ④ 様子を表す副詞
  for (const [adv, meaning] of Object.entries(ADVERBS)) {
    if (rest.includes(` ${adv} `) || p.startsWith(`${adv} `)) {
      return {
        title: `${adv} =「${meaning}」`,
        body: `動作に「${meaning}」という様子の色をつける副詞。チャンクごと口に出して、表情や音量まで一緒に覚える。`,
      };
    }
  }

  // ⑤ フォールバック
  return FALLBACK;
}
