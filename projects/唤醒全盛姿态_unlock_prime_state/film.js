/* 《别再向外寻找安全感了！唤醒你身体里的“全盛姿态”，去拿下真正想做的事》
 * Stop Doubting Yourself: How to Unlock Your "Prime State" From Past Wins
 *
 * Style: night (夜曲 · 深空暗场 #060A14 · 全盛琥珀金 #F8D893 · 冰青 #64E3F6 · 焦虑警示红 #E84B75 · 心锚绿 #34D399)
 * Mode: silent bilingual (?lang=zh | ?lang=en), dual-line subtitles via K.subs
 * Duration: snapped to 4-bar phrases @ 112.9 BPM via VK.snapBars (112 bars = 238.09s)
 * Verified primary sources:
 * - Coates, J. M., & Herbert, J. (2008), PNAS 105(16), 6167–6172: Winner effect (+74% testosterone) & uncertainty cortisol
 * - Fuxjager, M. J., & Marler, C. A. (2010), PNAS 107(27), 12393–12398 & Robertson, I. H. (2012): Androgen receptor upregulation
 * - Bandura, A. (1977), Psychological Review 84(2), 191–215: Self-Efficacy & Mastery Experiences
 * - Speer, M. E., & Delgado, M. R. (2017), Nature Human Behaviour 1, 0093: Positive memory recall buffers acute cortisol
 * - Sheldon, K. M., & Elliot, A. J. (1999), JPSP 76(3), 482–497: Self-Concordance Model
 * Pure deterministic seek(t) — uses VK.hash only, zero cross-frame mutable state.
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rgba, mix } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';

  const BPM = 112.9;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const bT = bar => bar * BAR;

  /* Content-driven adaptive timing snapped up to 4-bar phrase */
  const CONTENT_END = bT(110.8);
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur; // 112 bars = 238.09s (~3m 58s)

  const PAL = {
    bg: '#060A14',
    card: '#0C1324',
    cardHi: '#121D36',
    border: '#26395E',
    ink: '#F8F9F8',
    sub: '#E2E8F0',
    mute: '#94A3B8',
    dim: '#64748B',
    gold: '#F8D893',
    amber: '#E5984B',
    ice: '#64E3F6',
    rose: '#E84B75',
    crimson: '#CF3655',
    emerald: '#34D399',
  };

  const PROFILE = {
    id: 'night',
    name: '夜曲',
    en_name: 'Night Cinema',
    world: 'C',
    font: 'serifr',
    palette: {
      bg: '#03040A',
      ink: '#F8F9F8',
      accent: '#64E3F6',
      secondary: '#F8D893',
      muted: '#879399',
    },
    look: { bloom: 0.72, grain: 0.04 },
  };

  /* ---------- Bilingual Dual-Line Subtitles ---------- */
  const SUBS = [
    /* Act I: Hook & Title Card (Bars 0 - 12) */
    {
      a: 0.25, b: bT(3.9) - 0.08,
      zh: '面对未知的未来，你是不是总觉得自己{!“还没准备好”}、{!“能力还不够”}？',
      en: 'Facing an uncertain future, do you feel {!unprepared}—or {!not good enough}?',
    },
    {
      a: bT(3.9), b: bT(6.95),
      zh: '其实你怕的从不是能力不足，而是忘了那个{咬紧牙关、死磕到底}的自己。',
      en: 'Truth is, you don’t lack ability—you’ve forgotten the version of you that {conquered hard odds}.',
    },
    {
      a: bT(7.05), b: bT(11.9),
      zh: '别再向外寻找安全感了！唤醒你的{“全盛姿态”}，去拿下真正想做的事。',
      en: 'Stop doubting yourself: unlock your {“prime state”} from past wins.',
      big: 1,
    },
    /* Act II: Outward Anxiety vs. Inward Reserve & Direction Calibration (Bars 12 - 35) */
    {
      a: bT(12.1), b: bT(17.6) - 0.08,
      zh: '现代人最大的盲区，是{!向外求认可}、向未来借焦虑，却忘了{向内唤醒储备}。',
      en: 'Our blind spot is {!chasing validation} and borrowing future anxiety—ignoring our {inner reserve}.',
    },
    {
      a: bT(17.6), b: bT(23.5) - 0.08,
      zh: '越盯着未知的困难，{!皮质醇}飙升越快，大脑算力就被内耗彻底占满。',
      en: 'The more you stare at unknown hurdles, {!cortisol} spikes—crowding out mental bandwidth.',
    },
    {
      a: bT(23.5), b: bT(29.5) - 0.08,
      zh: '没有方向地盲目自律只会更累；行动必须始于一件{“真正想做的事”}。',
      en: 'Aimless self-improvement breeds stress; drive begins with a goal you {genuinely care about}.',
    },
    {
      a: bT(29.5), b: bT(34.9),
      zh: '先校准航向，再点燃引擎——只有找准{北极星}，潜能才有地方释放。',
      en: 'Lock onto your {North Star} first—once direction is clear, your engine finally ignites.',
    },
    /* Act III: The Psychology & Neuroscience Behind Your Prime State (Bars 35 - 68) */
    {
      a: bT(35.1), b: bT(41.0) - 0.08,
      zh: '所谓“全盛姿态”，不是过去的纪念品，而是可随时调用的{神经潜能库}。',
      en: 'Your “prime state” isn’t a dusty souvenir—it’s a {live neural database} ready anytime.',
    },
    {
      a: bT(41.0), b: bT(47.5) - 0.08,
      zh: '从记忆库抽出一段“微全盛画面”，就能瞬间接通地底那台{全盛发电机}。',
      en: 'Pull one micro-win reel from memory, and you plug straight into your {prime generator}.',
    },
    {
      a: bT(47.5), b: bT(54.5) - 0.08,
      zh: '生物学的{胜利者效应}证实：过往胜仗会重塑激素与回路，连胜期睾酮飙升 {+74%}。',
      en: 'The {Winner Effect} is biological: winning streaks reshape neural circuits and surge testosterone {+74%}.',
    },
    {
      a: bT(54.5), b: bT(61.5) - 0.08,
      zh: '班杜拉也证明：{“我能做到”的自我效能感}，比客观能力更能决定实战发挥。',
      en: 'Bandura proved {self-efficacy}—believing “I can do it”—shapes outcomes more than raw talent.',
      big: 1,
    },
    {
      a: bT(61.5), b: bT(67.9),
      zh: '主动提取胜仗记忆作{“心锚”}，大脑会直接压低皮质醇，瞬间重建笃定感。',
      en: 'Recalling past wins as an {“anchor”} buffers acute cortisol and restores calm certainty.',
    },
    /* Act IV: The 3-Step Reboot Loop (Bars 68 - 94) */
    {
      a: bT(68.1), b: bT(74.5) - 0.08,
      zh: '重启只需极简三步——第一步：放下空想，锁定一件此刻{真正想做的事}。',
      en: 'Reboot in three simple steps—First: drop overthinking and {lock one true goal}.',
    },
    {
      a: bT(74.5), b: bT(81.5) - 0.08,
      zh: '第二步：调出记忆里最拼命的一帧{“微全盛画面”}，把当时的体感拉回此刻。',
      en: 'Second: pull your grittiest {micro-prime frame} from memory and bring that physical grit back.',
    },
    {
      a: bT(81.5), b: bT(88.5) - 0.08,
      zh: '第三步：带着“我早就征服过困境”的{笃定感}迈出第一步，推倒第一块骨牌。',
      en: 'Third: step forward with {certainty} that you’ve beaten tough odds—topple domino one.',
    },
    {
      a: bT(88.5), b: bT(93.9),
      zh: '自我提升不是痛苦地扮演别人，而是先找准方向，再{唤醒最好的自己}。',
      en: 'Self-improvement isn’t imitating others—it’s finding what matters and {waking your best self}.',
      big: 1,
    },
    /* Act V: Unlocking the Myth & Loop Closure (Bars 94 - 112) */
    {
      a: bT(94.1), b: bT(100.0) - 0.08,
      zh: '你缺的从不是重头再来的本事，只是需要一个开关，把{强者意识}重新接通。',
      en: 'You never lacked what it takes—you just needed a switch to {reconnect dormant strength}.',
    },
    {
      a: bT(100.0), b: bT(105.5) - 0.08,
      zh: '罗盘定好方向、记忆接通电源，曾经赢过的你，随时都能在当下{重现全盛}。',
      en: 'Compass locked, memory plugged in—the version of you that won before is {ready on command}.',
    },
    {
      a: bT(105.5), b: bT(111.5),
      zh: '别再向未知讨要安全感了——你本来就赢过，现在，去拿下{真正想做的事}！',
      en: 'Stop begging the future for certainty—you’ve won before. Now go {claim what matters}!',
      big: 1,
    },
  ];

  /* ---------- Bilingual Dictionary ---------- */
  const I18N = {
    zh: {
      marks: [
        { t: 0,         no: '00', zh: '未知与怀疑', en: 'THE DOUBT HOOK' },
        { t: bT(12.0),  no: '01', zh: '向内与定航', en: 'INWARD RESERVE & NORTH STAR' },
        { t: bT(35.0),  no: '02', zh: '全盛神经机制', en: 'WINNER EFFECT & ANCHORING' },
        { t: bT(68.0),  no: '03', zh: '三步唤醒闭环', en: '3-STEP REBOOT LOOP' },
        { t: bT(94.0),  no: '04', zh: '全盛出征闭环', en: 'CLAIM WHAT MATTERS' },
      ],
      hookCliff: '未知峡谷 · UNCERTAINTY',
      hookPop1: '还没准备好',
      hookPop2: '万一失败？',
      hookPop3: '能力还不够',
      hookBat: '当前电量 · 12%（模型示意）',
      hookEcho: 'DORMANT PRIME · 沉睡的全盛残影',
      titleBadge: 'VIBE CATPEDIA · 行为心理学与神经科学实证',
      titleMain: '全盛姿态',
      titleSize: 156,
      titleTrack: 30,
      titleSub: '别再向外寻找安全感 · 从过往胜仗唤醒最好的自己',
      titleCite: 'COATES (2008) · BANDURA (1977) · SPEER & DELGADO (2017)',
      trapHeader: '认知盲区：向外透支安全感 vs. 向内唤醒力量储备',
      trapLeftTitle: '向外求认可 · 向未来借焦虑',
      trapLeftBubbles: ['别人怎么看？', '万一搞砸？', '还没完美'],
      trapLeftDrain: '能量倒扣 -40%（内耗）',
      trapRightTitle: '向内唤醒 · 地底力量储备',
      trapRightSub: '过往咬牙赢过的每一次，都已沉淀在脚下',
      cortHeader: '紧盯未知的神经代价 · COATES & HERBERT (2008) PNAS',
      cortGauge: '应激激素：皮质醇 CORTISOL',
      cortZone: '未知波动引发飙升',
      cortCpuTitle: '前额叶当下算力分配（模型示意）',
      cortWaste: '灾难预演 & 自我怀疑 · 78%',
      cortLeft: '行动力 · 22%',
      dirHeader: '方向校准：先找到“真正想做的事” · SHELDON & ELLIOT (1999) JPSP',
      dirLeftTitle: '外控目标：觉得“应该做”',
      dirLeftSub: '焦虑内卷 · 齿轮空转耗能',
      dirRightTitle: '自主目标：我真正想做的事',
      dirRightSub: '自我协调 · 注意力收束成激光',
      compHeader: '隐喻一：罗盘先锁定北极星，再变形为点火钥匙',
      compStar: '真正想做的事 · NORTH STAR',
      compKeyTag: '方向明确 → 点火钥匙就位',
      archHeader: '隐喻二：大脑深处的“微全盛胶片库”（自我效能数据库）',
      archReels: [
        { title: '考前最后 30 天', sub: '凌晨刷题死磕到底' },
        { title: '练腿力竭最后一组', sub: '咬牙顶起绝不松手' },
        { title: '通宵修好崩溃方案', sub: '绝境翻盘独立交付' },
      ],
      archNote: '不是封存的旧照片，而是随时能抽取放映的神经燃料',
      genHeader: '隐喻三：记忆导线刺破迷雾，接通地下“全盛发电机”',
      genTopLabel: '地表当下状态',
      genWireLabel: '记忆心锚导线 · MEMORY WIRE',
      genBotTitle: '地下全盛发电机 · PRIME GENERATOR',
      genPowerLabel: '瞬间充能：12% → 100%',
      winHeader: '隐喻四：胜利者效应 · 连锁引爆的正向骨牌（PNAS 2008 / 2010）',
      winStone: '微小胜利',
      winDoms: ['小胜实感', '睾酮/多巴胺↑', '受体敏感度↑', '更大突破'],
      winStat: '+74%',
      winStatSub: '连胜期睾酮实测最高增幅 (Coates 2008)',
      effHeader: '班杜拉自我效能感（1977）：“我能做到”是能力的乘数',
      effBarsTitle: '自我效能感四大来源强度对比（Bandura 1977）',
      effSources: [
        { name: '亲历掌握经验 (Mastery)', val: 0.94, best: true },
        { name: '观察他人榜样 (Vicarious)', val: 0.58, best: false },
        { name: '生理情绪平复 (Somatic)', val: 0.52, best: false },
        { name: '旁人口头鼓励 (Verbal)', val: 0.34, best: false },
      ],
      effCalcTitle: '实战发挥模型算式（模型示意）',
      effCalcA: '能力 80 × 自我怀疑 0.6 = 实战发挥 48',
      effCalcB: '能力 70 × 全盛效能 1.3 = 实战发挥 91',
      speerHeader: '神经心锚机制 · SPEER & DELGADO (2017) NATURE HUMAN BEHAVIOUR',
      speerSub: '面对急性压力冲击：积极胜仗回忆 vs. 中性平淡回忆',
      speerRed: '中性回忆组：皮质醇急剧飙升',
      speerGreen: '积极回忆心锚组：皮质醇被明显缓冲压低',
      speerBrain: '激活纹状体奖赏 + 前额叶调控网络',
      s1Header: '极简重启 · STEP 1：清空焦虑噪音，锁定一件真正想做的事',
      s1Noise: ['怕被评价', '还没完美', '万一失败', '别人进度', '过度计划', '未来迷茫'],
      s1Target: '此刻真正想拿下的事',
      s1Status: 'STEP 1 · TARGET LOCKED',
      s2Header: '极简重启 · STEP 2：抽取“微全盛胶片”，10 秒拉回体感心锚',
      s2ReelTitle: '已选中胶片：练腿力竭顶起最后一组 / 考前死磕',
      s2Cues: ['挺直脊背姿势', '沉稳深呼吸节奏', '咬住不松口眼神'],
      s2Status: 'ANCHOR LOCKED · 100%',
      s3Header: '极简重启 · STEP 3：带着笃定感迈出第一步，推倒第一块骨牌',
      s3Line: 'DAY 1 · 起跑门槛',
      s3Badge: '“我早就赢过” → 第一块骨牌倒下！',
      quoteLeft: '痛苦地扮演别人（内耗）',
      quoteRight: '找到想做的事 × 唤醒最好的自己',
      quoteTag: 'CORE INSIGHT · 高传播核心金句',
      unlockHeader: '一把全盛钥匙，拧碎“我还没准备好”的灰铁锁链',
      unlockChain: '还没准备好 · NOT READY',
      ensembleHeader: '四重回路合奏：定航向 → 抽胶片 → 接电源 → 滚骨牌',
      ensembleNodes: ['1. 北极星罗盘', '2. 微全盛胶片库', '3. 地下发电机', '4. 胜利者骨牌'],
      endTag: 'COATES (2008) · BANDURA (1977) · SPEER & DELGADO (2017) · 猫知大赏',
      endTitle: '别再向外讨要安全感，唤醒你身体里的全盛姿态',
      endSub: '先锚定真正想做的事 · 用过往微胜利点亮今天的第一步',
    },
    en: {
      marks: [
        { t: 0,         no: '00', zh: 'DOUBT & FOG',     en: 'THE HOOK' },
        { t: bT(12.0),  no: '01', zh: 'INWARD RESERVE',  en: 'DIRECTION FIRST' },
        { t: bT(35.0),  no: '02', zh: 'PRIME SCIENCE',   en: 'WINNER EFFECT & ANCHOR' },
        { t: bT(68.0),  no: '03', zh: '3-STEP REBOOT',   en: 'BEHAVIORAL ANCHORING' },
        { t: bT(94.0),  no: '04', zh: 'PRIME CLOSURE',   en: 'CLAIM WHAT MATTERS' },
      ],
      hookCliff: 'UNCERTAINTY CANYON',
      hookPop1: 'Not ready yet',
      hookPop2: 'What if I fail?',
      hookPop3: 'Not good enough',
      hookBat: 'CURRENT CHARGE · 12% (MODEL)',
      hookEcho: 'DORMANT PRIME · PAST GRIT ECHO',
      titleBadge: 'VIBE CATPEDIA · BEHAVIORAL PSYCHOLOGY & NEUROSCIENCE',
      titleMain: 'PRIME STATE',
      titleSize: 132,
      titleTrack: 14,
      titleSub: 'UNLOCK YOUR BEST SELF FROM PAST WINS',
      titleCite: 'COATES (2008) · BANDURA (1977) · SPEER & DELGADO (2017)',
      trapHeader: 'BLIND SPOT: BORROWING ANXIETY vs. AWAKENING INNER RESERVE',
      trapLeftTitle: 'Chasing Validation & Future Fear',
      trapLeftBubbles: ['Approval?', 'What if?', 'Not perfect'],
      trapLeftDrain: 'ENERGY DRAIN -40%',
      trapRightTitle: 'Inward Awakening · Deep Reserve',
      trapRightSub: 'Every battle you already fought lives beneath your feet',
      cortHeader: 'THE NEURAL COST OF UNCERTAINTY · COATES & HERBERT (2008) PNAS',
      cortGauge: 'STRESS HORMONE: CORTISOL',
      cortZone: 'Spikes under uncertainty',
      cortCpuTitle: 'PREFRONTAL BANDWIDTH ALLOCATION (MODEL)',
      cortWaste: 'Catastrophizing & Doubt · 78%',
      cortLeft: 'Action · 22%',
      dirHeader: 'CALIBRATION: PICK WHAT YOU TRULY WANT · SHELDON & ELLIOT (1999)',
      dirLeftTitle: 'Controlled Goal: "I Should"',
      dirLeftSub: 'Spinning gears · Burnout & scatter',
      dirRightTitle: 'Self-Concordant Goal: "I Want"',
      dirRightSub: 'Aligned focus · Laser beam drive',
      compHeader: 'METAPHOR 1: COMPASS LOCKS THE NORTH STAR, THEN MORPHS INTO A KEY',
      compStar: 'WHAT YOU TRULY WANT',
      compKeyTag: 'DIRECTION SET → IGNITION KEY READY',
      archHeader: 'METAPHOR 2: THE MICRO-PRIME FILM ARCHIVE INSIDE YOUR MIND',
      archReels: [
        { title: 'Final Exam Sprint', sub: 'Late-night grit to the finish' },
        { title: 'Last Rep on Leg Day', sub: 'Refusing to drop the weight' },
        { title: 'All-Night Crisis Fix', sub: 'Delivered under pressure' },
      ],
      archNote: 'Not dusty souvenirs—live neural fuel ready to replay on demand',
      genHeader: 'METAPHOR 3: MEMORY WIRE PLUGGING INTO THE UNDERGROUND GENERATOR',
      genTopLabel: 'SURFACE STATE',
      genWireLabel: 'MEMORY ANCHOR CABLE',
      genBotTitle: 'UNDERGROUND PRIME GENERATOR',
      genPowerLabel: 'INSTANT SURGE: 12% → 100%',
      winHeader: 'METAPHOR 4: THE WINNER EFFECT CHAIN REACTION (PNAS 2008 / 2010)',
      winStone: 'Micro-Win',
      winDoms: ['Small Win', 'Testosterone↑', 'Receptor Gain↑', 'Bigger Win'],
      winStat: '+74%',
      winStatSub: 'Peak testosterone surge during winning streaks (Coates 2008)',
      effHeader: 'BANDURA SELF-EFFICACY (1977): BELIEF MULTIPLIES RAW ABILITY',
      effBarsTitle: '4 SOURCES OF SELF-EFFICACY (BANDURA 1977)',
      effSources: [
        { name: 'Mastery Experiences', val: 0.94, best: true },
        { name: 'Vicarious Modeling', val: 0.58, best: false },
        { name: 'Somatic Calm', val: 0.52, best: false },
        { name: 'Verbal Pep Talks', val: 0.34, best: false },
      ],
      effCalcTitle: 'REAL-WORLD OUTPUT FORMULA (MODEL)',
      effCalcA: 'Skill 80 × Doubt 0.6 = Output 48',
      effCalcB: 'Skill 70 × Prime Efficacy 1.3 = Output 91',
      speerHeader: 'NEURAL ANCHORING · SPEER & DELGADO (2017) NATURE HUMAN BEHAVIOUR',
      speerSub: 'Under acute stress: Positive Win Recall vs. Neutral Memory',
      speerRed: 'Neutral Memory: Acute Cortisol Spike',
      speerGreen: 'Positive Win Anchor: Cortisol Buffered Down',
      speerBrain: 'Activates Striatal Reward & Prefrontal Regulation',
      s1Header: 'REBOOT STEP 1: SILENCE NOISE & LOCK ONE TRUE GOAL',
      s1Noise: ['Judgment', 'Perfection', 'Failure', 'Peers', 'Overplan', 'Fog'],
      s1Target: 'THE ONE GOAL YOU TRULY WANT',
      s1Status: 'STEP 1 · TARGET LOCKED',
      s2Header: 'REBOOT STEP 2: PULL ONE MICRO-PRIME REEL & REPLAY ITS GRIT',
      s2ReelTitle: 'ACTIVE REEL: Final Gym Rep / Exam Sprint Grit',
      s2Cues: ['Upright Posture', 'Steady Breath', 'Locked-In Gaze'],
      s2Status: 'ANCHOR LOCKED · 100%',
      s3Header: 'REBOOT STEP 3: STEP IN WITH CERTAINTY & TOPPLE DOMINO ONE',
      s3Line: 'DAY 1 · STARTING LINE',
      s3Badge: '"I HAVE BEATEN THIS BEFORE" → DOMINO 1 FALLS',
      quoteLeft: 'Pretending to be someone else',
      quoteRight: 'What Matters × Your Best Self',
      quoteTag: 'CORE INSIGHT · AWAKEN, DON’T IMITATE',
      unlockHeader: 'ONE PRIME KEY SHATTERS THE "NOT READY YET" CHAIN',
      unlockChain: 'NOT READY YET',
      ensembleHeader: 'FULL LOOP: COMPASS → FILM ARCHIVE → GENERATOR → DOMINOES',
      ensembleNodes: ['1. North Star Key', '2. Micro-Prime Reel', '3. Prime Generator', '4. Winner Chain'],
      endTag: 'COATES (2008) · BANDURA (1977) · SPEER & DELGADO (2017) · VIBE CATPEDIA',
      endTitle: 'Stop Begging the Future for Certainty — Unlock Your Prime State',
      endSub: 'Lock onto what truly matters · Let past wins power your very first step today',
    },
  };
  const L = I18N[LANG];
  const fHead = LANG === 'en' ? 'lorab' : 'serif';
  const fBody = LANG === 'en' ? 'lorar' : 'serifr';
  const fSans = LANG === 'en' ? 'mono' : 'sansm';
  const fMono = 'mono';

  /* ---------- Reusable Visual Primitives ---------- */
  function drawStageHeader(fr, text, accent = PAL.gold, a = 1) {
    if (a <= 0.01) return;
    fr.text(text, W / 2, 152, {
      font: fMono, size: 22, track: LANG === 'en' ? 3 : 2, color: accent, a: 0.94 * a,
      glow: 8, glowColor: accent, glowA: 0.25,
    });
    fr.line(W / 2 - 420, 178, W / 2 + 420, 178, { color: accent, w: 1.2, a: 0.26 * a });
  }

  function drawPerson(fr, cx, cy, scale = 1, o = {}) {
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.01) return;
    const col = o.color || PAL.ice;
    const core = o.core == null ? 0.2 : o.core;
    const lean = o.lean || 0;
    const stride = o.stride || 0;
    fr.g({ at: [cx, cy], s: scale, a }, () => {
      if (core > 0.05) {
        fr.glow(0, -18, 95 * (0.6 + core * 0.6), o.coreColor || PAL.gold, 0.36 * core);
      }
      // Head
      fr.circle(lean * 12, -92, 22, { fill: PAL.cardHi, color: col, w: 2.6, glow: core > 0.5 ? 12 : 4, glowColor: col });
      // Torso
      fr.poly([
        [-28 + lean * 8, -62],
        [28 + lean * 8, -62],
        [22, 16],
        [-22, 16],
      ], { fill: PAL.card, color: col, w: 2.6, close: true });
      // Chest core energy orb
      if (core > 0.02) {
        fr.circle(lean * 4, -26, 9 + 5 * core, {
          fill: o.coreColor || PAL.gold, fa: 0.25 + 0.75 * core,
          color: o.coreColor || PAL.gold, w: 1.8, glow: 14 * core, glowColor: o.coreColor || PAL.gold,
        });
      }
      // Arms
      fr.line(-28 + lean * 8, -56, -42 - stride * 12, 8, { color: col, w: 4, cap: 'round' });
      fr.line(28 + lean * 8, -56, 42 + stride * 18, -10 * stride + 6, { color: col, w: 4, cap: 'round' });
      // Legs
      fr.line(-14, 16, -24 - stride * 26, 92, { color: col, w: 4.5, cap: 'round' });
      fr.line(14, 16, 24 + stride * 28, 92 - stride * 8, { color: col, w: 4.5, cap: 'round' });
    });
  }

  function drawBattery(fr, x, y, w, h, pct, label, o = {}) {
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.01) return;
    const p = clamp(pct);
    const col = p <= 0.22 ? PAL.rose : p >= 0.75 ? PAL.emerald : PAL.gold;
    fr.g({ a }, () => {
      fr.rect(x, y, w, h, { r: 10, fill: PAL.card, color: col, w: 2 });
      fr.rect(x + w, y + h * 0.28, 8, h * 0.44, { r: 3, fill: col, fa: 0.8 });
      const innerW = Math.max(8, (w - 14) * p);
      fr.rect(x + 7, y + 7, innerW, h - 14, { r: 6, fill: col, fa: 0.88, glow: 12, glowColor: col });
      fr.text(`${Math.round(p * 100)}%`, x + w / 2, y + h / 2, {
        font: fMono, size: 22, color: PAL.ink, glow: 6, glowColor: '#000',
      });
      if (label) {
        fr.text(label, x + w / 2, y + h + 26, { font: fMono, size: 18, color: col });
      }
    });
  }

  function drawCompassKey(fr, cx, cy, lockK, morphK, t, a = 1) {
    if (a <= 0.01) return;
    const m = smooth(morphK);
    fr.g({ at: [cx, cy], a }, () => {
      // Outer ring morphing into key bow
      const bowX = lerp(0, -135, m);
      const bowR = lerp(110, 56, m);
      fr.circle(bowX, 0, bowR, {
        fill: PAL.card, fa: 0.85, color: PAL.gold, w: 3.5,
        glow: 16, glowColor: PAL.gold,
      });
      fr.circle(bowX, 0, bowR * 0.72, { color: PAL.ice, w: 1.5, a: 0.65 * (1 - m * 0.5) });

      // Compass ticks fade out during morph
      if (m < 0.95) {
        fr.g({ a: 1 - m }, () => {
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2;
            fr.line(Math.cos(ang) * 86, Math.sin(ang) * 86, Math.cos(ang) * 102, Math.sin(ang) * 102, {
              color: i === 9 ? PAL.gold : PAL.mute, w: i % 3 === 0 ? 2.5 : 1.2,
            });
          }
          // Spinning compass needle locking north (-PI/2)
          const spin = lerp((1 - lockK) * 10.5, -Math.PI / 2, E.out3(lockK));
          fr.g({ rot: spin }, () => {
            fr.poly([[68, 0], [-14, -13], [-14, 13]], { fill: PAL.gold, color: PAL.ink, w: 1.2, close: true });
            fr.poly([[-52, 0], [-14, -10], [-14, 10]], { fill: PAL.ice, fa: 0.5, close: true });
          });
        });
      }

      // Key blade extending right during morph
      if (m > 0.05) {
        const bladeLen = lerp(0, 210, m);
        fr.g({ a: m }, () => {
          fr.rect(bowX + bowR - 4, -10, bladeLen, 20, { r: 4, fill: PAL.gold, color: PAL.ink, w: 1.5, glow: 14, glowColor: PAL.gold });
          // Key teeth
          const tx = bowX + bowR + bladeLen - 64;
          fr.rect(tx, 10, 16, 26, { r: 2, fill: PAL.gold });
          fr.rect(tx + 28, 10, 18, 34, { r: 2, fill: PAL.gold });
          fr.spark(bowX + bowR + bladeLen, 0, 14 + 4 * Math.sin(t * 6), PAL.ice, 0.9);
        });
      }
    });
  }

  function drawFilmReel(fr, cx, cy, w, h, title, sub, activeK, a = 1) {
    if (a <= 0.01) return;
    const col = mix(PAL.border, PAL.gold, activeK);
    fr.g({ at: [cx, cy], a }, () => {
      fr.rect(-w / 2, -h / 2, w, h, {
        r: 14, fill: activeK > 0.4 ? PAL.cardHi : PAL.card, fa: 0.94,
        color: col, w: 1.6 + activeK * 1.4, glow: 18 * activeK, glowColor: PAL.gold,
      });
      // Sprocket holes top and bottom
      const holes = 7;
      for (let i = 0; i < holes; i++) {
        const hx = lerp(-w / 2 + 26, w / 2 - 26, i / (holes - 1));
        fr.rect(hx - 8, -h / 2 + 10, 16, 10, { r: 2, fill: col, fa: 0.3 + 0.5 * activeK });
        fr.rect(hx - 8, h / 2 - 20, 16, 10, { r: 2, fill: col, fa: 0.3 + 0.5 * activeK });
      }
      // Inner frame
      fr.rect(-w / 2 + 20, -h / 2 + 30, w - 40, h - 60, { r: 8, fill: '#070C17', color: col, w: 1, a: 0.65 });
      fr.text(title, 0, -14, { font: fHead, size: 26, color: activeK > 0.4 ? PAL.gold : PAL.ink });
      fr.text(sub, 0, 24, { font: fBody, size: 20, color: activeK > 0.4 ? PAL.sub : PAL.mute });
    });
  }

  function drawGenerator(fr, cx, cy, r, powerK, t, a = 1) {
    if (a <= 0.01) return;
    const p = clamp(powerK);
    fr.g({ at: [cx, cy], a }, () => {
      fr.glow(0, 0, r * (1.4 + 0.6 * p), PAL.gold, 0.14 + 0.42 * p);
      // Outer heavy housing
      fr.circle(0, 0, r, { fill: '#091020', color: mix(PAL.dim, PAL.gold, p), w: 3.5, glow: 18 * p, glowColor: PAL.gold });
      fr.circle(0, 0, r * 0.82, { color: mix(PAL.border, PAL.ice, p), w: 1.5, a: 0.7 });
      // Rotating turbine coils
      const spin = t * (0.4 + 3.6 * p);
      fr.g({ rot: spin }, () => {
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          fr.line(Math.cos(ang) * r * 0.25, Math.sin(ang) * r * 0.25, Math.cos(ang) * r * 0.74, Math.sin(ang) * r * 0.74, {
            color: mix(PAL.dim, PAL.gold, p), w: 5, cap: 'round',
          });
        }
      });
      // Pulsing energy rings when active
      if (p > 0.2) {
        const wave = (t * 0.9) % 1;
        fr.circle(0, 0, r * (0.9 + wave * 0.55), { color: PAL.gold, w: 2, a: (1 - wave) * 0.55 * p });
      }
      fr.circle(0, 0, r * 0.28, { fill: mix(PAL.cardHi, PAL.gold, p), color: PAL.ink, w: 2, glow: 22 * p, glowColor: PAL.gold });
      fr.text(`${Math.round(lerp(12, 100, p))}%`, 0, 0, { font: fMono, size: 22, color: p > 0.5 ? '#060A14' : PAL.ink });
    });
  }

  function drawDominoChain(fr, x0, yBase, labels, k, a = 1) {
    if (a <= 0.01) return;
    const n = labels.length;
    fr.g({ a }, () => {
      for (let i = 0; i < n; i++) {
        const dx = x0 + i * 240;
        const dw = 54 + i * 10;
        const dh = 135 + i * 30;
        const hitAt = i / n;
        const fall = smooth(seg(k, hitAt, hitAt + 0.22));
        const ang = fall * 1.08;
        const lit = fall > 0.1;
        fr.g({ at: [dx, yBase], rot: ang }, () => {
          fr.rect(-dw / 2, -dh, dw, dh, {
            r: 8, fill: lit ? PAL.cardHi : PAL.card,
            color: lit ? PAL.gold : PAL.border, w: 2.2,
            glow: lit ? 16 : 0, glowColor: PAL.gold,
          });
          fr.circle(0, -dh * 0.72, 6, { fill: lit ? PAL.gold : PAL.dim });
          fr.circle(0, -dh * 0.3, 6, { fill: lit ? PAL.ice : PAL.dim });
        });
        fr.text(labels[i], dx + fall * 28, yBase + 54, {
          font: fBody, size: 22, color: lit ? PAL.gold : PAL.mute,
        });
        if (lit) {
          fr.circle(dx, yBase - 12, 32 + fall * 60, { color: PAL.gold, w: 1.5, a: (1 - fall) * 0.65 });
        }
      }
    });
  }

  /* ---------- Act I: Hook (Bars 0 - 7.8) ---------- */
  function drawActOneHook(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 1 (0 - 3.9): Doubt in fog facing Uncertainty Canyon
      if (t < bT(3.9)) {
        const b1 = fade(t, 0, bT(3.9), 0.3, 0.22);
        fr.g({ a: b1 }, () => {
          // Uncertainty Canyon on right
          const canyonX = 980;
          fr.poly([[0, 650], [canyonX, 650], [canyonX + 120, 810], [W, 810], [W, 840], [0, 840]], {
            fill: '#0A1222', color: PAL.border, w: 2, close: true,
          });
          fr.line(canyonX, 650, W - 120, 650, { color: PAL.rose, w: 2, dash: [10, 10], a: 0.55 });
          fr.text(L.hookCliff, 1380, 610, { font: fMono, size: 24, color: PAL.rose, a: 0.9 });

          // Flickering 12% figure
          const flick = 0.7 + 0.3 * Math.sin(t * 11);
          drawPerson(fr, 540, 540, 1.35, { color: PAL.ice, core: 0.12 * flick, coreColor: PAL.rose, lean: -0.25 });
          drawBattery(fr, 445, 705, 190, 40, 0.12, L.hookBat);

          // Red doubt popups
          const pops = [
            { txt: L.hookPop1, x: 350, y: 270, at: 0.6 },
            { txt: L.hookPop2, x: 740, y: 235, at: 1.4 },
            { txt: L.hookPop3, x: 790, y: 360, at: 2.2 },
          ];
          pops.forEach((p, idx) => {
            const pk = E.outBack(seg(t, p.at, p.at + 0.55));
            if (pk <= 0.01) return;
            fr.g({ at: [p.x, p.y + (1 - pk) * 16], s: 0.85 + 0.15 * pk, a: pk }, () => {
              fr.rect(-140, -32, 280, 64, { r: 12, fill: '#1B0D18', color: PAL.rose, w: 2, glow: 10, glowColor: PAL.rose });
              fr.text(`! ${p.txt}`, 0, 0, { font: fBody, size: 24, color: PAL.rose });
            });
          });
        });
      }

      // Beat 2 (3.9 - 7.0): Golden Prime Echo flashes behind the dim figure
      if (t >= bT(3.9)) {
        const b2 = fade(t, bT(3.9), bT(7.0), 0.22, 0.25);
        const flashK = ss(t, bT(4.1), bT(5.6));
        fr.g({ a: b2 }, () => {
          // Expanding golden aura behind figure
          fr.glow(W / 2, 460, 460 * flashK, PAL.gold, 0.25 * flashK);
          // Past heroic silhouette towering behind
          drawPerson(fr, W / 2 + 120, 455, 1.85, {
            color: PAL.gold, core: 0.95 * flashK, coreColor: PAL.gold, lean: 0.25, stride: 0.6, a: 0.52 * flashK,
          });
          // Current figure in foreground with waking golden ember
          drawPerson(fr, W / 2 - 90, 520, 1.35, {
            color: mix(PAL.ice, PAL.gold, flashK * 0.6), core: 0.2 + 0.65 * flashK, coreColor: PAL.gold,
          });
          fr.text(L.hookEcho, W / 2, 740, { font: fMono, size: 22, track: 3, color: PAL.gold, a: flashK });
        });
      }
    });
  }

  /* ---------- Act II: Outward Anxiety vs. Inward Reserve & Direction (Bars 12 - 35) ---------- */
  function drawActTwoDirection(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 4 (12.0 - 17.6): Outward Anxiety vs. Inward Reserve
      if (t >= bT(12.0) && t < bT(17.6)) {
        const k = fade(t, bT(12.0), bT(17.6), 0.25, 0.22);
        const pK = ss(t, bT(12.2), bT(16.0));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.trapHeader, PAL.ice);
          fr.line(W / 2, 220, W / 2, 800, { color: PAL.border, w: 1.5, dash: [8, 8] });

          // Left: Outward chasing fragile bubbles
          fr.rect(140, 220, 740, 560, { r: 20, fill: PAL.card, fa: 0.75, color: PAL.rose, w: 1.5, a: 0.6 });
          fr.text(L.trapLeftTitle, 510, 270, { font: fHead, size: 28, color: PAL.rose });
          drawPerson(fr, 340, 540, 1.1, { color: PAL.mute, core: 0.05, lean: 0.35 });
          L.trapLeftBubbles.forEach((b, i) => {
            const bx = 560 + (i % 2) * 145;
            const by = 365 + i * 95 - Math.sin(t * 2 + i) * 10;
            const pop = seg(pK, 0.25 + i * 0.2, 0.55 + i * 0.2);
            fr.circle(bx, by, 56 * (1 - pop * 0.25), { color: PAL.rose, w: 1.8, dash: [6, 5], a: 1 - pop * 0.7 });
            fr.text(b, bx, by, { font: fBody, size: 22, color: PAL.rose, a: 1 - pop * 0.75 });
          });
          fr.text(L.trapLeftDrain, 510, 725, { font: fMono, size: 24, color: PAL.rose });

          // Right: Inward glowing underground root reserve
          fr.rect(1040, 220, 740, 560, { r: 20, fill: PAL.card, fa: 0.82, color: PAL.gold, w: 1.8, a: 0.8 });
          fr.text(L.trapRightTitle, 1410, 270, { font: fHead, size: 28, color: PAL.gold });
          drawPerson(fr, 1410, 445, 1.05, { color: PAL.gold, core: 0.55 + 0.3 * pK, coreColor: PAL.gold });
          // Glowing roots below ground
          fr.line(1140, 548, 1680, 548, { color: PAL.border, w: 2 });
          for (let i = -3; i <= 3; i++) {
            const rx = 1410 + i * 68;
            const ry = 655 + Math.abs(i) * 12;
            fr.line(1410, 548, rx, ry, { color: PAL.gold, w: 3, a: 0.35 + 0.65 * pK, glow: 10 * pK, glowColor: PAL.gold });
            fr.circle(rx, ry, 7, { fill: PAL.gold, a: pK, glow: 10, glowColor: PAL.gold });
          }
          fr.text(L.trapRightSub, 1410, 725, { font: fBody, size: 22, color: PAL.sub });
        });
      }

      // Beat 5 (17.6 - 23.5): Cortisol & Prefrontal Bandwidth (Coates & Herbert 2008)
      if (t >= bT(17.6) && t < bT(23.5)) {
        const k = fade(t, bT(17.6), bT(23.5), 0.22, 0.22);
        const sK = E.out3(seg(t, bT(17.9), bT(21.8)));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.cortHeader, PAL.rose);

          // Left panel: Cortisol Gauge Dial
          fr.rect(150, 225, 680, 540, { r: 22, fill: PAL.card, color: PAL.rose, w: 1.8, a: 0.85 });
          fr.text(L.cortGauge, 490, 280, { font: fMono, size: 24, color: PAL.rose });
          // Semicircle gauge
          const gx = 490, gy = 540, gr = 175;
          fr.arc(gx, gy, gr, Math.PI, Math.PI * 2, { color: PAL.border, w: 22, cap: 'round' });
          const needleAng = lerp(Math.PI * 1.15, Math.PI * 1.88, sK);
          fr.arc(gx, gy, gr, Math.PI, needleAng, { color: PAL.rose, w: 22, cap: 'round', glow: 16, glowColor: PAL.rose });
          fr.line(gx, gy, gx + Math.cos(needleAng) * 140, gy + Math.sin(needleAng) * 140, { color: PAL.ink, w: 5, cap: 'round' });
          fr.circle(gx, gy, 14, { fill: PAL.rose });
          fr.text(`+${Math.round(lerp(12, 84, sK))}%`, gx, gy - 45, { font: fMono, size: 46, color: PAL.rose });
          fr.text(L.cortZone, gx, 665, { font: fBody, size: 24, color: PAL.sub });

          // Right panel: Prefrontal CPU Bandwidth Bar
          fr.rect(880, 225, 890, 540, { r: 22, fill: PAL.card, color: PAL.ice, w: 1.6, a: 0.85 });
          fr.text(L.cortCpuTitle, 1325, 280, { font: fHead, size: 26, color: PAL.ink });
          const barX = 950, barY = 390, barW = 750, barH = 92;
          fr.rect(barX, barY, barW, barH, { r: 14, fill: '#080E1B', color: PAL.border, w: 2 });
          const wasteW = barW * lerp(0.25, 0.78, sK);
          fr.rect(barX + 4, barY + 4, wasteW - 4, barH - 8, { r: 10, fill: PAL.rose, fa: 0.85, glow: 14, glowColor: PAL.rose });
          fr.rect(barX + wasteW + 4, barY + 4, barW - wasteW - 8, barH - 8, { r: 10, fill: PAL.emerald, fa: 0.85 });
          fr.text(L.cortWaste, barX + wasteW / 2, barY + barH + 45, { font: fBody, size: 24, color: PAL.rose });
          fr.text(L.cortLeft, barX + wasteW + (barW - wasteW) / 2, barY - 38, { font: fMono, size: 22, color: PAL.emerald });
          fr.text('78%', barX + wasteW / 2, barY + barH / 2, { font: fMono, size: 34, color: PAL.ink });
          fr.text('22%', barX + wasteW + (barW - wasteW) / 2, barY + barH / 2, { font: fMono, size: 26, color: '#060A14' });
        });
      }

      // Beat 6 (23.5 - 29.5): Direction Calibration (Sheldon & Elliot 1999)
      if (t >= bT(23.5) && t < bT(29.5)) {
        const k = fade(t, bT(23.5), bT(29.5), 0.22, 0.22);
        const fK = ss(t, bT(24.0), bT(28.0));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.dirHeader, PAL.gold);

          // Left: Controlled Goal ("I Should") spinning scattered gears
          fr.rect(140, 225, 760, 540, { r: 22, fill: PAL.card, color: PAL.dim, w: 1.6 });
          fr.text(L.dirLeftTitle, 520, 280, { font: fHead, size: 28, color: PAL.mute });
          fr.circle(520, 470, 95, { color: PAL.dim, w: 6, dash: [14, 10], a: 0.7 });
          for (let i = 0; i < 6; i++) {
            const ang = t * 1.6 + (i / 6) * Math.PI * 2;
            fr.line(520, 470, 520 + Math.cos(ang) * 145, 470 + Math.sin(ang) * 145, { color: PAL.rose, w: 2, dash: [6, 6], a: 0.6 });
          }
          fr.text(L.dirLeftSub, 520, 705, { font: fBody, size: 24, color: PAL.rose });

          // Right: Self-Concordant Goal ("I Truly Want") focusing into golden laser
          fr.rect(1020, 225, 760, 540, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.2, glow: 16, glowColor: PAL.gold });
          fr.text(L.dirRightTitle, 1400, 280, { font: fHead, size: 28, color: PAL.gold });
          fr.glow(1280, 470, 120, PAL.gold, 0.35 * fK);
          fr.circle(1240, 470, 62, { fill: PAL.gold, fa: 0.9, color: PAL.ink, w: 2 });
          // Laser beam shooting right to target star
          const beamW = lerp(40, 430, fK);
          fr.line(1302, 470, 1302 + beamW, 470, { color: PAL.gold, w: 12, glow: 20, glowColor: PAL.gold });
          fr.spark(1302 + beamW, 470, 20, PAL.ice, fK);
          fr.text(L.dirRightSub, 1400, 705, { font: fBody, size: 24, color: PAL.sub });
        });
      }

      // Beat 7 (29.5 - 35.0): Metaphor 1 — Compass to Ignition Key
      if (t >= bT(29.5)) {
        const k = fade(t, bT(29.5), bT(35.0), 0.22, 0.25);
        const lockK = seg(t, bT(29.6), bT(31.8));
        const morphK = seg(t, bT(31.9), bT(34.2));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.compHeader, PAL.gold);
          // North Star above
          const starY = 265;
          fr.glow(W / 2, starY, 130, PAL.gold, 0.35);
          fr.spark(W / 2, starY, 26 + 4 * Math.sin(t * 5), PAL.gold, 1);
          fr.text(L.compStar, W / 2, starY - 46, { font: fMono, size: 22, color: PAL.gold });

          // Morphing compass -> ignition key
          drawCompassKey(fr, W / 2 - 40, 520, lockK, morphK, t, 1);

          // Engine keyhole on the right
          const slotA = ss(morphK, 0.3, 0.9);
          fr.g({ a: slotA }, () => {
            fr.rect(1230, 440, 170, 160, { r: 22, fill: PAL.cardHi, color: PAL.ice, w: 2.2, glow: 14, glowColor: PAL.ice });
            fr.circle(1315, 520, 28, { fill: '#060A14', color: PAL.gold, w: 2 });
            fr.text(L.compKeyTag, W / 2, 740, { font: fHead, size: 28, color: PAL.emerald });
          });
        });
      }
    });
  }

  /* ---------- Act III: Brain Film Archive, Generator, Winner Effect, Bandura, Speer (Bars 35 - 68) ---------- */
  function drawActThreeScience(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 8 (35.0 - 41.0): Metaphor 2 — Micro-Prime Film Archive
      if (t >= bT(35.0) && t < bT(41.0)) {
        const k = fade(t, bT(35.0), bT(41.0), 0.25, 0.22);
        const rK = ss(t, bT(35.3), bT(39.8));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.archHeader, PAL.gold);
          // Outer mind archive frame
          fr.rect(170, 215, 1580, 505, { r: 26, fill: PAL.card, fa: 0.72, color: PAL.ice, w: 1.5, a: 0.65 });
          L.archReels.forEach((reel, i) => {
            const rx = 445 + i * 515;
            const pop = ss(rK, i * 0.22, 0.35 + i * 0.22);
            const active = i === 1 ? ss(rK, 0.55, 0.95) : 0.25 * pop;
            drawFilmReel(fr, rx, 455 - active * 26, 440, 270, reel.title, reel.sub, active, pop);
          });
          fr.text(L.archNote, W / 2, 765, { font: fBody, size: 26, color: PAL.sub, a: ss(rK, 0.4, 0.9) });
        });
      }

      // Beat 9 (41.0 - 47.5): Metaphor 3 — Underground Prime Generator
      if (t >= bT(41.0) && t < bT(47.5)) {
        const k = fade(t, bT(41.0), bT(47.5), 0.22, 0.22);
        const wireK = E.out3(seg(t, bT(41.4), bT(43.8)));
        const powerK = E.out3(seg(t, bT(43.8), bT(46.5)));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.genHeader, PAL.gold);
          // Ground horizon splitting surface & underground
          fr.line(140, 495, 1780, 495, { color: PAL.border, w: 2.5 });
          fr.rect(140, 495, 1640, 315, { fill: '#070B16', fa: 0.75 });

          // Surface protagonist & battery
          drawPerson(fr, 470, 390, 1.05, {
            color: mix(PAL.ice, PAL.gold, powerK),
            core: lerp(0.12, 1.0, powerK),
            coreColor: PAL.gold,
          });
          fr.text(L.genTopLabel, 240, 260, { font: fMono, size: 20, color: PAL.mute });
          drawBattery(fr, 165, 310, 175, 38, lerp(0.12, 1.0, powerK), '');

          // Glowing Memory Anchor Wire plunging underground
          const wireEndX = lerp(470, 1280, wireK);
          const wireEndY = lerp(390, 650, wireK);
          fr.line(470, 390, wireEndX, wireEndY, { color: PAL.gold, w: 6, glow: 18, glowColor: PAL.gold });
          fr.text(L.genWireLabel, 840, 450, { font: fMono, size: 20, color: PAL.gold, a: wireK });

          // Underground Prime Generator
          drawGenerator(fr, 1280, 650, 118, powerK, t, 1);
          fr.text(L.genBotTitle, 790, 630, { font: fHead, size: 28, color: PAL.gold });
          fr.text(L.genPowerLabel, 790, 675, { font: fMono, size: 24, color: PAL.emerald, a: powerK });
        });
      }

      // Beat 10 (47.5 - 54.5): Metaphor 4 — Winner Effect Domino Chain + Coates & Herbert (2008) +74%
      if (t >= bT(47.5) && t < bT(54.5)) {
        const k = fade(t, bT(47.5), bT(54.5), 0.22, 0.22);
        const domK = seg(t, bT(48.0), bT(52.8));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.winHeader, PAL.gold);

          // Rolling golden stone hitting Domino 1 (label placed cleanly above stone)
          const stoneX = lerp(180, 355, E.in2(seg(domK, 0, 0.14)));
          fr.circle(stoneX, 585, 28, { fill: PAL.gold, color: PAL.ink, w: 2, glow: 16, glowColor: PAL.gold });
          fr.text(L.winStone, stoneX, 526, { font: fBody, size: 22, color: PAL.gold });

          drawDominoChain(fr, 445, 620, L.winDoms, domK, 1);

          // Empirical stat badge (+74%) with generous width
          const stK = ss(t, bT(49.8), bT(52.0));
          fr.g({ a: stK }, () => {
            fr.rect(1190, 205, 600, 195, { r: 20, fill: PAL.cardHi, color: PAL.gold, w: 2, glow: 14, glowColor: PAL.gold });
            fr.text(L.winStat, 1490, 282, { font: 'latinm', size: 84, color: PAL.gold, glow: 18, glowColor: PAL.gold });
            fr.text(L.winStatSub, 1490, 360, { font: fBody, size: 19, color: PAL.sub });
          });
        });
      }

      // Beat 11 (54.5 - 61.5): Bandura Self-Efficacy (1977) + Formula Demo
      if (t >= bT(54.5) && t < bT(61.5)) {
        const k = fade(t, bT(54.5), bT(61.5), 0.22, 0.22);
        const bK = E.out3(seg(t, bT(55.0), bT(59.2)));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.effHeader, PAL.ice);

          // Left panel: 4 Sources bar chart
          fr.rect(130, 220, 820, 560, { r: 22, fill: PAL.card, color: PAL.border, w: 1.6 });
          fr.text(L.effBarsTitle, 540, 275, { font: fHead, size: 25, color: PAL.ink });
          L.effSources.forEach((src, i) => {
            const ry = 355 + i * 102;
            const col = src.best ? PAL.gold : PAL.ice;
            fr.text(src.name, 175, ry - 26, { font: fBody, size: 22, color: src.best ? PAL.gold : PAL.sub, align: 'l' });
            fr.rect(175, ry, 720, 32, { r: 8, fill: '#080E1B' });
            fr.rect(175, ry, 720 * src.val * bK, 32, { r: 8, fill: col, fa: src.best ? 0.95 : 0.55, glow: src.best ? 16 : 0, glowColor: col });
          });

          // Right panel: Output Formula Model
          fr.rect(990, 220, 800, 560, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 1.8 });
          fr.text(L.effCalcTitle, 1390, 275, { font: fHead, size: 26, color: PAL.gold });

          const cK = ss(t, bT(56.5), bT(59.8));
          // Row A (Doubt)
          fr.rect(1040, 350, 700, 155, { r: 16, fill: '#170E18', color: PAL.rose, w: 1.5, a: cK });
          fr.text(L.effCalcA, 1390, 428, { font: fMono, size: 26, color: PAL.rose, a: cK });
          // Row B (Prime Efficacy)
          fr.rect(1040, 550, 700, 165, { r: 16, fill: '#0C1F1D', color: PAL.emerald, w: 2, glow: 14, glowColor: PAL.emerald, a: cK });
          fr.text(L.effCalcB, 1390, 632, { font: fMono, size: 28, color: PAL.emerald, a: cK });
        });
      }

      // Beat 12 (61.5 - 68.0): Speer & Delgado (2017) Nature Human Behaviour — Cortisol Shield
      if (t >= bT(61.5)) {
        const k = fade(t, bT(61.5), bT(68.0), 0.22, 0.25);
        const curK = seg(t, bT(61.9), bT(66.2));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.speerHeader, PAL.emerald);
          fr.text(L.speerSub, W / 2, 212, { font: fBody, size: 24, color: PAL.sub });

          // Chart Box
          const cx0 = 240, cx1 = 1680, cy0 = 690, cy1 = 285;
          fr.rect(cx0 - 40, cy1 - 30, cx1 - cx0 + 80, cy0 - cy1 + 110, { r: 22, fill: PAL.card, color: PAL.border, w: 1.5 });
          fr.line(cx0, cy0, cx1, cy0, { color: PAL.dim, w: 2 });
          fr.line(cx0, cy0, cx0, cy1, { color: PAL.dim, w: 2 });

          // Neutral memory cortisol spike curve (Red) vs Positive memory shield (Green), peak shifted left
          const ptsRed = [], ptsGreen = [];
          const steps = 48;
          for (let i = 0; i <= steps; i++) {
            const u = (i / steps) * curK;
            const px = lerp(cx0, cx1, u);
            const hump = Math.exp(-Math.pow((u - 0.36) / 0.18, 2));
            ptsRed.push([px, cy0 - hump * 320 - 30]);
            ptsGreen.push([px, cy0 - hump * 105 - 30]);
          }
          fr.poly(ptsRed, { color: PAL.rose, w: 5, glow: 12, glowColor: PAL.rose });
          fr.poly(ptsGreen, { color: PAL.emerald, w: 6, glow: 16, glowColor: PAL.emerald });

          const legK = ss(curK, 0.3, 0.75);
          fr.g({ a: legK }, () => {
            fr.rect(1030, 305, 610, 66, { r: 14, fill: '#170D17', color: PAL.rose, w: 1.5 });
            fr.text(L.speerRed, 1335, 338, { font: fBody, size: 22, color: PAL.rose });
            fr.rect(1030, 495, 610, 66, { r: 14, fill: '#0A1C1A', color: PAL.emerald, w: 1.5 });
            fr.text(L.speerGreen, 1335, 528, { font: fBody, size: 22, color: PAL.emerald });
          });
          fr.text(L.speerBrain, W / 2, 740, { font: fMono, size: 20, color: PAL.ice, a: ss(curK, 0.45, 0.9) });
        });
      }
    });
  }

  /* ---------- Act IV: 3-Step Reboot Loop & Core Punchline (Bars 68 - 94) ---------- */
  function drawActFourReboot(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 13 (68.0 - 74.5): Step 1 — Clear 6 noise bubbles, lock 1 true goal
      if (t >= bT(68.0) && t < bT(74.5)) {
        const k = fade(t, bT(68.0), bT(74.5), 0.25, 0.22);
        const clearK = ss(t, bT(69.0), bT(72.5));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.s1Header, PAL.gold);

          const coords = [
            [330, 320], [1590, 320], [290, 520],
            [1630, 520], [380, 700], [1540, 700],
          ];
          L.s1Noise.forEach((txt, i) => {
            const [nx, ny] = coords[i];
            const fadeOut = 1 - ss(clearK, i * 0.08, 0.35 + i * 0.08);
            if (fadeOut <= 0.02) return;
            fr.rect(nx - 135, ny - 36, 270, 72, { r: 16, fill: PAL.card, color: PAL.rose, w: 1.5, a: fadeOut });
            fr.text(txt, nx, ny, { font: fBody, size: 24, color: PAL.rose, a: fadeOut });
          });

          // Central North Star Target locking in
          const lockScale = 0.75 + 0.25 * E.outBack(clearK);
          fr.g({ at: [W / 2, 490], s: lockScale }, () => {
            fr.glow(0, 0, 260, PAL.gold, 0.35 * clearK);
            fr.circle(0, 0, 165, { fill: PAL.cardHi, color: PAL.gold, w: 3, glow: 20, glowColor: PAL.gold });
            fr.circle(0, 0, 118, { color: PAL.ice, w: 1.8, dash: [12, 8] });
            fr.spark(0, -48, 22, PAL.gold, 1);
            fr.text(L.s1Target, 0, 18, { font: fHead, size: 32, color: PAL.ink });
            fr.text(L.s1Status, 0, 72, { font: fMono, size: 20, color: PAL.emerald, a: clearK });
          });
        });
      }

      // Beat 14 (74.5 - 81.5): Step 2 — Pull Micro-Prime Reel & Trigger Physical Anchor
      if (t >= bT(74.5) && t < bT(81.5)) {
        const k = fade(t, bT(74.5), bT(81.5), 0.22, 0.22);
        const cueK = ss(t, bT(75.5), bT(79.8));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.s2Header, PAL.gold);
          drawFilmReel(fr, W / 2, 345, 920, 220, L.s2ReelTitle, L.s2Status, cueK, 1);

          // 3 somatic cue cards lighting up below
          L.s2Cues.forEach((cue, i) => {
            const cx = 420 + i * 540;
            const lit = ss(cueK, i * 0.24, 0.36 + i * 0.24);
            fr.rect(cx - 220, 535, 440, 130, {
              r: 18, fill: PAL.cardHi,
              color: mix(PAL.border, PAL.emerald, lit), w: 2.2,
              glow: 14 * lit, glowColor: PAL.emerald,
            });
            fr.text(`0${i + 1} · ${cue}`, cx, 600, { font: fHead, size: 26, color: lit > 0.4 ? PAL.emerald : PAL.mute });
          });

          fr.text(L.s2Status, W / 2, 745, { font: fMono, size: 28, color: PAL.gold, a: ss(cueK, 0.6, 1), glow: 12, glowColor: PAL.gold });
        });
      }

      // Beat 15 (81.5 - 88.5): Step 3 — Step across Day 1 line & topple Domino 1
      if (t >= bT(81.5) && t < bT(88.5)) {
        const k = fade(t, bT(81.5), bT(88.5), 0.22, 0.22);
        const stepK = E.out3(seg(t, bT(81.8), bT(86.8)));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.s3Header, PAL.emerald);
          // Starting threshold line drawn cleanly behind and above figure
          fr.line(700, 265, 700, 690, { color: PAL.ice, w: 2.5, dash: [12, 8], a: 0.7 });
          fr.text(L.s3Line, 700, 232, { font: fMono, size: 20, color: PAL.ice });

          // Protagonist stepping boldly across line
          const px = lerp(450, 910, stepK);
          drawPerson(fr, px, 505, 1.35, { color: PAL.gold, core: 1.0, coreColor: PAL.gold, lean: 0.22, stride: stepK });

          // First golden dominoes toppling ahead
          const domHit = seg(stepK, 0.48, 1.0);
          drawDominoChain(fr, 1180, 610, ['DAY 1', 'DAY 2', 'MOMENTUM'], domHit, 1);

          fr.text(L.s3Badge, W / 2, 755, { font: fHead, size: 28, color: PAL.gold, a: ss(stepK, 0.45, 0.9) });
        });
      }

      // Beat 16 (88.5 - 94.0): Core Insight Punchline Card
      if (t >= bT(88.5)) {
        const k = fade(t, bT(88.5), bT(94.0), 0.22, 0.25);
        const cK = E.out3(seg(t, bT(88.8), bT(92.0)));
        fr.g({ a: k }, () => {
          fr.rect(240, 280, 620, 320, { r: 20, fill: PAL.card, color: PAL.dim, w: 1.5, a: 1 - 0.55 * cK });
          fr.text(L.quoteLeft, 550, 440, { font: fHead, size: 28, color: PAL.mute, a: 1 - 0.65 * cK });

          fr.rect(940, 260, 760, 360, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.5, glow: 22 * cK, glowColor: PAL.gold });
          fr.text(L.quoteTag, 1320, 330, { font: fMono, size: 18, color: PAL.ice });
          fr.text(L.quoteRight, 1320, 455, { font: fHead, size: 36, color: PAL.gold, glow: 14, glowColor: PAL.gold });
        });
      }
    });
  }

  /* ---------- Act V: Unlock Chain, 4-Metaphor Ensemble & Loop Closure (Bars 94 - 112) ---------- */
  function drawActFiveFinale(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 17 (94.0 - 100.0): Shattering the "Not Ready Yet" chain
      if (t >= bT(94.0) && t < bT(100.0)) {
        const k = fade(t, bT(94.0), bT(100.0), 0.25, 0.22);
        const brkK = seg(t, bT(94.3), bT(98.2));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.unlockHeader, PAL.gold);
          // Heavy gray chain bar snapping apart
          const gap = brkK * 240;
          fr.rect(340 - gap, 445, 580, 68, { r: 16, fill: '#1E293B', color: PAL.dim, w: 2, a: 1 - brkK * 0.4 });
          fr.rect(1000 + gap, 445, 580, 68, { r: 16, fill: '#1E293B', color: PAL.dim, w: 2, a: 1 - brkK * 0.4 });
          if (brkK < 0.35) {
            fr.text(L.unlockChain, W / 2, 479, { font: fMono, size: 28, color: PAL.rose, a: 1 - brkK / 0.35 });
          }
          // Golden sparks rising at break center
          for (let i = 0; i < 24; i++) {
            const ang = hash(i * 13) * Math.PI * 2;
            const dist = brkK * (90 + hash(i * 7) * 320);
            fr.spark(W / 2 + Math.cos(ang) * dist, 479 + Math.sin(ang) * dist - brkK * 90, 9, PAL.gold, (1 - brkK * 0.4) * ss(brkK, 0.05, 0.25));
          }
          drawCompassKey(fr, W / 2, 479, 1, 1, t, 0.85 + 0.15 * brkK);
        });
      }

      // Beat 18 (100.0 - 105.5): 4-Metaphor Integrated Circuit Panorama
      if (t >= bT(100.0) && t < bT(105.5)) {
        const k = fade(t, bT(100.0), bT(105.5), 0.22, 0.22);
        const fK = ss(t, bT(100.1), bT(103.0));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.ensembleHeader, PAL.gold);
          const xs = [310, 740, 1180, 1610];
          fr.line(xs[0], 470, lerp(xs[0], xs[3], fK), 470, { color: PAL.gold, w: 5, glow: 16, glowColor: PAL.gold });
          xs.forEach((nx, i) => {
            const nk = ss(fK, i * 0.12, 0.25 + i * 0.12);
            fr.rect(nx - 170, 315, 340, 310, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2, glow: 14 * nk, glowColor: PAL.gold, a: nk });
            fr.text(L.ensembleNodes[i], nx, 575, { font: fHead, size: 24, color: PAL.gold, a: nk });
          });
          drawCompassKey(fr, xs[0] - 25, 425, 1, 1, t, 0.9);
          drawFilmReel(fr, xs[1], 425, 250, 150, 'PRIME', 'ANCHOR', 1, ss(fK, 0.12, 0.35));
          drawGenerator(fr, xs[2], 425, 68, 1, t, ss(fK, 0.25, 0.5));
          drawDominoChain(fr, xs[3] - 75, 485, ['', ''], ss(fK, 0.45, 0.95), ss(fK, 0.35, 0.65));
        });
      }

      // Beat 19 (105.5 - 112.0): Loop Closure (100% Prime Figure Crossing Canyon) + Final Rule Card
      if (t >= bT(105.5)) {
        const ka = fade(t, bT(105.5), DUR, 0.25, 0.65);
        const cardK = E.out3(seg(t, bT(106.0), bT(108.4)));
        fr.g({ a: ka }, () => {
          // Background loop closure: same canyon from Beat 1, now bridged with golden light & 100% charged figure
          fr.g({ a: 0.28 }, () => {
            fr.line(220, 690, 1700, 690, { color: PAL.gold, w: 4, glow: 16, glowColor: PAL.gold });
            drawGenerator(fr, 340, 740, 72, 1, t, 0.9);
            drawPerson(fr, 960, 560, 1.35, { color: PAL.gold, core: 1.0, coreColor: PAL.gold, stride: 0.7 });
          });

          const pulse = mix(PAL.gold, PAL.ice, 0.35 + 0.35 * Math.sin((t * Math.PI) / BEAT));
          K.ruleCard(fr, W / 2, 470, 1480, 275, L.endTitle, L.endSub, {
            tag: L.endTag,
            bg: '#091020',
            border: pulse,
            titleColor: PAL.gold,
            titleSize: LANG === 'en' ? 36 : 42,
            a: cardK,
          });
        });
      }
    });
  }

  /* ---------- Main Film Registration ---------- */
  VK.film({
    dur: DUR,
    fps: 30,
    world: 'C',
    meta: {
      root: 0,
      drone: 1,
      bpm: BPM,
      bars: T.bars,
      exportZh: '别再向外寻找安全感了_唤醒你身体里的全盛姿态',
      exportEn: 'Stop Doubting Yourself - Unlock Your Prime State',
    },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);

      /* Mandatory Dual-Corner Catpedia Watermark & Chapter HUD */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Act I-A: Hook (Bars 0 - 7.0) */
      if (t < bT(7.0)) {
        drawActOneHook(fr, t, fade(t, 0, bT(7.0), 0.3, 0.25));
      }

      /* Act I-B: Night Particle Title Card (Bars 7.0 - 12.0) */
      if (t >= bT(7.0) && t < bT(12.0)) {
        const lt = t - bT(7.0);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.24 * (1 - Math.abs(lt) / 0.45), PAL.gold);
        K.titleNight(fr, Math.max(0, lt), {
          badge: L.titleBadge,
          zh: L.titleMain,
          size: L.titleSize,
          track: L.titleTrack,
          sub: L.titleSub,
          en: L.titleCite,
          cy: 430,
          lineY: 565,
          a: fade(t, bT(7.0), bT(12.0), 0.25, 0.25),
        });
      }

      /* Act II: Outward vs. Inward & Direction Calibration (Bars 12 - 35) */
      if (t >= bT(12.0) && t < bT(35.0)) {
        drawActTwoDirection(fr, t, fade(t, bT(12.0), bT(35.0), 0.25, 0.25));
      }

      /* Act III: Neuroscience & Psychology Behind Prime State (Bars 35 - 68) */
      if (t >= bT(35.0) && t < bT(68.0)) {
        drawActThreeScience(fr, t, fade(t, bT(35.0), bT(68.0), 0.25, 0.25));
      }

      /* Act IV: 3-Step Reboot Loop & Core Insight (Bars 68 - 94) */
      if (t >= bT(68.0) && t < bT(94.0)) {
        drawActFourReboot(fr, t, fade(t, bT(68.0), bT(94.0), 0.25, 0.25));
      }

      /* Act V: Unlock Chain, Ensemble & Loop Closure (Bars 94 - 112) */
      if (t >= bT(94.0)) {
        drawActFiveFinale(fr, t, fade(t, bT(94.0), DUR, 0.25, 0.7));
      }

      /* Beat-aligned Event SFX */
      fr.sfx(bT(0.3), 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bT(3.9), 'tock', { pitch: 0, gain: 0.6 });
      fr.sfx(bT(4.6), 'shimmer', { gain: 0.7 });
      fr.sfx(bT(7.0), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(12.2), 'soft', { gain: 0.6 });
      fr.sfx(bT(18.0), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(22.2), 'thud', { gain: 0.65 });
      fr.sfx(bT(29.8), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(35.1), 'bloom', { root: 1, gain: 0.75 });
      fr.sfx(bT(41.2), 'rise', { gain: 0.7 });
      fr.sfx(bT(44.2), 'shimmer', { gain: 0.8 });
      fr.sfx(bT(47.8), 'tick', { pitch: 2, gain: 0.65 });
      fr.sfx(bT(50.5), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(54.8), 'tick', { pitch: 0, gain: 0.6 });
      fr.sfx(bT(61.8), 'soft', { gain: 0.65 });
      fr.sfx(bT(68.2), 'tock', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(75.0), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(82.0), 'rise', { gain: 0.7 });
      fr.sfx(bT(85.2), 'thud', { gain: 0.7 });
      fr.sfx(bT(88.6), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(94.6), 'tock', { pitch: 1, gain: 0.65 });
      fr.sfx(bT(96.5), 'shimmer', { gain: 0.8 });
      fr.sfx(bT(100.2), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(105.6), 'bloom', { root: 2, gain: 0.85 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
