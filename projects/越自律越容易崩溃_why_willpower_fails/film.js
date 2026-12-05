/* 《越自律，越容易崩溃？芝加哥大学实验揭秘：靠意志力硬扛，正在毁掉你的行动力》
 * Why Willpower Fails: The University of Chicago Study Exposing Toxic Self-Discipline
 *
 * Style: night (夜曲 · 深空暗场 #060A14 · 暖金 #F8D893 · 冰青 #64E3F6 · 过热红 #E84B75 · 行动绿 #34D399)
 * Mode: silent bilingual (?lang=zh | ?lang=en), dual-line subtitles via K.subs
 * Duration: snapped to 4-bar phrases @ 112.9 BPM via VK.snapBars (112 bars = 238.09s)
 * Verified primary sources:
 * - Woolley, K., & Fishbach, A. (2016), JCR 42(6), 952–966: "For the Fun of It"
 * - Woolley, K., & Fishbach, A. (2017), PSPB 43(2), 151–162: "Immediate Rewards Predict Adherence to Long-Term Goals"
 * - Milkman, K. L., Minson, J. A., & Volpp, K. G. M. (2014), Management Science 60(2), 283–299: Temptation Bundling (+51% gym visits)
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

  /* ---------- Bilingual Dual-Line Subtitles (concise single-line primary) ---------- */
  const SUBS = [
    /* Act I-A: Hook — 3-Day Crash & 1% Battery (Bars 0 - 7.5) */
    {
      a: 0.25, b: bT(3.8) - 0.08,
      zh: '你是不是也列过{完美计划表}，硬撑三天就崩盘，最后还骂自己{!“三分钟热度”}？',
      en: 'Ever made a {flawless plan}, forced through three grueling days, and crashed—blaming {!your willpower}?',
    },
    {
      a: bT(3.8), b: bT(7.4),
      zh: '停下！心理学实验发现：凡是靠意志力{!“硬扛”}的自律，从第一天起就注定失败。',
      en: 'Stop. Psychology proves that any discipline built on {!brute force} is designed to fail from day one.',
    },
    /* Act I-B: Title Card (Bars 7.5 - 11.8) */
    {
      a: bT(7.6), b: bT(11.7),
      zh: '越自律，越容易崩溃？靠意志力硬扛，正在毁掉你的{行动力}。',
      en: 'Why willpower fails: toxic self-discipline is quietly destroying your {momentum}.',
      big: 1,
    },
    /* Act II: Pain Point & Cognitive Trap (Bars 11.8 - 34) */
    {
      a: bT(11.9), b: bT(17.2) - 0.08,
      zh: '靠意志力硬扛的自律，就像用手机仅剩 {!1% 的电量}去跑大型游戏，注定随时关机。',
      en: 'Willpower-driven discipline is like running a heavy game on {!1% battery}—it’s guaranteed to crash.',
    },
    {
      a: bT(17.2), b: bT(23.0) - 0.08,
      zh: '大众最大的误区，是把{!“痛苦程度”}当成{“努力程度”}——越煎熬越觉得自己自律。',
      en: 'The biggest trap is equating {!suffering} with {effort}—thinking if it hurts, it must be working.',
    },
    {
      a: bT(23.0), b: bT(28.5) - 0.08,
      zh: '每天用最枯燥的方式硬熬，大脑会把“目标”和{!“痛苦”}死死焊接在一起。',
      en: 'Grind through joyless drills daily, and your brain welds the goal directly to {!pain}.',
    },
    {
      a: bT(28.5), b: bT(33.9),
      zh: '就像咬牙把巨石推上陡坡，每步都在{!透支体力}，一松手就立刻滑回原点。',
      en: 'Like pushing a boulder uphill by brute force—every inch {!drains you}, and one slip rolls it back.',
    },
    /* Act III: University of Chicago Study (Bars 34 - 60) */
    {
      a: bT(34.1), b: bT(40.0) - 0.08,
      zh: '真相反直觉！芝加哥大学 {Fishbach 与 Woolley 团队}追踪了真实人群的长期坚持度。',
      en: 'The truth surprises most: {Fishbach & Woolley} at Chicago Booth tracked real long-term goal adherence.',
    },
    {
      a: bT(40.0), b: bT(46.5) - 0.08,
      zh: '一组盯着“长远健康多重要”硬撑，另一组只选自己{当下觉得好玩、舒服}的运动。',
      en: 'One group focused on {long-term health value}; the other picked workouts they {actually enjoyed}.',
    },
    {
      a: bT(46.5), b: bT(53.5) - 0.08,
      zh: '追踪两个月后实验证实：预测长期坚持的不是目标多重要，而是{当下过程有多爽}！',
      en: 'Two months later, {long-term importance failed} to predict persistence—{immediate enjoyment} did.',
    },
    {
      a: bT(53.5), b: bT(59.9),
      zh: '真正能让你走完十公里的，从来不是终点的奖杯，而是{脚下每一步的轻快}。',
      en: 'What carries you ten miles isn’t the trophy at the finish line, but the {lightness of each step}.',
      big: 1,
    },
    /* Act IV: 3 Practical Tools & Metaphors (Bars 60 - 92) */
    {
      a: bT(60.1), b: bT(65.5) - 0.08,
      zh: '别再用重锤硬砸铁锁震伤自己；找到那把{定制钥匙}，就像冲浪一样借势前行！',
      en: 'Stop smashing a padlock with a hammer; turn the {right key} and {surf the wave} forward.',
    },
    {
      a: bT(65.5), b: bT(74.5) - 0.08,
      zh: '第一招·{愉悦感嫁接}：把枯燥任务绑定你爱的播客，沃顿实验让健身频率暴涨 {!+51%}！',
      en: 'Tool 1 · {Temptation Bundling}: Pair a chore with a loved audiobook—Wharton boosted gym visits by {!+51%}.',
    },
    {
      a: bT(74.5), b: bT(83.0) - 0.08,
      zh: '第二招·{微缩颗粒度}：别上来啃砖头书，先用{“10 分钟必成一小步”}滚起成就雪球。',
      en: 'Tool 2 · {Micro-Wins}: Drop giant intimidating goals—start with one {10-minute guaranteed win}.',
    },
    {
      a: bT(83.0), b: bT(91.9),
      zh: '第三招·{替换枯燥入口}：练字先写喜欢的句子，学外语先看爱看的剧，用{好奇心}代替苦差。',
      en: 'Tool 3 · {Gamify the Entry}: Write favorite quotes before dry drills; let {curiosity} pull you in.',
    },
    /* Act V: Emotional Healing & Closure (Bars 92 - 112) */
    {
      a: bT(92.1), b: bT(98.5) - 0.08,
      zh: '别再用{!“三分钟热度”}否定自己了——那只是你的大脑，在拒绝没有回报的苦役。',
      en: 'Stop shaming yourself for {!“three-minute passion”}—that’s just your brain refusing joyless labor.',
      big: 1,
    },
    {
      a: bT(98.5), b: bT(105.0) - 0.08,
      zh: '顶级自律的秘密，从来不是学会忍受痛苦，而是学会在目标里{制造快乐}。',
      en: 'The secret to elite discipline isn’t tolerating pain; it’s {engineering joy} into the process.',
      big: 1,
    },
    {
      a: bT(105.0), b: bT(111.5),
      zh: '顺着愉悦与成就感去行动，坚持不再是消耗，而是{水到渠成的主动意愿}。',
      en: 'Run on joy and small wins, and consistency stops feeling like punishment—becoming {effortless willingness}.',
    },
  ];

  /* ---------- Bilingual Text Dictionary ---------- */
  const I18N = {
    zh: {
      marks: [
        { t: 0,         no: '00', zh: '三天崩溃现场', en: 'THE 3-DAY CRASH' },
        { t: bT(11.8),  no: '01', zh: '苦行自律陷阱', en: '1% BATTERY & PAIN TRAP' },
        { t: bT(34.0),  no: '02', zh: '芝加哥大学实验', en: 'CHICAGO BOOTH STUDY' },
        { t: bT(60.0),  no: '03', zh: '三招愉悦切入', en: 'ENGINEER JOY · 3 TOOLS' },
        { t: bT(92.0),  no: '04', zh: '情绪和解闭环', en: 'EFFORTLESS WILLINGNESS' },
      ],
      hookPlanTitle: '完美自律周计划 · WEEKLY PLAN',
      hookDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      hookTasks: ['06:00 苦跑 5km', '20:00 枯燥啃书', '22:00 死背单词'],
      hookBatTitle: '意志力电池 · WILLPOWER',
      hookCrash: 'SYSTEM CRASH · 0% 崩盘',
      hookNote: '模型示意：纯靠意志力硬扛 → 第 3 天耗尽关机',
      titleBadge: 'VIBE CATPEDIA · 芝加哥大学心理学实证',
      titleMain: '伪自律陷阱',
      titleSize: 154,
      titleTrack: 28,
      titleSub: '为什么越靠意志力硬扛，崩溃得越快？',
      titleCite: 'WOOLLEY & FISHBACH (2016, 2017) · UNIVERSITY OF CHICAGO BOOTH',
      bat1Header: '隐喻 1A：仅剩 1% 电量跑大型游戏 · 注定过热关机',
      bat1App: 'DISCIPLINE.EXE',
      bat1Temp: '核心过热 48°C（模型示意）',
      bat1Shut: '电量耗尽 · 强制关机',
      eqHeader: '认知误区：把“痛苦程度”误当成“努力程度”',
      eqLeft: '痛苦煎熬 PAIN',
      eqRight: '长期行动力 OUTPUT',
      eqTag: '错觉等式：痛苦 ≠ 努力',
      eqItems: ['强迫熬夜', '讨厌的跑道', '零正反馈'],
      weldHeader: '神经习惯回路：强迫硬熬 = 把“目标”和“痛苦”死死焊接',
      weldTarget: '目标 TARGET',
      weldPain: '痛苦警告 PAIN',
      weldAvoid: '自动逃避 AVOIDANCE',
      weldNote: '大脑保护机制：触发逃避反射以远离持续痛感',
      boulderHeader: '隐喻 2A：逆坡推巨石 · 每步都在透支，松手即滑回原点',
      boulderText: '硬扛 BRUTE FORCE',
      boulderSlope: '35° 阻力陡坡',
      boulderStam: '意志力余量',
      boulderFall: '松手 → 滚回原点！',
      chiHeader: '芝加哥大学布斯商学院 · WOOLLEY & FISHBACH (2016–2017)',
      chiSub: '追踪新年决心与健身房真实人群 · 比较两种驱动力',
      chiGrpA: 'A 组：盯着“长远健康多重要”',
      chiGrpASub: '延迟回报驱动（Delayed Reward）',
      chiGrpB: 'B 组：选择“当下享受、好玩”的运动',
      chiGrpBSub: '即时愉悦驱动（Immediate Enjoyment）',
      weeks: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
      trackTop: 'A 组 · 目标重要但痛苦：第 3 周起快速熄火',
      trackBot: 'B 组 · 过程愉悦有正反馈：稳步走完 8 周',
      verdictHeader: '追踪 2 个月结论（PSPB 2017）与大脑即时记账算式',
      verdictLeftTitle: '长期坚持度预测力对比',
      verdictBarA: '长远重要性（延迟回报）',
      verdictBarAVal: '未显著预测',
      verdictBarB: '当下愉悦感（即时回报）',
      verdictBarBVal: '显著强预测',
      ledgerTitle: '大脑每一步的“即时收支账本”（模型示意）',
      ledgerBad: '硬扛模式：-3 痛苦 + 0 回报 = 净亏 -3（大脑拒付）',
      ledgerGood: '愉悦模式：+2 愉悦 + 1 成就 = 净赚 +3（自动续费）',
      solarHeader: '隐喻 1B：走完 10 公里靠的不是终点奖杯，而是光能自循环引擎',
      solarTopLabel: '1% 红格电池 · 在 2 km 熄火',
      solarBotLabel: '光能自循环引擎 · 边跑边吸收正反馈满电冲线',
      solarTrophy: '10 km 终点奖杯',
      keyHeader: '隐喻 3 & 2B：别拿重锤砸锁震伤自己 · 用定制钥匙开启顺浪滑行',
      hammerTag: '重锤砸锁 · 震伤手掌',
      keyTag: '定制钥匙 · 一转即开',
      surfTag: '顺浪滑行 · 借势前行',
      t1Header: '实操一：愉悦感嫁接（TEMPTATION BUNDLING）',
      t1ChoreTitle: '枯燥任务',
      t1ChoreSub: '跑步 / 整理房间',
      t1LoveTitle: '热爱诱惑',
      t1LoveSub: '专属悬疑有声书',
      t1Spark: '绑定成功 → 提前分泌期待感！',
      t1Cite: 'Milkman et al. (2014) · Management Science 沃顿实地实验',
      t1StatA: '+51%',
      t1StatALab1: '完整绑定组',
      t1StatALab2: '健身频率提升',
      t1StatB: '61%',
      t1StatBLab1: '实验结束后',
      t1StatBLab2: '愿自费保留绑定',
      t2Header: '实操二：微缩颗粒度 · 制造即时获得感（MICRO-WINS）',
      t2Wall: '100% 完美巨墙（高阻力）',
      t2StepTitle: '5% 微小入口',
      t2StepSub: '只读 2 页 / 10 分钟',
      t2Win: '✓ 我做到了！即时获得感',
      t2Snow: '成就雪球：1x → 2x → 4x → 8x',
      t3Header: '实操三：替换枯燥入口 · 保留好奇心（GAMIFY THE ENTRY）',
      t3DoorBad: '枯燥入口：横竖撇捺 ×1000',
      t3DoorBadSub: '无趣磨耗 → 锁死放弃',
      t3DoorGood: '趣味入口：先写最爱的诗句',
      t3DoorGoodSub: '好奇心 + 爽感 → 主动推门',
      peelHeader: '隐喻 4：撕下“三分钟热度”封条 · 折叠成飞向星海的纸飞机',
      peelLabel: '三分钟热度 · 自我否定',
      peelNote: '不是你性格有缺陷，是大脑在拒绝没有正反馈的苦役',
      flyHeader: '顶级自律的秘密：不是学会忍受痛苦，而是在目标里制造快乐',
      flyStars: ['期待感', '即时获得感', '好奇心'],
      flyEngine: '光能自循环引擎 · 100% 稳态运行',
      endTag: 'WOOLLEY & FISHBACH (2016/2017) · MILKMAN (2014) · 猫知大赏',
      endTitle: '把坚持交给过程的愉悦与微小的获得感',
      endSub: '停止用痛苦惩罚自己 · 让行动力成为水到渠成的主动意愿',
    },
    en: {
      marks: [
        { t: 0,         no: '00', zh: 'THE 3-DAY CRASH',   en: 'WILLPOWER HOOK' },
        { t: bT(11.8),  no: '01', zh: '1% BATTERY TRAP',   en: 'PAIN ≠ EFFORT' },
        { t: bT(34.0),  no: '02', zh: 'CHICAGO STUDY',     en: 'WOOLLEY & FISHBACH' },
        { t: bT(60.0),  no: '03', zh: 'ENGINEER JOY',      en: '3 PRACTICAL TOOLS' },
        { t: bT(92.0),  no: '04', zh: 'SELF-COMPASSION',   en: 'EFFORTLESS FLOW' },
      ],
      hookPlanTitle: 'PERFECT WEEKLY PLAN',
      hookDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      hookTasks: ['06:00 Forced 5km', '20:00 Dry Textbook', '22:00 Rote Drills'],
      hookBatTitle: 'WILLPOWER BATTERY',
      hookCrash: 'SYSTEM CRASH · 0% DEPLETED',
      hookNote: 'Model: Brute-force discipline crashes by Day 3',
      titleBadge: 'VIBE CATPEDIA · CHICAGO BOOTH RESEARCH',
      titleMain: 'WHY WILLPOWER FAILS',
      titleSize: 108,
      titleTrack: 10,
      titleSub: 'THE SCIENCE EXPOSING TOXIC SELF-DISCIPLINE',
      titleCite: 'WOOLLEY & FISHBACH (2016, 2017) · UNIVERSITY OF CHICAGO BOOTH',
      bat1Header: 'METAPHOR 1A: RUNNING A HEAVY GAME ON 1% BATTERY',
      bat1App: 'DISCIPLINE.EXE',
      bat1Temp: 'OVERHEATING 48°C (MODEL)',
      bat1Shut: '1% · SYSTEM SHUTDOWN',
      eqHeader: 'THE COGNITIVE TRAP: EQUATING SUFFERING WITH EFFORT',
      eqLeft: 'SUFFERING / PAIN',
      eqRight: 'REAL MOMENTUM',
      eqTag: 'MYTH: PAIN ≠ EFFORT',
      eqItems: ['Joyless Grinding', 'Hated Treadmill', 'Zero Reward'],
      weldHeader: 'NEURAL WIRING: FORCED GRINDING WELDS YOUR GOAL TO PAIN',
      weldTarget: 'GOAL TARGET',
      weldPain: 'PAIN ALARM',
      weldAvoid: 'AVOIDANCE REFLEX',
      weldNote: 'Brain defense: triggers avoidance to escape chronic friction',
      boulderHeader: 'METAPHOR 2A: PUSHING A BOULDER UPHILL BY BRUTE FORCE',
      boulderText: 'BRUTE FORCE',
      boulderSlope: '35° FRICTION SLOPE',
      boulderStam: 'WILLPOWER TANK',
      boulderFall: 'ONE SLIP → BACK TO ZERO',
      chiHeader: 'UNIVERSITY OF CHICAGO BOOTH · WOOLLEY & FISHBACH (2016–2017)',
      chiSub: 'Tracking real New Year resolutions & gym-goers over time',
      chiGrpA: 'GROUP A: "Long-Term Health Importance"',
      chiGrpASub: 'Driven by Delayed Rewards',
      chiGrpB: 'GROUP B: "Most Enjoyable Workout"',
      chiGrpBSub: 'Driven by Immediate Enjoyment',
      weeks: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
      trackTop: 'Group A · Important but Painful: Drops off after Week 2',
      trackBot: 'Group B · Immediate Joy: Sustained effortlessly through Week 8',
      verdictHeader: '2-MONTH TRACKING VERDICT (PSPB 2017) & BRAIN REWARD LEDGER',
      verdictLeftTitle: 'WHAT PREDICTS LONG-TERM ADHERENCE?',
      verdictBarA: 'Delayed Importance',
      verdictBarAVal: 'FAILED TO PREDICT',
      verdictBarB: 'Immediate Enjoyment',
      verdictBarBVal: 'STRONG PREDICTOR',
      ledgerTitle: 'BRAIN STEP-BY-STEP REWARD LEDGER (MODEL)',
      ledgerBad: 'Brute Force: -3 Pain + 0 Reward = -3 Net (Brain Refuses)',
      ledgerGood: 'Joy-Driven: +2 Joy + 1 Win = +3 Net (Auto-Renewed)',
      solarHeader: 'METAPHOR 1B: 10 MILES RUNS ON A SOLAR SELF-CHARGING ENGINE',
      solarTopLabel: '1% Red Battery · Stalls at 2 km',
      solarBotLabel: 'Solar Self-Charging Engine · Recharges every step to 10 km',
      solarTrophy: '10 km Trophy',
      keyHeader: 'METAPHORS 3 & 2B: STOP SMASHING LOCKS · TURN THE KEY & SURF',
      hammerTag: 'HAMMERING LOCK · HURTS HAND',
      keyTag: 'TAILORED KEY · CLICKS OPEN',
      surfTag: 'SURFING THE WAVE · FLOW',
      t1Header: 'TOOL 1: TEMPTATION BUNDLING (PAIR CHORE + LOVE)',
      t1ChoreTitle: 'Dull Chore',
      t1ChoreSub: 'Gym / Tidying',
      t1LoveTitle: 'Loved Want',
      t1LoveSub: 'Favorite Audiobook',
      t1Spark: 'Bundled → Instant Anticipation!',
      t1Cite: 'Milkman et al. (2014) · Management Science (Wharton)',
      t1StatA: '+51%',
      t1StatALab1: 'Higher gym visits',
      t1StatALab2: '(full bundle group)',
      t1StatB: '61%',
      t1StatBLab1: 'Chose to keep',
      t1StatBLab2: 'gym-only bundle',
      t2Header: 'TOOL 2: MICRO-WINS · SHRINK THE ENTRY STEP',
      t2Wall: '100% Perfection Wall (High Friction)',
      t2StepTitle: '5% Micro-Entry',
      t2StepSub: 'Read 2 Pages / 10 Min',
      t2Win: '✓ I DID IT! Instant Reward',
      t2Snow: 'Momentum Snowball: 1x → 2x → 4x → 8x',
      t3Header: 'TOOL 3: GAMIFY THE ENTRY · LEAD WITH CURIOSITY',
      t3DoorBad: 'Dry Drills: Endless Grind',
      t3DoorBadSub: 'Boredom → Locked Out',
      t3DoorGood: 'Fun Entry: Write Favorite Quotes',
      t3DoorGoodSub: 'Curiosity Spark → Open Door',
      peelHeader: 'METAPHOR 4: PEEL OFF "3-MINUTE PASSION" → SOARING PAPER AIRPLANE',
      peelLabel: '3-MINUTE PASSION · SELF-BLAME',
      peelNote: 'Not a character flaw—your brain protesting joyless labor',
      flyHeader: 'ELITE DISCIPLINE: DON’T TOLERATE PAIN — ENGINEER JOY',
      flyStars: ['Anticipation', 'Micro-Win', 'Curiosity'],
      flyEngine: 'Solar Self-Charging Engine · 100% Steady',
      endTag: 'WOOLLEY & FISHBACH (2016/2017) · MILKMAN (2014) · VIBE CATPEDIA',
      endTitle: 'Consistency Runs on Immediate Joy & Small Wins',
      endSub: 'Stop punishing yourself · Turn effort into effortless willingness',
    },
  };

  const L = I18N[LANG];
  const fHead = LANG === 'en' ? 'lorab' : 'serifm';
  const fBody = LANG === 'en' ? 'sansr' : 'serifr';
  const fMono = 'mono';

  /* ---------- Reusable Vector Drawing Helpers ---------- */
  function drawStageHeader(fr, text, a = 1, color = PAL.gold) {
    if (a <= 0.01) return;
    fr.text(text, W / 2, 162, {
      font: fHead,
      size: LANG === 'en' ? 30 : 33,
      track: LANG === 'en' ? 1.5 : 2.5,
      color,
      a,
      glow: 8,
      glowColor: color,
      glowA: 0.2,
    });
    fr.line(W / 2 - 440, 192, W / 2 + 440, 192, { w: 1.2, color, a: 0.25 * a });
  }

  function drawBattery(fr, cx, cy, w, h, pct, opts = {}) {
    const a = opts.a == null ? 1 : opts.a;
    if (a <= 0.01) return;
    const isLow = pct <= 0.15;
    const col = opts.color || (isLow ? PAL.rose : pct > 0.6 ? PAL.gold : PAL.ice);
    const pulse = isLow ? 0.65 + 0.35 * Math.sin((opts.t || 0) * 14) : 1;
    const shakeX = opts.shake ? Math.sin((opts.t || 0) * 42) * opts.shake : 0;

    fr.g({ at: [cx + shakeX, cy], a }, () => {
      // Top cap
      fr.rect(-w * 0.2, -h / 2 - 18, w * 0.4, 18, { r: 6, fill: PAL.border, color: col, w: 2, a: 0.8 });
      // Outer shell
      fr.rect(-w / 2, -h / 2, w, h, { r: 22, fill: PAL.card, fa: 0.92, color: col, w: 3, a: 0.9 * pulse, glow: isLow ? 16 : 8, glowColor: col });
      // Inner fill area
      const pad = 16;
      const iw = w - pad * 2;
      const ih = h - pad * 2;
      const fillH = Math.max(10, ih * clamp(pct));
      const fy = h / 2 - pad - fillH;
      if (pct > 0.005) {
        fr.rect(-iw / 2, fy, iw, fillH, {
          r: 10,
          fill: col,
          fa: 0.85 * pulse,
          glow: 14,
          glowColor: col,
        });
      }
      // Heat shimmer waves if overheating
      if (opts.heat) {
        for (let i = 0; i < 3; i++) {
          const wy = -h / 2 - 36 - i * 24 - ((opts.t || 0) * 40 % 22);
          const pts = [];
          for (let j = 0; j <= 10; j++) {
            const wx = lerp(-w * 0.4, w * 0.4, j / 10);
            pts.push([wx, wy + Math.sin(j * 1.4 + (opts.t || 0) * 8 + i) * 5]);
          }
          fr.poly(pts, { color: PAL.rose, w: 2.5, a: 0.55 * (1 - i * 0.25) });
        }
      }
      // Percentage label
      fr.text(`${Math.round(clamp(pct) * 100)}%`, 0, 0, {
        font: 'latinm',
        size: Math.min(72, w * 0.36),
        color: PAL.ink,
        glow: 12,
        glowColor: col,
      });
    });
  }

  function drawPerson(fr, x, y, scale, col, pose = 'stand', t = 0, a = 1) {
    fr.g({ at: [x, y], s: scale, a }, () => {
      // Head
      fr.circle(0, -56, 14, { fill: col, glow: 8, glowColor: col });
      if (pose === 'push') {
        // Leaning forward pushing boulder
        fr.line(-10, -40, 14, -8, { w: 7, color: col });
        fr.line(14, -8, -18, 34, { w: 7, color: col });
        fr.line(14, -8, 22, 34, { w: 7, color: col });
        fr.line(6, -24, 34, -22, { w: 6, color: col });
        fr.line(2, -18, 30, -10, { w: 6, color: col });
      } else if (pose === 'surf') {
        const bob = Math.sin(t * 5) * 2;
        fr.line(0, -40 + bob, 0, -4 + bob, { w: 7, color: col });
        fr.line(0, -4 + bob, -18, 26, { w: 6.5, color: col });
        fr.line(0, -4 + bob, 18, 24, { w: 6.5, color: col });
        fr.line(0, -30 + bob, -26, -34 + bob, { w: 5.5, color: col });
        fr.line(0, -30 + bob, 26, -38 + bob, { w: 5.5, color: col });
      } else {
        fr.line(0, -40, 0, 0, { w: 7, color: col });
        fr.line(0, 0, -14, 36, { w: 6.5, color: col });
        fr.line(0, 0, 14, 36, { w: 6.5, color: col });
        fr.line(0, -28, -20, -6, { w: 5.5, color: col });
        fr.line(0, -28, 20, -6, { w: 5.5, color: col });
      }
    });
  }

  function drawSolarEngine(fr, cx, cy, r, pct, t, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], a }, () => {
      // Sun rays / incoming joy energy beams
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 0.45;
        const r0 = r + 14;
        const r1 = r + 34 + Math.sin(t * 4 + i) * 7;
        fr.line(Math.cos(ang) * r0, Math.sin(ang) * r0, Math.cos(ang) * r1, Math.sin(ang) * r1, {
          w: 3, color: PAL.gold, a: 0.72,
        });
      }
      // Outer rotating ring
      fr.circle(0, 0, r + 6, { color: PAL.ice, w: 2, dash: [14, 10], dashOff: -t * 36, a: 0.75 });
      // Core casing
      fr.circle(0, 0, r, { fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 3.5, glow: 18, glowColor: PAL.gold });
      // Self-charging arc
      const sweep = Math.PI * 2 * clamp(pct);
      fr.arc(0, 0, r - 14, -Math.PI / 2, -Math.PI / 2 + sweep, { color: PAL.emerald, w: 8, glow: 12, glowColor: PAL.emerald });
      fr.glow(0, 0, r * 0.9, PAL.gold, 0.25 + 0.1 * Math.sin(t * 5));
      fr.text(`${Math.round(clamp(pct) * 100)}%`, 0, -4, { font: 'latinm', size: r * 0.56, color: PAL.gold });
      fr.text('SOLAR JOY', 0, r * 0.42, { font: fMono, size: 16, track: 2, color: PAL.emerald });
    });
  }

  /* ---------- Act I-A: The 15s Hook — 3-Day Plan Crash & 1% Battery (Bars 0 - 7.5) ---------- */
  function drawActOneHook(fr, t, a) {
    if (a <= 0.01) return;
    const crashK = ss(t, bT(2.6), bT(4.2));
    const snapK = ss(t, bT(4.4), bT(5.8));

    fr.g({ a }, () => {
      // Left: Pristine Weekly Plan Card
      const px = 210, py = 210, pw = 860, ph = 540;
      fr.rect(px, py, pw, ph, { r: 22, fill: PAL.card, fa: 0.9, color: PAL.border, w: 2 });
      fr.text(L.hookPlanTitle, px + 38, py + 44, { font: fHead, size: 28, color: PAL.gold, align: 'l' });
      fr.line(px + 36, py + 76, px + pw - 36, py + 76, { w: 1, color: PAL.border });

      // 7 day columns
      const colW = (pw - 72) / 7;
      L.hookDays.forEach((day, i) => {
        const dx = px + 36 + i * colW + colW / 2;
        const isDone = i < 3;
        const dayShow = ss(t, 0.2 + i * 0.12, 0.6 + i * 0.12);
        const failDrop = !isDone ? crashK * 65 : 0;
        const failRot = !isDone ? crashK * (i % 2 === 0 ? 0.14 : -0.16) : 0;
        const cardCol = isDone ? PAL.rose : mix(PAL.ice, PAL.dim, crashK);

        fr.g({ at: [dx, py + 230 + failDrop], rot: failRot, a: dayShow * (isDone ? 1 : 1 - crashK * 0.55) }, () => {
          fr.rect(-colW * 0.42, -125, colW * 0.84, 250, {
            r: 14,
            fill: PAL.cardHi,
            fa: 0.92,
            color: cardCol,
            w: isDone ? 2 : 1.4,
          });
          fr.text(day, 0, -96, { font: fMono, size: 22, color: PAL.ink });
          // Three check boxes
          for (let r = 0; r < 3; r++) {
            const ry = -32 + r * 58;
            const checkT = 0.7 + i * 0.52 + r * 0.15;
            const ck = isDone ? ss(t, checkT, checkT + 0.22) : 0;
            fr.rect(-24, ry - 20, 48, 40, { r: 8, fill: PAL.bg, color: isDone ? PAL.rose : PAL.dim, w: 1.5 });
            if (ck > 0.05) {
              fr.poly([[-12, ry], [-3, ry + 10], [14, ry - 10]], { color: PAL.rose, w: 4, k: ck });
            }
          }
        });
      });

      // Task strip at bottom of checklist
      L.hookTasks.forEach((tk, idx) => {
        fr.text(tk, px + 56 + idx * 265, py + 435, {
          font: fBody, size: 22, color: PAL.mute, align: 'l',
        });
      });
      fr.text(L.hookNote, px + pw / 2, py + 495, { font: fBody, size: 21, color: PAL.gold });

      // Right: Willpower Battery collapsing 100% -> 1% -> Snap!
      const bx = 1430, by = 485;
      const pct = lerp(1.0, 0.01, E.out2(seg(t, 0.3, bT(3.5))));
      fr.text(L.hookBatTitle, bx, 195, { font: fHead, size: 28, color: PAL.rose });
      drawBattery(fr, bx, by, 230, 330, pct, {
        t,
        heat: pct < 0.25,
        shake: pct < 0.15 && snapK < 0.5 ? 5 : 0,
        a: 1 - snapK * 0.3,
      });

      if (snapK > 0.05) {
        fr.rect(bx - 215, by + 188, 430, 60, { r: 12, fill: '#2B0D18', fa: 0.94 * snapK, color: PAL.rose, w: 2 });
        fr.text(L.hookCrash, bx, by + 218, { font: fMono, size: 24, color: PAL.rose, a: snapK, glow: 10, glowColor: PAL.rose });
      }
    });
  }

  /* ---------- Act II: Pain Point & Cognitive Traps (Bars 11.8 - 34) ---------- */
  function drawActTwoTrap(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 4 (11.8 - 17.2): Metaphor 1A — Phone running heavy game on 1% Battery */
      if (t >= bT(11.6) && t <= bT(17.4)) {
        const ka = fade(t, bT(11.6), bT(17.4), 0.4, 0.35);
        const lt = t - bT(11.8);
        const shutK = ss(lt, 3.6, 5.2);
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.bat1Header, 1, PAL.rose);

          // Left: Phone frame running heavy game
          const px = 640, py = 490;
          fr.rect(px - 220, py - 245, 440, 490, { r: 34, fill: '#0A1120', fa: 0.95, color: PAL.border, w: 3 });
          fr.rect(px - 196, py - 215, 392, 430, { r: 22, fill: '#060913', color: PAL.rose, w: 1.5, a: 0.5 });

          // Top status bar with 1% battery
          fr.text(L.bat1App, px - 172, py - 180, { font: fMono, size: 18, color: PAL.ice, align: 'l' });
          fr.rect(px + 106, py - 192, 66, 26, { r: 5, fill: PAL.bg, color: PAL.rose, w: 2 });
          fr.rect(px + 110, py - 188, 7, 18, { r: 2, fill: PAL.rose, a: 0.5 + 0.5 * Math.sin(t * 16) });
          fr.text('1%', px + 139, py - 179, { font: fMono, size: 16, color: PAL.ink });

          // Heavy CPU load bars inside phone
          for (let i = 0; i < 6; i++) {
            const bw = 200 + Math.sin(t * 9 + i * 1.3) * 110;
            const by = py - 110 + i * 38;
            fr.rect(px - 160, by, 320, 20, { r: 6, fill: '#151E32' });
            fr.rect(px - 160, by, bw, 20, { r: 6, fill: i > 3 ? PAL.rose : PAL.amber, glow: 8, glowColor: PAL.rose });
          }

          // Shutdown overlay
          if (shutK > 0.05) {
            fr.rect(px - 196, py - 215, 392, 430, { r: 22, fill: '#04060B', fa: 0.88 * shutK });
            fr.arc(px, py - 28, 42, 0, Math.PI * 1.4, { color: PAL.rose, w: 5, a: shutK });
            fr.text(L.bat1Shut, px, py + 72, { font: fHead, size: 23, color: PAL.rose, a: shutK });
          }

          // Right: Enlarged 1% Battery + 48°C gauge
          drawBattery(fr, 1280, 465, 220, 320, 0.01, { t, heat: true, shake: shutK < 0.8 ? 4 : 0 });
          fr.rect(1110, 665, 340, 56, { r: 12, fill: '#260E18', fa: 0.9, color: PAL.rose, w: 1.5 });
          fr.text(L.bat1Temp, 1280, 693, { font: fBody, size: 22, color: PAL.rose });
        });
      }

      /* Beat 5 (17.2 - 23.0): Cognitive Trap — Pain != Effort Balance Scale */
      if (t >= bT(17.0) && t <= bT(23.2)) {
        const ka = fade(t, bT(17.0), bT(23.2), 0.4, 0.35);
        const tilt = E.out3(seg(t, bT(17.4), bT(20.5))) * 0.24;
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.eqHeader, 1, PAL.gold);

          // Big equation badge
          fr.rect(W / 2 - 280, 225, 560, 74, { r: 16, fill: PAL.card, fa: 0.92, color: PAL.rose, w: 2 });
          fr.text(L.eqTag, W / 2, 262, { font: fHead, size: 32, color: PAL.rose, glow: 10, glowColor: PAL.rose });

          // Fulcrum & tilted beam
          const cx = W / 2, cy = 530;
          fr.poly([[cx, cy + 12], [cx - 42, cy + 110], [cx + 42, cy + 110]], { fill: PAL.border, close: true });

          fr.g({ at: [cx, cy], rot: -tilt }, () => {
            fr.line(-440, 0, 440, 0, { w: 8, color: PAL.ink, a: 0.9 });
            // Left Pan: Heavy Suffering Blocks
            fr.line(-380, 0, -380, 70, { w: 3, color: PAL.rose });
            fr.rect(-545, 70, 330, 152, { r: 16, fill: '#2A0F1B', fa: 0.94, color: PAL.rose, w: 2 });
            fr.text(L.eqLeft, -380, 102, { font: fHead, size: 26, color: PAL.rose });
            L.eqItems.forEach((item, idx) => {
              fr.text(`• ${item}`, -380, 140 + idx * 28, { font: fBody, size: 20, color: PAL.sub });
            });

            // Right Pan: Shrinking Real Momentum
            fr.line(380, 0, 380, 70, { w: 3, color: PAL.ice });
            fr.rect(215, 70, 330, 114, { r: 16, fill: PAL.card, fa: 0.94, color: PAL.ice, w: 2 });
            fr.text(L.eqRight, 380, 108, { font: fHead, size: 26, color: PAL.ice });
            fr.text('↓ 0%', 380, 152, { font: 'latinm', size: 32, color: PAL.dim });
          });
        });
      }

      /* Beat 6 (23.0 - 28.5): Neural Conditioning — Pain-Goal Weld */
      if (t >= bT(22.8) && t <= bT(28.7)) {
        const ka = fade(t, bT(22.8), bT(28.7), 0.4, 0.35);
        const weldK = E.out3(seg(t, bT(23.3), bT(25.8)));
        const avoidK = E.out3(seg(t, bT(25.6), bT(27.8)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.weldHeader, 1, PAL.ice);

          // Central circuit card
          fr.rect(240, 230, 1440, 520, { r: 24, fill: PAL.card, fa: 0.88, color: PAL.border, w: 2 });

          const tx = 600, ty = 460;
          const px = 1280, py = 460;

          // Welding cable with red pulse sparks
          const cableMidX = lerp(tx + 120, px - 120, weldK);
          fr.line(tx + 120, ty, cableMidX, py, { w: 10, color: PAL.rose, glow: 16, glowColor: PAL.rose });
          if (weldK > 0.1 && weldK < 0.98) {
            fr.spark(cableMidX, ty, 18, PAL.gold, 1);
          }

          // Target Node
          fr.circle(tx, ty, 108, { fill: PAL.cardHi, fa: 0.95, color: PAL.ice, w: 3.5, glow: 14, glowColor: PAL.ice });
          fr.text(L.weldTarget, tx, ty, { font: fHead, size: 28, color: PAL.ice });

          // Pain Alarm Node
          const pulse = 1 + 0.08 * Math.sin(t * 10);
          fr.circle(px, py, 108 * pulse, { fill: '#2B0D18', fa: 0.95, color: PAL.rose, w: 3.5, glow: 18, glowColor: PAL.rose });
          fr.text(L.weldPain, px, py, { font: fHead, size: 28, color: PAL.rose });

          // Avoidance Reflex Valve pushing away
          if (avoidK > 0.05) {
            const ax = lerp(tx, 340, avoidK);
            drawPerson(fr, ax, 610, 1.05, PAL.mute, 'stand', t, avoidK);
            fr.rect(W / 2 - 220, 615, 440, 58, { r: 14, fill: '#2B0D18', fa: 0.95 * avoidK, color: PAL.rose, w: 2 });
            fr.text(`← ${L.weldAvoid}`, W / 2, 644, { font: fHead, size: 26, color: PAL.rose, a: avoidK });
          }

          fr.text(L.weldNote, W / 2, 715, { font: fBody, size: 23, color: PAL.mute });
        });
      }

      /* Beat 7 (28.5 - 34.0): Metaphor 2A — Pushing a Boulder Uphill */
      if (t >= bT(28.3) && t <= bT(34.2)) {
        const ka = fade(t, bT(28.3), bT(34.2), 0.4, 0.35);
        const lt = t - bT(28.5);
        const climb = seg(lt, 0.2, 3.0);
        const slip = E.in2(seg(lt, 3.4, 4.9));
        const pos = lerp(0.18, 0.68, E.out2(climb)) * (1 - slip) + 0.14 * slip;
        const stam = lerp(0.8, 0.05, climb);

        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.boulderHeader, 1, PAL.rose);

          // 35-deg dark slope
          const sx0 = 260, sy0 = 720, sx1 = 1660, sy1 = 280;
          fr.poly([[sx0, sy0], [sx1, sy1], [sx1, sy0]], { fill: '#101829', fa: 0.94, color: PAL.border, w: 2, close: true });
          fr.text(L.boulderSlope, 1430, 675, { font: fMono, size: 22, color: PAL.dim });

          const ang = Math.atan2(sy1 - sy0, sx1 - sx0);
          const bx = lerp(sx0, sx1, pos);
          const by = lerp(sy0, sy1, pos);

          // Boulder sitting on slope
          const nx = Math.sin(ang), ny = -Math.cos(ang);
          const br = 90;
          const cx = bx + nx * br, cy = by + ny * br;
          const boulderPts = [];
          for (let i = 0; i < 10; i++) {
            const a0 = (i / 10) * Math.PI * 2 + pos * 6;
            const rr = br * (0.9 + hash(i + 17) * 0.22);
            boulderPts.push([cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr]);
          }
          fr.poly(boulderPts, { fill: '#3B4A62', fa: 0.96, color: PAL.mute, w: 2.5, close: true });
          fr.text(L.boulderText, cx, cy, { font: fHead, size: 21, color: PAL.ink });

          // Pushing person behind boulder (clear spacing so arms don't cover text)
          const px = cx - Math.cos(ang) * 130;
          const py = cy - Math.sin(ang) * 130 + 24;
          drawPerson(fr, px, py, 1.32, slip > 0.2 ? PAL.rose : PAL.ice, 'push', t, 1);

          // Stamina Gauge top-left of stage
          K.gauge(fr, 260, 230, 360, 128, L.boulderStam, stam * 100, 100, {
            color: stam < 0.2 ? PAL.rose : PAL.gold,
            dangerAt: 999,
            fmt: v => `${Math.round(v)}%`,
          });

          if (slip > 0.15) {
            fr.rect(260, 385, 360, 56, { r: 12, fill: '#2B0D18', fa: 0.94 * slip, color: PAL.rose, w: 2 });
            fr.text(L.boulderFall, 440, 413, { font: fHead, size: 24, color: PAL.rose, a: slip });
          }
        });
      }
    });
  }

  /* ---------- Act III: University of Chicago Study & Solar Engine (Bars 34 - 60) ---------- */
  function drawActThreeChicago(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 8 (34.0 - 40.0): Chicago Booth Dossier & 2 Groups */
      if (t >= bT(33.8) && t <= bT(40.2)) {
        const ka = fade(t, bT(33.8), bT(40.2), 0.4, 0.35);
        const k1 = E.out3(seg(t, bT(34.2), bT(36.0)));
        const k2 = E.out3(seg(t, bT(35.4), bT(37.4)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.chiHeader, 1, PAL.gold);
          fr.text(L.chiSub, W / 2, 224, { font: fBody, size: 25, color: PAL.sub });

          // Group A Card (Left)
          fr.g({ at: [530, 485], s: lerp(0.92, 1, k1), a: k1 }, () => {
            fr.rect(-360, -185, 720, 370, { r: 22, fill: PAL.card, fa: 0.94, color: PAL.rose, w: 2 });
            fr.text(L.chiGrpA, 0, -120, { font: fHead, size: 27, color: PAL.rose });
            fr.text(L.chiGrpASub, 0, -64, { font: fBody, size: 23, color: PAL.mute });
            fr.line(-310, -22, 310, -22, { w: 1, color: PAL.border });
            // Distant trophy icon far right, gloomy step
            fr.circle(-180, 76, 34, { fill: '#2B0D18', color: PAL.rose, w: 2 });
            fr.text('−', -180, 76, { font: 'latinm', size: 34, color: PAL.rose });
            fr.line(-130, 76, 170, 76, { w: 2, dash: [8, 8], color: PAL.dim });
            fr.text('🏆 1 YR', 240, 76, { font: fMono, size: 24, color: PAL.dim });
          });

          // Group B Card (Right)
          fr.g({ at: [1390, 485], s: lerp(0.92, 1, k2), a: k2 }, () => {
            fr.rect(-360, -185, 720, 370, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 2.5, glow: 14, glowColor: PAL.gold });
            fr.text(L.chiGrpB, 0, -120, { font: fHead, size: 27, color: PAL.gold });
            fr.text(L.chiGrpBSub, 0, -64, { font: fBody, size: 23, color: PAL.sub });
            fr.line(-310, -22, 310, -22, { w: 1, color: PAL.border });
            // Immediate glow at every step
            for (let s = 0; s < 4; s++) {
              const sx = -210 + s * 140;
              fr.circle(sx, 76, 30, { fill: '#2B2210', color: PAL.gold, w: 2.2, glow: 10, glowColor: PAL.gold });
              fr.text('+', sx, 76, { font: 'latinm', size: 32, color: PAL.gold });
            }
          });
        });
      }

      /* Beat 9 (40.0 - 46.5): 8-Week Parallel Persistence Track */
      if (t >= bT(39.8) && t <= bT(46.7)) {
        const ka = fade(t, bT(39.8), bT(46.7), 0.4, 0.35);
        const prog = E.lin(seg(t, bT(40.3), bT(45.6)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, LANG === 'en' ? '8-WEEK ADHERENCE TRACK: DELAYED UTILITY vs. IMMEDIATE JOY' : '8 周坚持度实时追踪：长远重要组 vs. 过程愉悦组', 1, PAL.ice);

          // Top Lane (Delayed Utility — drops off after W2)
          fr.rect(180, 230, 1560, 220, { r: 20, fill: PAL.card, fa: 0.9, color: PAL.rose, w: 1.8 });
          fr.text(L.trackTop, 220, 272, { font: fHead, size: 26, color: PAL.rose, align: 'l' });
          // Bottom Lane (Immediate Joy — all 8 weeks lit)
          fr.rect(180, 490, 1560, 220, { r: 20, fill: PAL.cardHi, fa: 0.92, color: PAL.gold, w: 2 });
          fr.text(L.trackBot, 220, 532, { font: fHead, size: 26, color: PAL.gold, align: 'l' });

          L.weeks.forEach((wk, i) => {
            const wx = 290 + i * 190;
            const stepOn = prog * 8 >= i + 0.3;

            // Top lane nodes: W1-W2 ok, W3+ fail
            const topAlive = i < 2;
            const topCol = !stepOn ? PAL.dim : (topAlive ? PAL.amber : PAL.rose);
            fr.circle(wx, 365, 34, {
              fill: stepOn && !topAlive ? '#2B0D18' : PAL.bg,
              color: topCol,
              w: 2.5,
              a: stepOn ? 1 : 0.35,
            });
            fr.text(stepOn ? (topAlive ? '✓' : '✕') : wk, wx, 365, {
              font: fMono, size: 22, color: topCol, a: stepOn ? 1 : 0.5,
            });
            fr.text(wk, wx, 418, { font: fMono, size: 17, color: PAL.dim });

            // Bottom lane nodes: all W1-W8 golden glow
            const botCol = stepOn ? PAL.gold : PAL.dim;
            fr.circle(wx, 625, 34, {
              fill: stepOn ? '#2A2110' : PAL.bg,
              color: botCol,
              w: 2.8,
              glow: stepOn ? 12 : 0,
              glowColor: PAL.gold,
              a: stepOn ? 1 : 0.35,
            });
            fr.text(stepOn ? '★' : wk, wx, 625, { font: fMono, size: 24, color: botCol, a: stepOn ? 1 : 0.5 });
            fr.text(wk, wx, 678, { font: fMono, size: 17, color: stepOn ? PAL.gold : PAL.dim });
          });
        });
      }

      /* Beat 10 (46.5 - 53.5): PSPB 2017 Verdict + Concrete Brain Reward Ledger */
      if (t >= bT(46.3) && t <= bT(53.7)) {
        const ka = fade(t, bT(46.3), bT(53.7), 0.4, 0.35);
        const kBar = E.out3(seg(t, bT(46.8), bT(49.5)));
        const kLed = E.out3(seg(t, bT(48.8), bT(51.8)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.verdictHeader, 1, PAL.gold);

          // Left Card: Predictor Comparison (no fabricated percentages!)
          fr.rect(160, 230, 740, 510, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.border, w: 2 });
          fr.text(L.verdictLeftTitle, 530, 282, { font: fHead, size: 28, color: PAL.ink });

          // Bar A: Delayed Importance
          fr.text(L.verdictBarA, 210, 365, { font: fBody, size: 24, color: PAL.mute, align: 'l' });
          fr.rect(210, 392, 620, 48, { r: 10, fill: '#121A2B' });
          fr.rect(210, 392, Math.max(24, 110 * kBar), 48, { r: 10, fill: PAL.rose, a: 0.85 });
          fr.text(L.verdictBarAVal, 345, 416, { font: fHead, size: 22, color: PAL.rose, align: 'l', a: kBar });

          // Bar B: Immediate Enjoyment
          fr.text(L.verdictBarB, 210, 510, { font: fBody, size: 24, color: PAL.gold, align: 'l' });
          fr.rect(210, 537, 620, 48, { r: 10, fill: '#121A2B' });
          fr.rect(210, 537, Math.max(24, 560 * kBar), 48, { r: 10, fill: PAL.emerald, glow: 12, glowColor: PAL.emerald });
          fr.text(L.verdictBarBVal, 490, 561, { font: fHead, size: 22, color: '#04120B', a: kBar });

          fr.text('Woolley & Fishbach (2017) · PSPB 43(2), 151–162', 530, 680, { font: fMono, size: 18, color: PAL.dim });

          // Right Card: Concrete Step-by-Step Brain Ledger (Arithmetic)
          fr.g({ a: kLed }, () => {
            fr.rect(940, 230, 820, 510, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 2 });
            fr.text(L.ledgerTitle, 1350, 282, { font: fHead, size: 27, color: PAL.gold });

            // Bad Arithmetic Row
            fr.rect(980, 340, 740, 145, { r: 16, fill: '#230D17', fa: 0.92, color: PAL.rose, w: 1.8 });
            fr.text('−3  +  0  =  −3', 1350, 392, { font: 'latinm', size: 46, color: PAL.rose });
            fr.text(L.ledgerBad, 1350, 448, { font: fBody, size: 21, color: PAL.sub });

            // Good Arithmetic Row
            fr.rect(980, 520, 740, 145, { r: 16, fill: '#0C241C', fa: 0.94, color: PAL.emerald, w: 2, glow: 10, glowColor: PAL.emerald });
            fr.text('+2  +  1  =  +3', 1350, 572, { font: 'latinm', size: 46, color: PAL.emerald });
            fr.text(L.ledgerGood, 1350, 628, { font: fBody, size: 21, color: PAL.ink });
          });
        });
      }

      /* Beat 11 (53.5 - 60.0): Metaphor 1B — 10km Solar Self-Charging Engine */
      if (t >= bT(53.3) && t <= bT(60.2)) {
        const ka = fade(t, bT(53.3), bT(60.2), 0.4, 0.35);
        const runK = E.out2(seg(t, bT(53.7), bT(59.2)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.solarHeader, 1, PAL.gold);

          const x0 = 260, x1 = 1580;
          // Top track: 1% battery stalls at 2km (generous label clearance above cap)
          fr.text(L.solarTopLabel, x0, 240, { font: fHead, size: 26, color: PAL.rose, align: 'l' });
          fr.line(x0, 365, x1, 365, { w: 4, color: PAL.border });
          const redX = lerp(x0, x0 + (x1 - x0) * 0.22, clamp(runK * 2.2));
          drawBattery(fr, redX, 365, 76, 108, lerp(0.15, 0.01, clamp(runK * 2)), { t, shake: 3 });
          fr.text('2 km ✕', redX + 90, 365, { font: fMono, size: 24, color: PAL.rose, align: 'l' });
          // Distant 10km trophy
          fr.text('🏆', x1 + 44, 355, { font: fBody, size: 48 });
          fr.text(L.solarTrophy, x1 + 44, 410, { font: fMono, size: 19, color: PAL.dim });

          // Bottom track: Solar Self-Charging Engine reaches 10km @ 100%
          fr.line(x0, 610, x1, 610, { w: 5, color: PAL.gold, a: 0.45 });
          fr.line(x0, 610, lerp(x0, x1, runK), 610, { w: 6, color: PAL.emerald, glow: 10, glowColor: PAL.emerald });
          fr.text(L.solarBotLabel, x0, 505, { font: fHead, size: 26, color: PAL.gold, align: 'l' });

          // Milestone reward pulses along path
          for (let km = 1; km <= 5; km++) {
            const kx = lerp(x0, x1, km / 5);
            const lit = runK >= km / 5 - 0.04;
            fr.circle(kx, 610, 12, { fill: lit ? PAL.gold : PAL.bg, color: PAL.gold, w: 2, glow: lit ? 10 : 0, glowColor: PAL.gold });
            fr.text(`${km * 2}km`, kx, 650, { font: fMono, size: 18, color: lit ? PAL.gold : PAL.dim });
          }

          const engX = lerp(x0, x1, runK);
          const engPct = lerp(0.65, 1.0, runK);
          drawSolarEngine(fr, engX, 600, 68, engPct, t, 1);
        });
      }
    });
  }

  /* ---------- Act IV: Actionable Methods & Metaphors 2B/3 (Bars 60 - 92) ---------- */
  function drawActFourTools(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 12 (60.0 - 65.5): Metaphor 3 (Hammer vs Key) + Metaphor 2B (Surfing Wave) */
      if (t >= bT(59.8) && t <= bT(65.7)) {
        const ka = fade(t, bT(59.8), bT(65.7), 0.4, 0.35);
        const lt = t - bT(60.0);
        const hitPhase = Math.abs(Math.sin(lt * 3.8));
        const unlockK = E.out3(seg(lt, 1.0, 2.6));
        const surfK = E.out2(seg(lt, 2.2, 5.2));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.keyHeader, 1, PAL.ice);

          // Left Box: Heavy Hammer Smashing Padlock -> Recoil
          fr.rect(180, 240, 660, 500, { r: 22, fill: PAL.card, fa: 0.9, color: PAL.rose, w: 2 });
          fr.text(L.hammerTag, 510, 290, { font: fHead, size: 26, color: PAL.rose });
          // Padlock
          fr.arc(510, 480, 38, Math.PI, 0, { color: PAL.mute, w: 10 });
          fr.rect(455, 480, 110, 90, { r: 12, fill: '#334155', color: PAL.mute, w: 3 });
          // Hammer swinging & recoiling
          fr.g({ at: [620, 410], rot: lerp(-0.8, 0.15, hitPhase) }, () => {
            fr.line(0, 0, -110, 45, { w: 10, color: PAL.amber });
            fr.rect(-145, 22, 56, 44, { r: 6, fill: PAL.mute, color: PAL.ink, w: 2 });
          });
          // Red recoil shockwave
          if (hitPhase > 0.7) {
            fr.circle(510, 480, 75 + (hitPhase - 0.7) * 140, { color: PAL.rose, w: 3, a: 0.8 });
          }

          // Right Box: Tailored Key -> Ocean Wave Surfing
          fr.rect(890, 240, 850, 500, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.ice, w: 2.2, glow: 12, glowColor: PAL.ice });
          fr.text(unlockK < 0.8 ? L.keyTag : L.surfTag, 1315, 290, { font: fHead, size: 26, color: PAL.gold });

          if (surfK < 0.4) {
            // Key turning into open padlock
            const ka2 = 1 - surfK * 2.5;
            fr.g({ a: ka2 }, () => {
              fr.arc(1315, 465 - unlockK * 18, 38, Math.PI, 0, { color: PAL.gold, w: 10 });
              fr.rect(1260, 475, 110, 90, { r: 12, fill: '#1E293B', color: PAL.gold, w: 3 });
              fr.g({ at: [lerp(1160, 1315, unlockK), 520], rot: unlockK * 1.4 }, () => {
                fr.circle(-36, 0, 20, { color: PAL.gold, w: 5 });
                fr.line(-16, 0, 44, 0, { w: 6, color: PAL.gold });
                fr.line(26, 0, 26, 16, { w: 5, color: PAL.gold });
                fr.line(40, 0, 40, 14, { w: 5, color: PAL.gold });
              });
            });
          }

          // Surfing wave emerging smoothly
          if (surfK > 0.05) {
            const wa = clamp(surfK * 2);
            const wavePts = [];
            for (let i = 0; i <= 40; i++) {
              const wx = lerp(930, 1700, i / 40);
              const wy = 590 - Math.sin((i / 40) * Math.PI * 1.6 - t * 3.5) * 62;
              wavePts.push([wx, wy]);
            }
            fr.poly(wavePts, { color: PAL.ice, w: 8, glow: 16, glowColor: PAL.ice, a: wa });
            const sx = lerp(1030, 1580, E.out2(surfK));
            const sy = 590 - Math.sin(((sx - 930) / 770) * Math.PI * 1.6 - t * 3.5) * 62 - 24;
            fr.line(sx - 44, sy + 16, sx + 44, sy + 4, { w: 8, color: PAL.gold, a: wa });
            drawPerson(fr, sx, sy - 20, 1.15, PAL.gold, 'surf', t, wa);
          }
        });
      }

      /* Beat 13 (65.5 - 74.5): Tool 1 — Temptation Bundling (Milkman 2014 +51%) */
      if (t >= bT(65.3) && t <= bT(74.7)) {
        const ka = fade(t, bT(65.3), bT(74.7), 0.4, 0.35);
        const snap = E.outBack(seg(t, bT(66.2), bT(68.8)));
        const statK = E.out3(seg(t, bT(68.5), bT(71.5)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.t1Header, 1, PAL.gold);

          // Left: Two Interlocking Capsules snapping together (wide, 2-line clear labels)
          const cx = 535, cy = 445;
          const capW = 310, capH = 184;
          const off = lerp(80, 12, clamp(snap));
          // Chore Capsule (Left)
          fr.rect(cx - off - capW, cy - capH / 2, capW, capH, { r: 22, fill: PAL.card, fa: 0.94, color: PAL.ice, w: 2.5 });
          fr.text(L.t1ChoreTitle, cx - off - capW / 2, cy - 22, { font: fHead, size: 27, color: PAL.ice });
          fr.text(L.t1ChoreSub, cx - off - capW / 2, cy + 26, { font: fBody, size: 22, color: PAL.sub });

          // Loved Want Capsule (Right)
          fr.rect(cx + off, cy - capH / 2, capW, capH, { r: 22, fill: '#2B2110', fa: 0.94, color: PAL.gold, w: 2.5, glow: 14, glowColor: PAL.gold });
          fr.text(L.t1LoveTitle, cx + off + capW / 2, cy - 22, { font: fHead, size: 27, color: PAL.gold });
          fr.text(L.t1LoveSub, cx + off + capW / 2, cy + 26, { font: fBody, size: 22, color: PAL.ink });

          if (snap > 0.75) {
            fr.spark(cx, cy, 24, PAL.gold, (snap - 0.75) * 4);
            fr.rect(cx - 270, cy + 140, 540, 64, { r: 14, fill: '#0E241C', fa: 0.94, color: PAL.emerald, w: 2 });
            fr.text(L.t1Spark, cx, cy + 172, { font: fHead, size: 25, color: PAL.emerald });
          }

          // Right: Wharton Empirical Result Card (+51% & 61%, generous 800px width)
          fr.rect(960, 240, 800, 500, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 2 });
          fr.text(L.t1Cite, 1360, 290, { font: fBody, size: 22, color: PAL.mute });

          fr.text(L.t1StatA, 1160, 420, { font: 'latinm', size: 88 * clamp(statK + 0.1), color: PAL.emerald, glow: 16, glowColor: PAL.emerald, a: statK });
          fr.text(L.t1StatALab1, 1160, 506, { font: fBody, size: 23, color: PAL.sub, a: statK });
          fr.text(L.t1StatALab2, 1160, 540, { font: fBody, size: 22, color: PAL.mute, a: statK });

          fr.line(1360, 355, 1360, 650, { w: 1, color: PAL.border });

          fr.text(L.t1StatB, 1560, 420, { font: 'latinm', size: 88 * clamp(statK + 0.1), color: PAL.gold, glow: 14, glowColor: PAL.gold, a: statK });
          fr.text(L.t1StatBLab1, 1560, 506, { font: fBody, size: 23, color: PAL.sub, a: statK });
          fr.text(L.t1StatBLab2, 1560, 540, { font: fBody, size: 22, color: PAL.mute, a: statK });

          fr.text('Management Science 60(2), 283–299', 1360, 692, { font: fMono, size: 18, color: PAL.dim });
        });
      }

      /* Beat 14 (74.5 - 83.0): Tool 2 — Micro-Wins (10-Min Entry -> Snowball) */
      if (t >= bT(74.3) && t <= bT(83.2)) {
        const ka = fade(t, bT(74.3), bT(83.2), 0.4, 0.35);
        const sliceK = E.out3(seg(t, bT(75.0), bT(77.4)));
        const rollK = E.out2(seg(t, bT(77.2), bT(81.8)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.t2Header, 1, PAL.emerald);

          // Left: Towering 100% Perfection Wall vs. 5% Laser Slice
          fr.rect(200, 260, 400, 440, { r: 16, fill: '#22101B', fa: 0.92, color: PAL.rose, w: 2 });
          fr.text(L.t2Wall, 400, 320, { font: fHead, size: 23, color: PAL.rose });

          // Tiny 5% sliced block sliding out (wide 360px box, 3 crisp lines)
          const bx = lerp(400, 810, sliceK);
          fr.rect(bx - 180, 530, 360, 152, { r: 16, fill: '#0C241C', fa: 0.96, color: PAL.emerald, w: 2.5, glow: 14, glowColor: PAL.emerald });
          fr.text(L.t2StepTitle, bx, 566, { font: fHead, size: 25, color: PAL.gold });
          fr.text(L.t2StepSub, bx, 606, { font: fBody, size: 22, color: PAL.ink });
          if (sliceK > 0.8) {
            fr.text(L.t2Win, bx, 650, { font: fHead, size: 22, color: PAL.emerald });
          }

          // Right: Momentum Snowball growing 1x -> 8x
          const sx = lerp(1130, 1620, rollK);
          const sr = lerp(34, 132, rollK);
          fr.line(1040, 680, 1760, 680, { w: 4, color: PAL.border });
          fr.circle(sx, 680 - sr, sr, { fill: '#152A3E', fa: 0.94, color: PAL.ice, w: 3.5, glow: 18, glowColor: PAL.ice });
          fr.text(`${(1 + rollK * 7).toFixed(0)}x`, sx, 680 - sr, { font: 'latinm', size: clamp(sr * 0.65, 24, 72), color: PAL.gold });
          fr.text(L.t2Snow, 1390, 290, { font: fHead, size: 28, color: PAL.ice });
        });
      }

      /* Beat 15 (83.0 - 92.0): Tool 3 — Gamify the Entry (Two Doors) */
      if (t >= bT(82.8) && t <= bT(92.2)) {
        const ka = fade(t, bT(82.8), bT(92.2), 0.4, 0.35);
        const openK = E.out3(seg(t, bT(84.2), bT(88.5)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.t3Header, 1, PAL.gold);

          // Left Door: Dry Drills (Locked & Cobwebbed)
          fr.rect(280, 260, 560, 480, { r: 22, fill: '#1A1118', fa: 0.92, color: PAL.rose, w: 2 });
          fr.line(280, 260, 840, 740, { w: 2, color: PAL.rose, a: 0.3 });
          fr.line(840, 260, 280, 740, { w: 2, color: PAL.rose, a: 0.3 });
          fr.text('🔒', 560, 430, { font: fBody, size: 78 });
          fr.text(L.t3DoorBad, 560, 555, { font: fHead, size: 28, color: PAL.rose });
          fr.text(L.t3DoorBadSub, 560, 610, { font: fBody, size: 22, color: PAL.mute });

          // Right Door: Fun Curiosity Entry (Swinging Open into Golden Light)
          fr.rect(1040, 260, 560, 480, { r: 22, fill: '#1C190E', fa: 0.94, color: PAL.gold, w: 2.5, glow: 18, glowColor: PAL.gold });
          const doorW = lerp(460, 90, openK);
          fr.glow(1320, 450, 220 * openK, PAL.gold, 0.35);
          fr.rect(1090, 300, doorW, 340, { r: 14, fill: PAL.cardHi, fa: 0.95, color: PAL.gold, w: 2 });
          if (openK > 0.45) {
            fr.spark(1360, 450, 26, PAL.gold, openK);
          }
          fr.text(L.t3DoorGood, 1320, 565, { font: fHead, size: 28, color: PAL.gold });
          fr.text(L.t3DoorGoodSub, 1320, 620, { font: fBody, size: 22, color: PAL.ink });
        });
      }
    });
  }

  /* ---------- Act V: Emotional Healing & Loop Closure (Bars 92 - 112) ---------- */
  function drawActFiveHealing(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 16 (92.0 - 98.5): Metaphor 4 — Peeling "3-Minute Passion" Label -> Folding Airplane */
      if (t >= bT(91.8) && t <= bT(98.7)) {
        const ka = fade(t, bT(91.8), bT(98.7), 0.4, 0.35);
        const peelK = E.out3(seg(t, bT(92.4), bT(95.2)));
        const foldK = E.out3(seg(t, bT(95.0), bT(98.0)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.peelHeader, 1, PAL.gold);

          // Heavy grey tape peeling off
          if (foldK < 0.85) {
            const tapeAlpha = 1 - foldK;
            const px = lerp(W / 2, W / 2 - 120, peelK);
            const rot = -peelK * 0.18;
            fr.g({ at: [px, 440], rot, a: tapeAlpha }, () => {
              fr.rect(-340, -68, 680, 136, { r: 10, fill: '#334155', fa: 0.96, color: PAL.mute, w: 2.5 });
              fr.text(L.peelLabel, 0, 0, { font: fHead, size: 32, color: PAL.ink });
            });
          }

          // Morphing / folding into Golden Paper Airplane
          if (foldK > 0.05) {
            const ax = lerp(W / 2 - 80, W / 2 + 120, foldK);
            const ay = lerp(440, 390, foldK);
            const sc = lerp(0.7, 1.5, foldK);
            fr.g({ at: [ax, ay], rot: -0.14 * foldK, s: sc, a: foldK }, () => {
              // Upper wing
              fr.poly([[-120, 20], [140, -10], [-75, -55]], { fill: PAL.gold, fa: 0.95, color: PAL.ink, w: 2, close: true, glow: 18, glowColor: PAL.gold });
              // Lower fuselage fold
              fr.poly([[-120, 20], [140, -10], [-65, 58]], { fill: PAL.amber, fa: 0.92, color: PAL.gold, w: 2, close: true });
            });
          }

          fr.text(L.peelNote, W / 2, 665, { font: fBody, size: 26, color: PAL.sub });
        });
      }

      /* Beat 17 (98.5 - 105.0): Paper Airplane Soaring + Solar Engine at 100% */
      if (t >= bT(98.3) && t <= bT(105.2)) {
        const ka = fade(t, bT(98.3), bT(105.2), 0.4, 0.35);
        const flyK = E.out2(seg(t, bT(98.7), bT(104.5)));
        fr.g({ a: ka }, () => {
          drawStageHeader(fr, L.flyHeader, 1, PAL.gold);

          // Gentle ocean waves at bottom
          const wavePts = [];
          for (let i = 0; i <= 60; i++) {
            const wx = lerp(120, 1800, i / 60);
            const wy = 690 + Math.sin(i * 0.35 - t * 2.5) * 22;
            wavePts.push([wx, wy]);
          }
          fr.poly(wavePts, { color: PAL.ice, w: 4, a: 0.55 });

          // Soaring paper airplane + glowing trail
          const px = lerp(280, 1520, flyK);
          const py = lerp(470, 310, flyK) + Math.sin(flyK * Math.PI * 2) * 24;
          fr.comet(px, py, 360, 10, PAL.gold, 0.85, -0.14);
          fr.g({ at: [px, py], rot: -0.14, s: 1.2 }, () => {
            fr.poly([[-90, 16], [105, -8], [-55, -42]], { fill: PAL.gold, color: PAL.ink, w: 2, close: true, glow: 18, glowColor: PAL.gold });
            fr.poly([[-90, 16], [105, -8], [-48, 44]], { fill: PAL.amber, color: PAL.gold, w: 2, close: true });
          });

          // Three star badges along flight path
          L.flyStars.forEach((st, idx) => {
            const sx = 460 + idx * 420;
            const sy = 500 - idx * 35;
            const sa = ss(flyK, 0.1 + idx * 0.2, 0.3 + idx * 0.2);
            fr.spark(sx, sy, 16, PAL.gold, sa);
            fr.text(st, sx, sy + 46, { font: fHead, size: 24, color: PAL.gold, a: sa });
          });

          drawSolarEngine(fr, 1540, 610, 62, 1.0, t, 0.95);
          fr.text(L.flyEngine, 1390, 610, { font: fBody, size: 22, color: PAL.emerald, align: 'r' });
        });
      }

      /* Beat 18 (105.0 - 112.0): Loop Closure (Golden Weekly Plan) + Final Rule Card */
      if (t >= bT(104.8)) {
        const ka = fade(t, bT(104.8), DUR, 0.45, 0.65);
        const cardK = E.out3(seg(t, bT(105.6), bT(108.0)));
        fr.g({ a: ka }, () => {
          // Background loop closure: Act I Weekly Plan now softly lit gold across all 7 days
          fr.g({ a: 0.24 }, () => {
            const px = 310, py = 220, pw = 1300, ph = 490;
            fr.rect(px, py, pw, ph, { r: 22, fill: PAL.card, color: PAL.gold, w: 1.5 });
            const colW = (pw - 80) / 7;
            L.hookDays.forEach((day, i) => {
              const dx = px + 40 + i * colW + colW / 2;
              fr.rect(dx - colW * 0.38, py + 95, colW * 0.76, 300, { r: 12, fill: PAL.cardHi, color: PAL.gold, w: 1.5 });
              fr.text(day, dx, py + 135, { font: fMono, size: 20, color: PAL.gold });
              fr.text('★', dx, py + 245, { font: fMono, size: 36, color: PAL.emerald });
            });
          });

          // Finale Rule Card
          const pulse = mix(PAL.gold, PAL.ice, 0.35 + 0.35 * Math.sin((t * Math.PI) / BEAT));
          K.ruleCard(fr, W / 2, 470, 1460, 270, L.endTitle, L.endSub, {
            tag: L.endTag,
            bg: '#091020',
            border: pulse,
            titleColor: PAL.gold,
            titleSize: LANG === 'en' ? 38 : 42,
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
      exportZh: '越自律越容易崩溃_靠意志力硬扛正在毁掉你的行动力',
      exportEn: 'Why Willpower Fails - The Chicago Study Exposing Toxic Self-Discipline',
    },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);

      /* Mandatory Dual-Corner Catpedia Watermark & Chapter HUD */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Act I-A: Hook — 3-Day Plan Crash & 1% Battery (Bars 0 - 7.5) */
      if (t < bT(7.55)) {
        drawActOneHook(fr, t, fade(t, 0, bT(7.55), 0.35, 0.4));
      }

      /* Act I-B: Night Particle Title Card (Bars 7.5 - 11.8) */
      if (t >= bT(7.35) && t <= bT(11.9)) {
        const lt = t - bT(7.5);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.24 * (1 - Math.abs(lt) / 0.45), PAL.ice);
        K.titleNight(fr, Math.max(0, lt), {
          badge: L.titleBadge,
          zh: L.titleMain,
          size: L.titleSize,
          track: L.titleTrack,
          sub: L.titleSub,
          en: L.titleCite,
          cy: 430,
          lineY: 565,
          a: fade(t, bT(7.5), bT(11.85), 0.3, 0.45),
        });
      }

      /* Act II: Pain Point & Cognitive Trap (Bars 11.8 - 34) */
      if (t >= bT(11.6) && t <= bT(34.2)) {
        drawActTwoTrap(fr, t, fade(t, bT(11.6), bT(34.2), 0.4, 0.4));
      }

      /* Act III: Chicago Study & Solar Engine (Bars 34 - 60) */
      if (t >= bT(33.8) && t <= bT(60.2)) {
        drawActThreeChicago(fr, t, fade(t, bT(33.8), bT(60.2), 0.4, 0.4));
      }

      /* Act IV: 3 Tools & Key/Wave Metaphors (Bars 60 - 92) */
      if (t >= bT(59.8) && t <= bT(92.2)) {
        drawActFourTools(fr, t, fade(t, bT(59.8), bT(92.2), 0.4, 0.4));
      }

      /* Act V: Emotional Healing & Loop Closure (Bars 92 - 112) */
      if (t >= bT(91.8)) {
        drawActFiveHealing(fr, t, fade(t, bT(91.8), DUR, 0.45, 0.7));
      }

      /* Beat-aligned Event SFX */
      fr.sfx(bT(0.3), 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bT(3.8), 'tock', { pitch: 0, gain: 0.6 });
      fr.sfx(bT(4.5), 'thud', { gain: 0.7 });
      fr.sfx(bT(7.5), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(15.4), 'thud', { gain: 0.65 });
      fr.sfx(bT(23.2), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(31.8), 'thud', { gain: 0.7 });
      fr.sfx(bT(34.1), 'bloom', { root: 1, gain: 0.75 });
      fr.sfx(bT(40.1), 'tick', { pitch: 0, gain: 0.55 });
      fr.sfx(bT(46.6), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(53.6), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(60.1), 'tock', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(62.4), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(67.2), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(75.0), 'tick', { pitch: 2, gain: 0.65 });
      fr.sfx(bT(83.2), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(92.2), 'soft', { gain: 0.7 });
      fr.sfx(bT(95.2), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(98.6), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(105.2), 'bloom', { root: 2, gain: 0.85 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
