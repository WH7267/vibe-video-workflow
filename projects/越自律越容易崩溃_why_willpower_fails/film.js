/* 《越自律，越容易崩溃？芝加哥大学实验揭秘：靠意志力硬扛，正在毁掉你的行动力》
 * Why Willpower Fails: The University of Chicago Study Exposing Toxic Self-Discipline
 *
 * Style: night (夜曲 · 深空暗场 #060A14 · 琥珀暖金 #F8D893 · 冰青 #64E3F6 · 过热红 #E84B75 · 行动绿 #34D399)
 * Mode: narrated bilingual (?lang=zh | ?lang=en), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Duration: synced to audio/timeline_<lang>.json and snapped UP to 4-bar phrases @ 112.9 BPM via VK.snapBars
 * Verified primary sources:
 * - Woolley, K., & Fishbach, A. (2016), JCR 42(6), 952–966: "For the Fun of It"
 * - Woolley, K., & Fishbach, A. (2017), PSPB 43(2), 151–162: "Immediate Rewards Predict Adherence to Long-Term Goals"
 * - Milkman, K. L., Minson, J. A., & Volpp, K. G. M. (2014), Management Science 60(2), 283–299: Temptation Bundling (+51% gym visits)
 * - Baumeister et al. (1998), JPSP 74(5) & Inzlicht & Schmeichel (2012), Perspect. Psychol. Sci. 7(5)
 * Pure deterministic seek(t) — uses VK.hash only, zero cross-frame mutable state, pure vector icons (no emojis).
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

  /* ---------- Fallback Subtitles (timings overridden automatically by audio/timeline_<lang>.json) ---------- */
  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.40, b: 3.60, zh: '写满计划表，却总是{!撑不过三天}？', en: 'Made a flawless plan, then {!crashed by day four}?' },
    { id: 'B02', a: 3.88, b: 8.20, zh: '咬牙撑三天就摆烂，还内疚骂自己{!“三分钟热度”}？', en: 'Grind through three grueling days, crash, and blame {!yourself}?' },
    { id: 'B03', a: 8.48, b: 14.20, zh: '停下！心理学发现：凡是靠{!硬扛}的自律，第一天就注定失败。', en: 'Stop. Psychology proves any habit built on {!brute force} fails from day one.' },
    { id: 'B04', a: 14.48, b: 21.50, zh: '越自律，越容易崩溃？靠{!意志力}硬扛，正在毁掉你的{行动力}。', en: 'Why willpower fails: the Chicago study exposing {!toxic self-discipline}.', big: 1 },
    { id: 'B05', a: 21.78, b: 29.00, zh: '靠意志力硬扛，就像用手机仅剩 {!1% 电量}跑大型游戏，注定随时关机。', en: 'Willpower discipline is like running a heavy game on {!1% battery}—guaranteed to crash.' },
    { id: 'B06', a: 29.28, b: 35.60, zh: '意志力本就是有限消耗品，大众却常把{!“痛苦程度”}当成{“努力程度”}。', en: 'Willpower is finite, yet most people mistake {!suffering} for real {effort}.' },
    { id: 'B07', a: 35.88, b: 42.40, zh: '越煎熬越觉得自律——用最枯燥的方式硬熬，只会{!透支内在动力}。', en: 'Equating pain with progress, we force the dullest grind and {!drain motivation}.' },
    { id: 'B08', a: 42.68, b: 48.90, zh: '大脑会把“目标”和{!“痛苦”}死死焊接，最终触发逃避与崩溃。', en: 'Your brain welds the goal directly to {!pain}, triggering burnout and avoidance.' },
    { id: 'B09', a: 49.18, b: 55.50, zh: '就像咬牙把巨石推上陡坡，每步都在{!对抗惰性}，一松手就滑回原点。', en: 'Like pushing a boulder uphill—fighting inertia drains you, and one slip rolls it back.' },
    { id: 'B10', a: 55.78, b: 62.80, zh: '长期坚持靠什么？芝加哥大学 {Fishbach 与 Woolley 团队}做了追踪实验。', en: 'What sustains long-term habits? {Fishbach & Woolley} at Chicago Booth tested this.' },
    { id: 'B11', a: 63.08, b: 69.80, zh: '他们对比了两类人：一组盯着{!“长远重要”}硬撑，另一组只选{当下最享受}。', en: 'They compared chasing {!long-term importance} against choosing {immediate enjoyment}.' },
    { id: 'B12', a: 70.08, b: 77.00, zh: '追踪两个月后，真正完成计划的人群里，靠{“过程开心”}坚持的远超硬撑派。', en: 'Two months later, long-term achievers overwhelmingly {enjoyed the process}.' },
    { id: 'B13', a: 77.28, b: 84.50, zh: '大脑需要{即时正反馈}来维持回路：没有快乐和获得感，系统就会自动停摆。', en: 'Your brain runs on {immediate reward}—without instant payoff, the circuit shuts down.' },
    { id: 'B14', a: 84.78, b: 92.50, zh: '硬扛像 {!1% 电量}跑两公里熄火；愉悦感像{光能自循环引擎}，越跑越满电。', en: 'Brute force stalls at mile two; enjoyment acts like a {solar self-charging engine}.' },
    { id: 'B15', a: 92.78, b: 98.80, zh: '真正让你走完十公里的，从来不是终点奖杯，而是{脚下每一步的轻快}。', en: 'What carries you ten miles isn’t the trophy, but the {lightness of each step}.', big: 1 },
    { id: 'B16', a: 99.08, b: 107.20, zh: '别用重锤砸锁震伤自己！切出一小块{定制钥匙}，像冲浪一样顺势前行。', en: 'Stop smashing the lock—turn a {tailored key} and {surf the wave} of willingness.' },
    { id: 'B17', a: 107.48, b: 115.20, zh: '第一招·{愉悦感嫁接}：只在运动时听爱播客，沃顿实验健身频率 {!+51%}！', en: 'Tool 1 · {Temptation Bundling}: Pair workouts with favorite podcasts—Wharton boosted visits {!+51%}.' },
    { id: 'B18', a: 115.48, b: 122.40, zh: '第二招·{微缩颗粒度}：放弃高难度硬上，先用顺手一步拿稳{“我做到了”}。', en: 'Tool 2 · {Micro-Wins}: Skip high-friction starts—take one easy win for {instant pride}.' },
    { id: 'B19', a: 122.68, b: 130.20, zh: '第三招·{替换枯燥入口}：练字先写喜欢的句子，从自带爽感处切入，留住好奇心。', en: 'Tool 3 · {Gamify the Entry}: Write your favorite quotes first instead of grinding dry drills.' },
    { id: 'B20', a: 130.48, b: 137.20, zh: '有了期待感、获得感和好奇心，行动就不再是苦差，而是{主动想做的意愿}。', en: 'With anticipation, micro-wins, and curiosity, discipline turns into {active willingness}.' },
    { id: 'B21', a: 137.48, b: 144.20, zh: '撕掉{!“三分钟热度”}的标签吧！那只是你的大脑在反抗反人性的系统。', en: 'Peel off {!“three-minute passion”}—your brain was protesting a joyless system.' },
    { id: 'B22', a: 144.48, b: 150.80, zh: '别再用自我否定惩罚自己，那只是大脑在拒绝一场{!没有回报的苦役}。', en: 'Stop shaming yourself—that is just your brain refusing {!unpaid, joyless labor}.', big: 1 },
    { id: 'B23', a: 151.08, b: 157.20, zh: '顶级自律的秘密，从来不是学会忍受痛苦，而是学会在目标里{制造快乐}。', en: 'The secret to elite discipline isn’t tolerating pain—it’s {engineering joy} into the process.', big: 1 },
    { id: 'B24', a: 157.48, b: 164.00, zh: '顺着愉悦与成就感行动，坚持不再是痛苦消耗，而是{水到渠成的主动意愿}。', en: 'Driven by joy and reward, consistency becomes {effortless willingness}.' },
  ];

  /* Load exact Edge-TTS spoken timeline for active language (?lang=zh or ?lang=en) */
  const TL = VK.loadTimeline(LANG);
  const SUBS = VK.subsFromTimeline(TL, FALLBACK_SUBS);
  const BEAT_MAP = Object.fromEntries(SUBS.map((s, idx) => [s.id || `B${String(idx + 1).padStart(2, '0')}`, s]));
  const bt = id => BEAT_MAP[id] || SUBS[0];
  const span = (idA, idB, padA = 0.25, padB = 0.25) => {
    const sA = bt(idA), sB = bt(idB || idA);
    return { a: Math.max(0, sA.a - padA), b: sB.b + padB, sa: sA.a, sb: sB.b };
  };

  /* Snap total film duration UP to nearest 4-bar phrase @ 112.9 BPM */
  const LAST_BEAT_END = Math.max(0, ...SUBS.map(s => s.b), (TL && TL.total_dur) || 0);
  const CONTENT_END = LAST_BEAT_END + 2.4;
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur;

  /* ---------- Bilingual Dictionary (Large Typography >= 20px) ---------- */
  const I18N = {
    zh: {
      marks: [
        { t: 0,              no: '00', zh: '三天崩溃现场', en: 'THE 3-DAY CRASH' },
        { t: bt('B05').a,    no: '01', zh: '苦行自律陷阱', en: '1% BATTERY & PAIN TRAP' },
        { t: bt('B10').a,    no: '02', zh: '芝加哥大学实验', en: 'CHICAGO BOOTH STUDY' },
        { t: bt('B16').a,    no: '03', zh: '三招愉悦切入', en: 'ENGINEER JOY · 3 TOOLS' },
        { t: bt('B21').a,    no: '04', zh: '情绪和解闭环', en: 'EFFORTLESS WILLINGNESS' },
      ],
      hookPlanTitle: '完美自律周计划 · WEEKLY PLAN',
      hookDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      hookCrashDay: 'DAY 4 CRASH · 第 4 天崩盘',
      hookBatTitle: '靠意志力硬扛的电量',
      hookLabelTag: '三分钟热度？',
      hookStop: 'STOP · 靠硬扛从第一天就注定失败',
      titleBadge: 'VIBE CATPEDIA · 芝加哥大学心理学实证',
      titleMain: '伪自律陷阱',
      titleSize: 154,
      titleTrack: 28,
      titleSub: '越自律越容易崩溃？靠意志力硬扛正在毁掉你的行动力',
      titleCite: 'WOOLLEY & FISHBACH (2016, 2017) · UNIVERSITY OF CHICAGO BOOTH',
      bat1Header: '隐喻 1A：仅剩 1% 电量跑大型游戏 · 注定过热关机',
      bat1App: 'DISCIPLINE.EXE',
      bat1Temp: '核心过热 48°C（模型示意）',
      bat1Shut: '电量耗尽 · 强制关机',
      eqHeader: '认知误区：把“痛苦程度”误当成“努力程度”',
      eqLeft: '痛苦煎熬 PAIN',
      eqRight: '长期行动力 OUTPUT',
      eqTag: '错觉等式：痛苦 ≠ 努力',
      eqItems: ['强迫熬夜', '讨厌的跑道', '死背硬啃'],
      drainHeader: '苦行僧式自律：高摩擦消耗正在透支你的内在动力',
      drainTank: '内在动力余量（MODEL）',
      drainSub: 'Baumeister (1998) · Inzlicht & Schmeichel (2012)：高痛苦促使大脑转入回避休息',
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
      chiDossierHeader: '芝加哥大学布斯商学院 · WOOLLEY & FISHBACH (2016–2017)',
      chiDossierBadge: 'UNIVERSITY OF CHICAGO BOOTH · REAL-WORLD TRACKING',
      chiDossierTitle: '到底是什么让人真正坚持下去？',
      chiDossierP1: 'Study (JCR 2016)：健身房现场实验 · 选“最有用” vs. 选“最享受”',
      chiDossierP2: 'Study (PSPB 2017)：追踪新年决心者约 2 个月 · 检验真实预测因子',
      chiSub: '追踪新年决心与健身房真实人群 · 比较两种驱动力',
      chiGrpA: 'A 组：盯着“长远健康多重要”',
      chiGrpASub: '延迟回报驱动（Delayed Reward）',
      chiGrpB: 'B 组：选择“当下享受、好玩”的做法',
      chiGrpBSub: '即时愉悦驱动（Immediate Enjoyment）',
      weeks: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
      trackHeader: '8 周坚持度实时追踪：长远重要组 vs. 过程愉悦组',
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
      solarHeader: '隐喻 1B：1% 红格电池 vs. 光能自循环引擎',
      solarTopLabel: '1% 红格电池 · 跑 2 km 就熄火',
      solarBotLabel: '光能自循环引擎 · 边跑边吸收正反馈满电冲线',
      solarTrophy: '10 km 终点奖杯',
      mileHeader: '走完十公里的，从来不是终点奖杯，而是脚下每一步的轻快',
      mileTag: 'THE LIGHTNESS OF EACH STEP · 10 MILES',
      keyHeader: '隐喻 3 & 2B：别拿重锤砸锁震伤自己 · 用定制钥匙开启顺浪滑行',
      hammerTag: '重锤砸锁 · 震伤手掌',
      keyTag: '定制钥匙 · 一转即开',
      surfTag: '顺浪滑行 · 借势前行',
      t1Header: '实操一：愉悦感嫁接（TEMPTATION BUNDLING）',
      t1ChoreTitle: '枯燥任务',
      t1ChoreSub: '跑步 / 整理房间',
      t1LoveTitle: '热爱诱惑',
      t1LoveSub: '专属播客 / 歌单',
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
      t2Snow: '成就雪球：1x → 2x → 4x → 8x（模型示意）',
      t3Header: '实操三：替换枯燥入口 · 保留好奇心（GAMIFY THE ENTRY）',
      t3DoorBad: '枯燥入口：横竖撇捺 ×1000',
      t3DoorBadSub: '无趣磨耗 → 锁死放弃',
      t3DoorGood: '趣味入口：先写最爱的句子',
      t3DoorGoodSub: '好奇心 + 爽感 → 主动推门',
      convHeader: '三股正反馈合流：把被动硬扛转化为“主动意愿”',
      convPillars: ['期待感 · Anticipation', '获得感 · Micro-Wins', '好奇心 · Curiosity'],
      convCore: '主动意愿 · ACTIVE WILLINGNESS',
      peelHeader: '隐喻 4：撕掉“三分钟热度”封条 · 告别反人性苦役',
      peelLabel: '三分钟热度 · SELF-BLAME',
      peelNote: '不是性格缺陷，是大脑在反抗没有正反馈的反人性系统',
      foldHeader: '放下自我否定：让沉重标签折叠成轻盈纸飞机',
      foldNote: '你的大脑只是在拒绝一场没有回报的苦役',
      flyHeader: '顶级自律的秘密：不是学会忍受痛苦，而是在目标里制造快乐',
      flyStars: ['期待感', '即时获得感', '好奇心'],
      flyEngine: '光能自循环引擎 · 100% 稳态运行',
      endTag: 'WOOLLEY & FISHBACH (2016/2017) · MILKMAN (2014) · 猫知大赏',
      endTitle: '把坚持交给过程的愉悦与微小的获得感',
      endSub: '停止用痛苦惩罚自己 · 让行动力成为水到渠成的主动意愿',
    },
    en: {
      marks: [
        { t: 0,              no: '00', zh: 'THE 3-DAY CRASH',   en: 'WILLPOWER HOOK' },
        { t: bt('B05').a,    no: '01', zh: '1% BATTERY TRAP',   en: 'PAIN ≠ EFFORT' },
        { t: bt('B10').a,    no: '02', zh: 'CHICAGO STUDY',     en: 'WOOLLEY & FISHBACH' },
        { t: bt('B16').a,    no: '03', zh: 'ENGINEER JOY',      en: '3 PRACTICAL TOOLS' },
        { t: bt('B21').a,    no: '04', zh: 'SELF-COMPASSION',   en: 'EFFORTLESS FLOW' },
      ],
      hookPlanTitle: 'PERFECT WEEKLY PLAN',
      hookDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      hookCrashDay: 'DAY 4 CRASH · PLAN COLLAPSES',
      hookBatTitle: 'BRUTE-FORCE BATTERY',
      hookLabelTag: '3-MINUTE PASSION?',
      hookStop: 'STOP · BUILT ON BRUTE FORCE = GUARANTEED TO FAIL',
      titleBadge: 'VIBE CATPEDIA · CHICAGO BOOTH RESEARCH',
      titleMain: 'WHY WILLPOWER FAILS',
      titleSize: 108,
      titleTrack: 10,
      titleSub: 'THE CHICAGO STUDY EXPOSING TOXIC SELF-DISCIPLINE',
      titleCite: 'WOOLLEY & FISHBACH (2016, 2017) · UNIVERSITY OF CHICAGO BOOTH',
      bat1Header: 'METAPHOR 1A: RUNNING A HEAVY GAME ON 1% BATTERY',
      bat1App: 'DISCIPLINE.EXE',
      bat1Temp: 'OVERHEATING 48°C (MODEL)',
      bat1Shut: '1% · SYSTEM SHUTDOWN',
      eqHeader: 'THE COGNITIVE TRAP: EQUATING SUFFERING WITH EFFORT',
      eqLeft: 'SUFFERING / PAIN',
      eqRight: 'REAL MOMENTUM',
      eqTag: 'MYTH: PAIN ≠ EFFORT',
      eqItems: ['Forced Late Nights', 'Hated Treadmill', 'Dry Rote Grinding'],
      drainHeader: 'TOXIC DISCIPLINE: HIGH FRICTION DRAINS INTRINSIC MOTIVATION',
      drainTank: 'MOTIVATION RESERVE (MODEL)',
      drainSub: 'Baumeister (1998) · Inzlicht & Schmeichel (2012): pain shifts attention to avoidance',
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
      chiDossierHeader: 'UNIVERSITY OF CHICAGO BOOTH · WOOLLEY & FISHBACH (2016–2017)',
      chiDossierBadge: 'UNIVERSITY OF CHICAGO BOOTH · FIELD & LAB STUDIES',
      chiDossierTitle: 'WHAT ACTUALLY SUSTAINS LONG-TERM CONSISTENCY?',
      chiDossierP1: 'JCR (2016): Gym study comparing "Most Useful" vs. "Most Enjoyable"',
      chiDossierP2: 'PSPB (2017): 2-month New Year resolution tracking across real cohorts',
      chiSub: 'Comparing delayed importance vs. immediate process enjoyment',
      chiGrpA: 'GROUP A: "Long-Term Importance"',
      chiGrpASub: 'Driven by Delayed Rewards',
      chiGrpB: 'GROUP B: "Immediate Enjoyment"',
      chiGrpBSub: 'Driven by Process Pleasure',
      weeks: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
      trackHeader: '8-WEEK ADHERENCE TRACK: DELAYED UTILITY vs. IMMEDIATE JOY',
      trackTop: 'Group A · Important but Painful: Drops off after Week 2',
      trackBot: 'Group B · Immediate Joy: Sustained steadily through Week 8',
      verdictHeader: '2-MONTH TRACKING VERDICT (PSPB 2017) & BRAIN REWARD LEDGER',
      verdictLeftTitle: 'WHAT PREDICTS LONG-TERM ADHERENCE?',
      verdictBarA: 'Delayed Importance',
      verdictBarAVal: 'FAILED TO PREDICT',
      verdictBarB: 'Immediate Enjoyment',
      verdictBarBVal: 'STRONG PREDICTOR',
      ledgerTitle: 'BRAIN STEP-BY-STEP REWARD LEDGER (MODEL)',
      ledgerBad: 'Brute Force: -3 Pain + 0 Reward = -3 Net (Brain Refuses)',
      ledgerGood: 'Joy-Driven: +2 Joy + 1 Win = +3 Net (Auto-Renewed)',
      solarHeader: 'METAPHOR 1B: 1% RED BATTERY vs. SOLAR SELF-CHARGING ENGINE',
      solarTopLabel: '1% Red Battery · Stalls at 2 km',
      solarBotLabel: 'Solar Self-Charging Engine · Recharges every step to 10 km',
      solarTrophy: '10 km Trophy',
      mileHeader: 'WHAT CARRIES YOU 10 MILES IS THE LIGHTNESS OF EACH STEP',
      mileTag: 'THE LIGHTNESS OF EACH STEP · 10 MILES',
      keyHeader: 'METAPHORS 3 & 2B: STOP SMASHING LOCKS · TURN THE KEY & SURF',
      hammerTag: 'HAMMERING LOCK · HURTS HAND',
      keyTag: 'TAILORED KEY · CLICKS OPEN',
      surfTag: 'SURFING THE WAVE · FLOW',
      t1Header: 'TOOL 1: TEMPTATION BUNDLING (PAIR CHORE + LOVE)',
      t1ChoreTitle: 'Dull Chore',
      t1ChoreSub: 'Gym / Tidying',
      t1LoveTitle: 'Loved Want',
      t1LoveSub: 'Favorite Podcast',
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
      t2Snow: 'Momentum Snowball: 1x → 2x → 4x → 8x (Model)',
      t3Header: 'TOOL 3: GAMIFY THE ENTRY · LEAD WITH CURIOSITY',
      t3DoorBad: 'Dry Drills: Endless Grind',
      t3DoorBadSub: 'Boredom → Locked Out',
      t3DoorGood: 'Fun Entry: Favorite Quotes First',
      t3DoorGoodSub: 'Curiosity Spark → Open Door',
      convHeader: 'THREE REWARD SIGNALS CONVERGE INTO ACTIVE WILLINGNESS',
      convPillars: ['Anticipation', 'Micro-Wins', 'Curiosity'],
      convCore: 'ACTIVE WILLINGNESS',
      peelHeader: 'METAPHOR 4: PEEL OFF THE "3-MINUTE PASSION" LABEL',
      peelLabel: '3-MINUTE PASSION · SELF-BLAME',
      peelNote: 'Not a character flaw—your brain protesting a joyless system',
      foldHeader: 'SELF-COMPASSION: FOLD SELF-BLAME INTO A SOARING PLANE',
      foldNote: 'Your brain was simply refusing unpaid, joyless labor',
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

  /* ---------- Pure Vector Icon Primitives (Zero Emojis -> Zero Linux Tofu) ---------- */
  function drawCheck(fr, cx, cy, r, color, k = 1, w = 4.5) {
    if (k <= 0.02) return;
    fr.poly([[cx - r * 0.65, cy + r * 0.05], [cx - r * 0.15, cy + r * 0.55], [cx + r * 0.72, cy - r * 0.55]], {
      color, w, k, glow: 8, glowColor: color,
    });
  }

  function drawCross(fr, cx, cy, r, color, k = 1, w = 4) {
    if (k <= 0.02) return;
    fr.line(cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55, { color, w, a: k });
    fr.line(cx + r * 0.55, cy - r * 0.55, cx - r * 0.55, cy + r * 0.55, { color, w, a: k });
  }

  function drawStar(fr, cx, cy, r, color, a = 1, glow = 10) {
    if (a <= 0.01) return;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? r : r * 0.44;
      pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
    }
    fr.poly(pts, { fill: color, fa: 0.92 * a, color, w: 1.5, close: true, glow, glowColor: color, a });
  }

  function drawTrophy(fr, cx, cy, s = 1, color = PAL.gold, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], s, a }, () => {
      fr.poly([[-22, -24], [22, -24], [16, 4], [0, 14], [-16, 4]], {
        fill: '#2D220E', fa: 0.94, color, w: 3, close: true, glow: 14, glowColor: color,
      });
      fr.arc(-22, -12, 10, Math.PI * 0.5, Math.PI * 1.5, { color, w: 3 });
      fr.arc(22, -12, 10, -Math.PI * 0.5, Math.PI * 0.5, { color, w: 3 });
      fr.line(0, 14, 0, 26, { w: 4, color });
      fr.rect(-18, 26, 36, 8, { r: 3, fill: color });
    });
  }

  function drawPadlock(fr, cx, cy, s = 1, color = PAL.rose, openK = 0, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], s, a }, () => {
      fr.arc(0, -22 - openK * 16, 22, Math.PI, 0, { color, w: 7 });
      fr.rect(-34, -18, 68, 56, { r: 10, fill: '#1E293B', fa: 0.96, color, w: 3, glow: 10, glowColor: color });
      fr.circle(0, 6, 7, { fill: color });
      fr.line(0, 10, 0, 22, { w: 4, color });
    });
  }

  function drawHeadphones(fr, cx, cy, s = 1, color = PAL.gold, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], s, a }, () => {
      fr.arc(0, 2, 22, Math.PI, 0, { color, w: 4 });
      fr.rect(-26, 0, 10, 18, { r: 4, fill: color });
      fr.rect(16, 0, 10, 18, { r: 4, fill: color });
    });
  }

  /* ---------- Stage Typography & Component Helpers ---------- */
  function drawStageHeader(fr, text, a = 1, color = PAL.gold) {
    if (a <= 0.01) return;
    const sz = LANG === 'en' ? 31 : 34;
    const tr = LANG === 'en' ? 1.4 : 2.2;
    const tw = fr.measure(text, { font: fHead, size: sz, track: tr });
    const useSz = tw > 1620 ? sz * (1620 / tw) : sz;
    fr.text(text, W / 2, 160, {
      font: fHead, size: useSz, track: tr, color, a, glow: 8, glowColor: color, glowA: 0.2,
    });
    fr.line(W / 2 - 460, 194, W / 2 + 460, 194, { w: 1.4, color, a: 0.26 * a });
  }

  function drawBattery(fr, cx, cy, w, h, pct, opts = {}) {
    const a = opts.a == null ? 1 : opts.a;
    if (a <= 0.01) return;
    const isLow = pct <= 0.15;
    const col = opts.color || (isLow ? PAL.rose : pct > 0.6 ? PAL.gold : PAL.ice);
    const pulse = isLow ? 0.65 + 0.35 * Math.sin((opts.t || 0) * 14) : 1;
    const shakeX = opts.shake ? Math.sin((opts.t || 0) * 42) * opts.shake : 0;

    fr.g({ at: [cx + shakeX, cy], a }, () => {
      fr.rect(-w * 0.2, -h / 2 - 18, w * 0.4, 18, { r: 6, fill: PAL.border, color: col, w: 2, a: 0.85 });
      fr.rect(-w / 2, -h / 2, w, h, { r: 22, fill: PAL.card, fa: 0.94, color: col, w: 3, a: 0.92 * pulse, glow: isLow ? 16 : 8, glowColor: col });
      const pad = 16;
      const iw = w - pad * 2;
      const ih = h - pad * 2;
      const fillH = Math.max(10, ih * clamp(pct));
      const fy = h / 2 - pad - fillH;
      if (pct > 0.005) {
        fr.rect(-iw / 2, fy, iw, fillH, { r: 10, fill: col, fa: 0.86 * pulse, glow: 14, glowColor: col });
      }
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
      fr.text(`${Math.round(clamp(pct) * 100)}%`, 0, 0, {
        font: 'latinm', size: Math.min(78, w * 0.38), color: PAL.ink, glow: 12, glowColor: col,
      });
    });
  }

  function drawPerson(fr, x, y, scale, col, pose = 'stand', t = 0, a = 1) {
    fr.g({ at: [x, y], s: scale, a }, () => {
      fr.circle(0, -56, 14, { fill: col, glow: 8, glowColor: col });
      if (pose === 'push') {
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
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 0.45;
        const r0 = r + 14;
        const r1 = r + 34 + Math.sin(t * 4 + i) * 7;
        fr.line(Math.cos(ang) * r0, Math.sin(ang) * r0, Math.cos(ang) * r1, Math.sin(ang) * r1, { w: 3, color: PAL.gold, a: 0.72 });
      }
      fr.circle(0, 0, r + 6, { color: PAL.ice, w: 2, dash: [14, 10], dashOff: -t * 36, a: 0.75 });
      fr.circle(0, 0, r, { fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 3.5, glow: 18, glowColor: PAL.gold });
      const sweep = Math.PI * 2 * clamp(pct);
      fr.arc(0, 0, r - 14, -Math.PI / 2, -Math.PI / 2 + sweep, { color: PAL.emerald, w: 8, glow: 12, glowColor: PAL.emerald });
      fr.glow(0, 0, r * 0.9, PAL.gold, 0.25 + 0.1 * Math.sin(t * 5));
      fr.text(`${Math.round(clamp(pct) * 100)}%`, 0, -4, { font: 'latinm', size: r * 0.56, color: PAL.gold });
      fr.text('SOLAR JOY', 0, r * 0.44, { font: fMono, size: Math.max(18, r * 0.24), track: 2, color: PAL.emerald });
    });
  }

  /* ---------- Act I: Golden 8s Single-Focus Hook + Title Card (B01 - B04) ---------- */
  function drawActOneHook(fr, t) {
    /* B01 (0 - B01.b): SINGLE VISUAL FOCUS ONLY — Centered MON–SUN Plan Crashing on Day 4 */
    const w1 = span('B01', 'B01', 0.4, 0.22);
    if (t <= w1.b + 0.25) {
      const a1 = fade(t, 0, w1.b + 0.2, 0.3, 0.3);
      const crashK = E.out2(seg(t, w1.sa + (w1.sb - w1.sa) * 0.58, w1.sb));
      fr.g({ a: a1 }, () => {
        const pw = 1160, ph = 460;
        const px = W / 2 - pw / 2, py = 230;
        fr.rect(px, py, pw, ph, { r: 24, fill: PAL.card, fa: 0.92, color: PAL.border, w: 2 });
        fr.text(L.hookPlanTitle, W / 2, py + 50, { font: fHead, size: 32, color: PAL.gold });
        fr.line(px + 44, py + 88, px + pw - 44, py + 88, { w: 1.2, color: PAL.border });

        const colW = (pw - 88) / 7;
        L.hookDays.forEach((day, i) => {
          const dx = px + 44 + i * colW + colW / 2;
          const isDone = i < 3;
          const failDrop = !isDone ? crashK * 85 : 0;
          const failRot = !isDone ? crashK * (i % 2 === 0 ? 0.16 : -0.18) : 0;
          const cardCol = isDone ? PAL.rose : mix(PAL.ice, PAL.dim, crashK);

          fr.g({ at: [dx, py + 255 + failDrop], rot: failRot, a: isDone ? 1 : 1 - crashK * 0.55 }, () => {
            fr.rect(-colW * 0.42, -130, colW * 0.84, 260, {
              r: 14, fill: PAL.cardHi, fa: 0.94, color: cardCol, w: isDone ? 2.4 : 1.5,
            });
            fr.text(day, 0, -96, { font: fMono, size: 24, color: PAL.ink });
            if (isDone) {
              const ck = ss(t, w1.sa + i * 0.38, w1.sa + i * 0.38 + 0.32);
              drawCheck(fr, 0, 14, 34, PAL.rose, ck, 6);
            } else {
              drawCross(fr, 0, 14, 26, PAL.rose, crashK, 4.5);
            }
          });
        });

        if (crashK > 0.15) {
          fr.text(L.hookCrashDay, W / 2, py + ph + 44, { font: fHead, size: 30, color: PAL.rose, a: crashK, glow: 10, glowColor: PAL.rose });
        }
      });
    }

    /* B02: 1% Overheating Battery + "3-Minute Passion?" Self-Blame Tag */
    const w2 = span('B02', 'B02', 0.15, 0.25);
    if (t >= w2.a && t <= w2.b) {
      const a2 = fade(t, w2.a, w2.b, 0.32, 0.3);
      const pct = lerp(0.85, 0.01, E.out2(seg(t, w2.sa, w2.sb - 0.4)));
      const tagK = E.out3(seg(t, w2.sa + 0.5, w2.sa + 1.8));
      fr.g({ a: a2 }, () => {
        fr.text(L.hookBatTitle, W / 2, 180, { font: fHead, size: 34, color: PAL.rose });
        drawBattery(fr, W / 2, 460, 260, 360, pct, { t, heat: pct < 0.25, shake: pct < 0.15 ? 5 : 0 });
        if (tagK > 0.05) {
          fr.g({ at: [W / 2, 710], s: lerp(0.85, 1, tagK), a: tagK }, () => {
            fr.rect(-240, -34, 480, 68, { r: 14, fill: '#2B1420', fa: 0.94, color: PAL.mute, w: 2 });
            fr.text(L.hookLabelTag, 0, 0, { font: fHead, size: 30, color: PAL.ink });
          });
        }
      });
    }

    /* B03: STOP! Rigid Brute-Force Bar Snaps in Half (System Failure) */
    const w3 = span('B03', 'B03', 0.15, 0.25);
    if (t >= w3.a && t <= w3.b) {
      const a3 = fade(t, w3.a, w3.b, 0.3, 0.32);
      const snapK = E.out3(seg(t, w3.sa + 0.8, w3.sb - 0.6));
      fr.g({ a: a3 }, () => {
        // STOP Badge
        fr.rect(W / 2 - 420, 200, 840, 80, { r: 16, fill: '#2B0D18', fa: 0.95, color: PAL.rose, w: 2.5, glow: 14, glowColor: PAL.rose });
        fr.text(L.hookStop, W / 2, 240, { font: fHead, size: 30, color: PAL.rose });

        // Snapping Brute-Force Rod
        const gap = snapK * 48;
        const drop = snapK * 54;
        fr.g({ at: [W / 2 - 220 - gap, 490 + drop], rot: -snapK * 0.28 }, () => {
          fr.rect(-200, -32, 400, 64, { r: 12, fill: '#24121B', color: PAL.rose, w: 3 });
          fr.text('BRUTE FORCE', 0, 0, { font: fMono, size: 24, color: PAL.rose });
        });
        fr.g({ at: [W / 2 + 220 + gap, 490 + drop], rot: snapK * 0.28 }, () => {
          fr.rect(-200, -32, 400, 64, { r: 12, fill: '#24121B', color: PAL.rose, w: 3 });
          fr.text('0% CRASH', 0, 0, { font: fMono, size: 24, color: PAL.rose });
        });
        if (snapK > 0.05 && snapK < 0.7) {
          fr.spark(W / 2, 490, 32, PAL.gold, 1 - snapK);
        }
      });
    }

    /* B04: Particle Title Card (begins sweeping right after B03 ends) */
    const w4 = span('B04', 'B04', 0.23, 0.25);
    if (t >= w4.a && t <= w4.b) {
      const lt = Math.max(0, t - w4.a);
      if (lt < 0.45) fr.flash(0.22 * (1 - lt / 0.45), PAL.ice);
      K.titleNight(fr, lt, {
        badge: L.titleBadge,
        zh: L.titleMain,
        size: L.titleSize,
        track: L.titleTrack,
        sub: L.titleSub,
        en: L.titleCite,
        cy: 430,
        lineY: 564,
        a: fade(t, w4.a, w4.b, 0.3, 0.4),
      });
    }
  }

  /* ---------- Act II: Pain Point & Cognitive Traps (B05 - B09) ---------- */
  function drawActTwoTrap(fr, t) {
    /* B05: Metaphor 1A — Phone running heavy game on 1% Battery */
    const w5 = span('B05', 'B05', 0.2, 0.25);
    if (t >= w5.a && t <= w5.b) {
      const ka = fade(t, w5.a, w5.b, 0.35, 0.32);
      const shutK = ss(t, w5.sa + (w5.sb - w5.sa) * 0.62, w5.sb - 0.2);
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.bat1Header, 1, PAL.rose);

        const px = 640, py = 495;
        fr.rect(px - 225, py - 245, 450, 490, { r: 34, fill: '#0A1120', fa: 0.95, color: PAL.border, w: 3 });
        fr.rect(px - 200, py - 215, 400, 430, { r: 22, fill: '#060913', color: PAL.rose, w: 1.5, a: 0.55 });

        fr.text(L.bat1App, px - 172, py - 180, { font: fMono, size: 21, color: PAL.ice, align: 'l' });
        fr.rect(px + 98, py - 194, 74, 28, { r: 5, fill: PAL.bg, color: PAL.rose, w: 2 });
        fr.rect(px + 102, py - 190, 8, 20, { r: 2, fill: PAL.rose, a: 0.5 + 0.5 * Math.sin(t * 16) });
        fr.text('1%', px + 138, py - 180, { font: fMono, size: 19, color: PAL.ink });

        for (let i = 0; i < 6; i++) {
          const bw = 200 + Math.sin(t * 9 + i * 1.3) * 110;
          const by = py - 105 + i * 38;
          fr.rect(px - 165, by, 330, 22, { r: 6, fill: '#151E32' });
          fr.rect(px - 165, by, bw, 22, { r: 6, fill: i > 3 ? PAL.rose : PAL.amber, glow: 8, glowColor: PAL.rose });
        }

        if (shutK > 0.05) {
          fr.rect(px - 200, py - 215, 400, 430, { r: 22, fill: '#04060B', fa: 0.9 * shutK });
          fr.arc(px, py - 30, 44, 0, Math.PI * 1.4, { color: PAL.rose, w: 5, a: shutK });
          fr.text(L.bat1Shut, px, py + 76, { font: fHead, size: 26, color: PAL.rose, a: shutK });
        }

        drawBattery(fr, 1280, 465, 225, 320, 0.01, { t, heat: true, shake: shutK < 0.8 ? 4 : 0 });
        fr.rect(1090, 665, 380, 58, { r: 12, fill: '#260E18', fa: 0.92, color: PAL.rose, w: 1.6 });
        fr.text(L.bat1Temp, 1280, 694, { font: fBody, size: 24, color: PAL.rose });
      });
    }

    /* B06: Cognitive Trap — Pain != Effort Balance Scale */
    const w6 = span('B06', 'B06', 0.2, 0.25);
    if (t >= w6.a && t <= w6.b) {
      const ka = fade(t, w6.a, w6.b, 0.35, 0.32);
      const tilt = E.out3(seg(t, w6.sa, w6.sa + (w6.sb - w6.sa) * 0.65)) * 0.23;
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.eqHeader, 1, PAL.gold);

        fr.rect(W / 2 - 310, 225, 620, 76, { r: 16, fill: PAL.card, fa: 0.94, color: PAL.rose, w: 2.2 });
        fr.text(L.eqTag, W / 2, 263, { font: fHead, size: 32, color: PAL.rose, glow: 10, glowColor: PAL.rose });

        const cx = W / 2, cy = 515;
        fr.poly([[cx, cy + 12], [cx - 44, cy + 115], [cx + 44, cy + 115]], { fill: PAL.border, close: true });

        fr.g({ at: [cx, cy], rot: -tilt }, () => {
          fr.line(-450, 0, 450, 0, { w: 8, color: PAL.ink, a: 0.9 });
          fr.line(-385, 0, -385, 70, { w: 3, color: PAL.rose });
          fr.rect(-565, 70, 360, 165, { r: 16, fill: '#2A0F1B', fa: 0.94, color: PAL.rose, w: 2 });
          fr.text(L.eqLeft, -385, 108, { font: fHead, size: 28, color: PAL.rose });
          fr.text('100% FRICTION', -385, 165, { font: fMono, size: 28, color: PAL.sub });

          fr.line(385, 0, 385, 70, { w: 3, color: PAL.ice });
          fr.rect(205, 70, 360, 125, { r: 16, fill: PAL.card, fa: 0.94, color: PAL.ice, w: 2 });
          fr.text(L.eqRight, 385, 112, { font: fHead, size: 28, color: PAL.ice });
          fr.text('↓ 0%', 385, 160, { font: 'latinm', size: 36, color: PAL.dim });
        });
      });
    }

    /* B07: Friction Draining Intrinsic Motivation Reserve */
    const w7 = span('B07', 'B07', 0.2, 0.25);
    if (t >= w7.a && t <= w7.b) {
      const ka = fade(t, w7.a, w7.b, 0.35, 0.32);
      const drainK = E.out2(seg(t, w7.sa + 0.3, w7.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.drainHeader, 1, PAL.rose);

        // Left: 3 Heavy Joyless Grind Blocks
        L.eqItems.forEach((item, idx) => {
          const drop = ss(t, w7.sa + idx * 0.55, w7.sa + idx * 0.55 + 0.6);
          const y = 265 + idx * 145;
          fr.g({ at: [540, y], s: lerp(0.92, 1, drop), a: drop }, () => {
            fr.rect(-320, -50, 640, 100, { r: 16, fill: '#260E18', fa: 0.94, color: PAL.rose, w: 2 });
            fr.text(`−  ${item}`, 0, 0, { font: fHead, size: 30, color: PAL.ink });
          });
        });

        // Right: Intrinsic Motivation Tank Draining
        const tankPct = lerp(0.82, 0.04, drainK);
        K.gauge(fr, 1040, 275, 580, 240, L.drainTank, tankPct * 100, 100, {
          color: tankPct < 0.25 ? PAL.rose : PAL.amber,
          dangerAt: 999,
          fmt: v => `${Math.round(v)}%`,
        });
        fr.rect(1040, 555, 580, 106, { r: 16, fill: PAL.card, fa: 0.9, color: PAL.border, w: 1.5 });
        fr.text(L.drainSub, 1330, 608, { font: fBody, size: 22, color: PAL.mute });
      });
    }

    /* B08: Neural Conditioning — Pain-Goal Weld */
    const w8 = span('B08', 'B08', 0.2, 0.25);
    if (t >= w8.a && t <= w8.b) {
      const ka = fade(t, w8.a, w8.b, 0.35, 0.32);
      const weldK = E.out3(seg(t, w8.sa, w8.sa + (w8.sb - w8.sa) * 0.52));
      const avoidK = E.out3(seg(t, w8.sa + (w8.sb - w8.sa) * 0.48, w8.sb - 0.2));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.weldHeader, 1, PAL.ice);

        fr.rect(240, 230, 1440, 530, { r: 24, fill: PAL.card, fa: 0.9, color: PAL.border, w: 2 });
        const tx = 600, ty = 450, px = 1280, py = 450;

        const cableMidX = lerp(tx + 120, px - 120, weldK);
        fr.line(tx + 120, ty, cableMidX, py, { w: 11, color: PAL.rose, glow: 16, glowColor: PAL.rose });
        if (weldK > 0.1 && weldK < 0.98) fr.spark(cableMidX, ty, 20, PAL.gold, 1);

        fr.circle(tx, ty, 114, { fill: PAL.cardHi, fa: 0.95, color: PAL.ice, w: 3.5, glow: 14, glowColor: PAL.ice });
        fr.text(L.weldTarget, tx, ty, { font: fHead, size: 29, color: PAL.ice });

        const pulse = 1 + 0.08 * Math.sin(t * 10);
        fr.circle(px, py, 114 * pulse, { fill: '#2B0D18', fa: 0.95, color: PAL.rose, w: 3.5, glow: 18, glowColor: PAL.rose });
        fr.text(L.weldPain, px, py, { font: fHead, size: 29, color: PAL.rose });

        if (avoidK > 0.05) {
          const ax = lerp(tx, 345, avoidK);
          drawPerson(fr, ax, 605, 1.05, PAL.mute, 'stand', t, avoidK);
          fr.rect(W / 2 - 240, 610, 480, 60, { r: 14, fill: '#2B0D18', fa: 0.95 * avoidK, color: PAL.rose, w: 2 });
          fr.text(`← ${L.weldAvoid}`, W / 2, 640, { font: fHead, size: 27, color: PAL.rose, a: avoidK });
        }
        fr.text(L.weldNote, W / 2, 720, { font: fBody, size: 24, color: PAL.mute });
      });
    }

    /* B09: Metaphor 2A — Pushing a Boulder Uphill */
    const w9 = span('B09', 'B09', 0.2, 0.25);
    if (t >= w9.a && t <= w9.b) {
      const ka = fade(t, w9.a, w9.b, 0.35, 0.32);
      const climb = seg(t, w9.sa, w9.sa + (w9.sb - w9.sa) * 0.62);
      const slip = E.in2(seg(t, w9.sa + (w9.sb - w9.sa) * 0.66, w9.sb - 0.1));
      const pos = lerp(0.18, 0.68, E.out2(climb)) * (1 - slip) + 0.14 * slip;
      const stam = lerp(0.8, 0.05, climb);
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.boulderHeader, 1, PAL.rose);

        const sx0 = 260, sy0 = 730, sx1 = 1660, sy1 = 280;
        fr.poly([[sx0, sy0], [sx1, sy1], [sx1, sy0]], { fill: '#101829', fa: 0.94, color: PAL.border, w: 2, close: true });
        fr.text(L.boulderSlope, 1430, 685, { font: fMono, size: 23, color: PAL.dim });

        const ang = Math.atan2(sy1 - sy0, sx1 - sx0);
        const bx = lerp(sx0, sx1, pos);
        const by = lerp(sy0, sy1, pos);
        const nx = Math.sin(ang), ny = -Math.cos(ang);
        const br = 94;
        const cx = bx + nx * br, cy = by + ny * br;
        const boulderPts = [];
        for (let i = 0; i < 10; i++) {
          const a0 = (i / 10) * Math.PI * 2 + pos * 6;
          const rr = br * (0.9 + hash(i + 17) * 0.22);
          boulderPts.push([cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr]);
        }
        fr.poly(boulderPts, { fill: '#3B4A62', fa: 0.96, color: PAL.mute, w: 2.5, close: true });
        fr.text(L.boulderText, cx, cy, { font: fHead, size: 23, color: PAL.ink });

        const px = cx - Math.cos(ang) * 134;
        const py = cy - Math.sin(ang) * 134 + 24;
        drawPerson(fr, px, py, 1.35, slip > 0.2 ? PAL.rose : PAL.ice, 'push', t, 1);

        K.gauge(fr, 250, 235, 380, 134, L.boulderStam, stam * 100, 100, {
          color: stam < 0.2 ? PAL.rose : PAL.gold,
          dangerAt: 999,
          fmt: v => `${Math.round(v)}%`,
        });
        if (slip > 0.15) {
          fr.rect(250, 395, 380, 60, { r: 12, fill: '#2B0D18', fa: 0.94 * slip, color: PAL.rose, w: 2 });
          fr.text(L.boulderFall, 440, 425, { font: fHead, size: 26, color: PAL.rose, a: slip });
        }
      });
    }
  }

  /* ---------- Act III: University of Chicago Study & Solar Engine (B10 - B15) ---------- */
  function drawActThreeChicago(fr, t) {
    /* B10: Chicago Booth Archival Dossier */
    const w10 = span('B10', 'B10', 0.2, 0.25);
    if (t >= w10.a && t <= w10.b) {
      const ka = fade(t, w10.a, w10.b, 0.35, 0.32);
      const cardK = E.out3(seg(t, w10.sa, w10.sa + 1.8));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.chiDossierHeader, 1, PAL.gold);
        fr.g({ at: [W / 2, 485], s: lerp(0.94, 1, cardK), a: cardK }, () => {
          fr.rect(-620, -230, 1240, 460, { r: 24, fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 2.2, glow: 14, glowColor: PAL.gold });
          fr.text(L.chiDossierBadge, 0, -165, { font: fMono, size: 22, track: 3, color: PAL.ice });
          fr.text(L.chiDossierTitle, 0, -90, { font: fHead, size: 42, color: PAL.gold });
          fr.line(-500, -35, 500, -35, { w: 1.2, color: PAL.border });
          fr.rect(-520, 10, 1040, 80, { r: 14, fill: PAL.card, color: PAL.border, w: 1.5 });
          fr.text(L.chiDossierP1, 0, 50, { font: fBody, size: 27, color: PAL.ink });
          fr.rect(-520, 115, 1040, 80, { r: 14, fill: PAL.card, color: PAL.border, w: 1.5 });
          fr.text(L.chiDossierP2, 0, 155, { font: fBody, size: 27, color: PAL.ink });
        });
      });
    }

    /* B11: Group A vs. Group B Experimental Design */
    const w11 = span('B11', 'B11', 0.2, 0.25);
    if (t >= w11.a && t <= w11.b) {
      const ka = fade(t, w11.a, w11.b, 0.35, 0.32);
      const k1 = E.out3(seg(t, w11.sa, w11.sa + 1.4));
      const k2 = E.out3(seg(t, w11.sa + 1.0, w11.sa + 2.6));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.chiDossierHeader, 1, PAL.gold);
        fr.text(L.chiSub, W / 2, 228, { font: fBody, size: 26, color: PAL.sub });

        fr.g({ at: [530, 495], s: lerp(0.92, 1, k1), a: k1 }, () => {
          fr.rect(-365, -190, 730, 380, { r: 22, fill: PAL.card, fa: 0.94, color: PAL.rose, w: 2 });
          fr.text(L.chiGrpA, 0, -120, { font: fHead, size: 29, color: PAL.rose });
          fr.text(L.chiGrpASub, 0, -62, { font: fBody, size: 24, color: PAL.mute });
          fr.line(-310, -18, 310, -18, { w: 1, color: PAL.border });
          fr.circle(-200, 82, 36, { fill: '#2B0D18', color: PAL.rose, w: 2.2 });
          fr.text('−', -200, 82, { font: 'latinm', size: 36, color: PAL.rose });
          fr.line(-145, 82, 155, 82, { w: 2.5, dash: [8, 8], color: PAL.dim });
          drawTrophy(fr, 220, 72, 0.9, PAL.dim, 0.8);
          fr.text('1 YR', 220, 128, { font: fMono, size: 21, color: PAL.dim });
        });

        fr.g({ at: [1390, 495], s: lerp(0.92, 1, k2), a: k2 }, () => {
          fr.rect(-365, -190, 730, 380, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 2.5, glow: 14, glowColor: PAL.gold });
          fr.text(L.chiGrpB, 0, -120, { font: fHead, size: 29, color: PAL.gold });
          fr.text(L.chiGrpBSub, 0, -62, { font: fBody, size: 24, color: PAL.sub });
          fr.line(-310, -18, 310, -18, { w: 1, color: PAL.border });
          for (let s = 0; s < 4; s++) {
            const sx = -210 + s * 140;
            fr.circle(sx, 82, 34, { fill: '#2B2210', color: PAL.gold, w: 2.4, glow: 10, glowColor: PAL.gold });
            fr.text('+', sx, 82, { font: 'latinm', size: 34, color: PAL.gold });
          }
        });
      });
    }

    /* B12: 8-Week Adherence Track */
    const w12 = span('B12', 'B12', 0.2, 0.25);
    if (t >= w12.a && t <= w12.b) {
      const ka = fade(t, w12.a, w12.b, 0.35, 0.32);
      const prog = E.lin(seg(t, w12.sa, w12.sb - 0.5));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.trackHeader, 1, PAL.ice);

        fr.rect(180, 235, 1560, 225, { r: 20, fill: PAL.card, fa: 0.9, color: PAL.rose, w: 1.8 });
        fr.text(L.trackTop, 220, 278, { font: fHead, size: 28, color: PAL.rose, align: 'l' });
        fr.rect(180, 495, 1560, 225, { r: 20, fill: PAL.cardHi, fa: 0.92, color: PAL.gold, w: 2 });
        fr.text(L.trackBot, 220, 538, { font: fHead, size: 28, color: PAL.gold, align: 'l' });

        L.weeks.forEach((wk, i) => {
          const wx = 290 + i * 190;
          const stepOn = prog * 8 >= i + 0.3;

          const topAlive = i < 2;
          const topCol = !stepOn ? PAL.dim : (topAlive ? PAL.amber : PAL.rose);
          fr.circle(wx, 372, 36, { fill: stepOn && !topAlive ? '#2B0D18' : PAL.bg, color: topCol, w: 2.5, a: stepOn ? 1 : 0.35 });
          if (stepOn) {
            if (topAlive) drawCheck(fr, wx, 372, 18, topCol, 1, 4);
            else drawCross(fr, wx, 372, 16, topCol, 1, 4);
          } else {
            fr.text(wk, wx, 372, { font: fMono, size: 21, color: topCol, a: 0.55 });
          }
          fr.text(wk, wx, 428, { font: fMono, size: 20, color: PAL.dim });

          const botCol = stepOn ? PAL.gold : PAL.dim;
          fr.circle(wx, 632, 36, { fill: stepOn ? '#2A2110' : PAL.bg, color: botCol, w: 2.8, glow: stepOn ? 12 : 0, glowColor: PAL.gold, a: stepOn ? 1 : 0.35 });
          if (stepOn) drawStar(fr, wx, 632, 17, PAL.gold, 1, 10);
          else fr.text(wk, wx, 632, { font: fMono, size: 21, color: botCol, a: 0.55 });
          fr.text(wk, wx, 688, { font: fMono, size: 20, color: stepOn ? PAL.gold : PAL.dim });
        });
      });
    }

    /* B13: PSPB 2017 Verdict & Brain Reward Ledger */
    const w13 = span('B13', 'B13', 0.2, 0.25);
    if (t >= w13.a && t <= w13.b) {
      const ka = fade(t, w13.a, w13.b, 0.35, 0.32);
      const kBar = E.out3(seg(t, w13.sa, w13.sa + (w13.sb - w13.sa) * 0.45));
      const kLed = E.out3(seg(t, w13.sa + (w13.sb - w13.sa) * 0.32, w13.sb - 0.6));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.verdictHeader, 1, PAL.gold);

        fr.rect(160, 230, 740, 520, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.border, w: 2 });
        fr.text(L.verdictLeftTitle, 530, 282, { font: fHead, size: 29, color: PAL.ink });

        fr.text(L.verdictBarA, 210, 365, { font: fBody, size: 25, color: PAL.mute, align: 'l' });
        fr.rect(210, 396, 620, 52, { r: 10, fill: '#121A2B' });
        fr.rect(210, 396, Math.max(24, 110 * kBar), 52, { r: 10, fill: PAL.rose, a: 0.85 });
        fr.text(L.verdictBarAVal, 345, 422, { font: fHead, size: 24, color: PAL.rose, align: 'l', a: kBar });

        fr.text(L.verdictBarB, 210, 515, { font: fBody, size: 25, color: PAL.gold, align: 'l' });
        fr.rect(210, 546, 620, 52, { r: 10, fill: '#121A2B' });
        fr.rect(210, 546, Math.max(24, 560 * kBar), 52, { r: 10, fill: PAL.emerald, glow: 12, glowColor: PAL.emerald });
        fr.text(L.verdictBarBVal, 490, 572, { font: fHead, size: 24, color: '#04120B', a: kBar });

        fr.text('Woolley & Fishbach (2017) · PSPB 43(2), 151–162', 530, 690, { font: fMono, size: 20, color: PAL.dim });

        fr.g({ a: kLed }, () => {
          fr.rect(940, 230, 820, 520, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 2 });
          fr.text(L.ledgerTitle, 1350, 282, { font: fHead, size: 28, color: PAL.gold });

          fr.rect(980, 340, 740, 150, { r: 16, fill: '#230D17', fa: 0.92, color: PAL.rose, w: 1.8 });
          fr.text('−3  +  0  =  −3', 1350, 394, { font: 'latinm', size: 50, color: PAL.rose });
          fr.text(L.ledgerBad, 1350, 452, { font: fBody, size: 23, color: PAL.sub });

          fr.rect(980, 525, 740, 150, { r: 16, fill: '#0C241C', fa: 0.94, color: PAL.emerald, w: 2, glow: 10, glowColor: PAL.emerald });
          fr.text('+2  +  1  =  +3', 1350, 579, { font: 'latinm', size: 50, color: PAL.emerald });
          fr.text(L.ledgerGood, 1350, 637, { font: fBody, size: 23, color: PAL.ink });
        });
      });
    }

    /* B14: Metaphor 1B — 1% Battery Stalls at 2km vs. Solar Self-Charging Engine */
    const w14 = span('B14', 'B14', 0.2, 0.25);
    if (t >= w14.a && t <= w14.b) {
      const ka = fade(t, w14.a, w14.b, 0.35, 0.32);
      const runK = E.out2(seg(t, w14.sa, w14.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.solarHeader, 1, PAL.gold);

        const x0 = 260, x1 = 1560;
        fr.text(L.solarTopLabel, x0, 248, { font: fHead, size: 28, color: PAL.rose, align: 'l' });
        fr.line(x0, 370, x1, 370, { w: 4, color: PAL.border });
        const redX = lerp(x0, x0 + (x1 - x0) * 0.22, clamp(runK * 2.2));
        drawBattery(fr, redX, 370, 78, 110, lerp(0.15, 0.01, clamp(runK * 2)), { t, shake: 3 });
        fr.text('2 km', redX + 86, 370, { font: fMono, size: 25, color: PAL.rose, align: 'l' });
        drawCross(fr, redX + 178, 370, 16, PAL.rose, 1, 4);

        drawTrophy(fr, x1 + 54, 355, 1.05, PAL.gold, 0.9);
        fr.text(L.solarTrophy, x1 + 54, 412, { font: fMono, size: 20, color: PAL.dim });

        fr.line(x0, 615, x1, 615, { w: 5, color: PAL.gold, a: 0.45 });
        fr.line(x0, 615, lerp(x0, x1, runK), 615, { w: 6, color: PAL.emerald, glow: 10, glowColor: PAL.emerald });
        fr.text(L.solarBotLabel, x0, 505, { font: fHead, size: 28, color: PAL.gold, align: 'l' });

        for (let km = 1; km <= 5; km++) {
          const kx = lerp(x0, x1, km / 5);
          const lit = runK >= km / 5 - 0.04;
          fr.circle(kx, 615, 13, { fill: lit ? PAL.gold : PAL.bg, color: PAL.gold, w: 2.2, glow: lit ? 10 : 0, glowColor: PAL.gold });
          fr.text(`${km * 2}km`, kx, 658, { font: fMono, size: 20, color: lit ? PAL.gold : PAL.dim });
        }

        const engX = lerp(x0, x1, runK);
        drawSolarEngine(fr, engX, 602, 70, lerp(0.65, 1.0, runK), t, 1);
      });
    }

    /* B15: Punchline 2 — Lightness of Each Step */
    const w15 = span('B15', 'B15', 0.2, 0.25);
    if (t >= w15.a && t <= w15.b) {
      const ka = fade(t, w15.a, w15.b, 0.35, 0.35);
      const stepK = E.out2(seg(t, w15.sa, w15.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.mileHeader, 1, PAL.gold);

        // Distant Trophy Fading Softly at Horizon
        drawTrophy(fr, 1620, 340, 1.35, PAL.mute, 0.32);

        // Glowing Golden Footsteps Along Arc
        const steps = 7;
        for (let i = 0; i < steps; i++) {
          const sx = lerp(300, 1420, i / (steps - 1));
          const sy = 560 - Math.sin((i / (steps - 1)) * Math.PI) * 70;
          const lit = ss(stepK, i * 0.11, i * 0.11 + 0.16);
          fr.ellipse(sx, sy, 34, 15, { fill: PAL.gold, fa: 0.28 * lit, color: PAL.gold, w: 2.5, glow: 14, glowColor: PAL.gold, a: lit });
          if (lit > 0.3) {
            fr.text(`${(i + 1) * 1.5 | 0} km`, sx, sy + 42, { font: fMono, size: 20, color: PAL.gold, a: lit });
          }
        }
        fr.rect(W / 2 - 330, 675, 660, 64, { r: 16, fill: PAL.cardHi, fa: 0.92, color: PAL.gold, w: 2 });
        fr.text(L.mileTag, W / 2, 707, { font: fMono, size: 23, track: 3, color: PAL.gold });
      });
    }
  }

  /* ---------- Act IV: Actionable Methods & Metaphors 2B/3 (B16 - B20) ---------- */
  function drawActFourTools(fr, t) {
    /* B16: Metaphor 3 (Hammer vs. Key) & 2B (Surfing a Wave) */
    const w16 = span('B16', 'B16', 0.2, 0.25);
    if (t >= w16.a && t <= w16.b) {
      const ka = fade(t, w16.a, w16.b, 0.35, 0.32);
      const lt = t - w16.sa;
      const hitPhase = Math.abs(Math.sin(lt * 3.8));
      const unlockK = E.out3(seg(t, w16.sa + 0.7, w16.sa + 2.4));
      const surfK = E.out2(seg(t, w16.sa + 2.0, w16.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.keyHeader, 1, PAL.ice);

        // Left: Hammer Smashing Padlock -> Red Recoil
        fr.rect(180, 240, 660, 510, { r: 22, fill: PAL.card, fa: 0.9, color: PAL.rose, w: 2 });
        fr.text(L.hammerTag, 510, 292, { font: fHead, size: 28, color: PAL.rose });
        drawPadlock(fr, 510, 505, 1.3, PAL.mute, 0, 1);
        fr.g({ at: [625, 410], rot: lerp(-0.8, 0.15, hitPhase) }, () => {
          fr.line(0, 0, -110, 45, { w: 10, color: PAL.amber });
          fr.rect(-145, 22, 56, 44, { r: 6, fill: PAL.mute, color: PAL.ink, w: 2 });
        });
        if (hitPhase > 0.7) {
          fr.circle(510, 495, 78 + (hitPhase - 0.7) * 140, { color: PAL.rose, w: 3, a: 0.8 });
        }

        // Right: Tailored Key -> Surfing a Wave
        fr.rect(890, 240, 850, 510, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.ice, w: 2.2, glow: 12, glowColor: PAL.ice });
        fr.text(unlockK < 0.8 ? L.keyTag : L.surfTag, 1315, 292, { font: fHead, size: 28, color: PAL.gold });

        if (surfK < 0.26) {
          const ka2 = clamp(1 - surfK * 4.2);
          drawPadlock(fr, 1315, 475, 1.25, PAL.gold, unlockK, ka2);
          fr.g({ at: [lerp(1140, 1315, unlockK), 500], rot: unlockK * 1.4, a: ka2 }, () => {
            fr.circle(-36, 0, 20, { color: PAL.gold, w: 5 });
            fr.line(-16, 0, 44, 0, { w: 6, color: PAL.gold });
            fr.line(26, 0, 26, 16, { w: 5, color: PAL.gold });
            fr.line(40, 0, 40, 14, { w: 5, color: PAL.gold });
          });
        }

        if (surfK > 0.05) {
          const wa = clamp(surfK * 2);
          const wavePts = [];
          for (let i = 0; i <= 40; i++) {
            const wx = lerp(930, 1700, i / 40);
            const wy = 595 - Math.sin((i / 40) * Math.PI * 1.6 - t * 3.5) * 62;
            wavePts.push([wx, wy]);
          }
          fr.poly(wavePts, { color: PAL.ice, w: 8, glow: 16, glowColor: PAL.ice, a: wa });
          const sx = lerp(1030, 1580, E.out2(surfK));
          const sy = 595 - Math.sin(((sx - 930) / 770) * Math.PI * 1.6 - t * 3.5) * 62 - 24;
          fr.poly([[sx - 56, sy + 18], [sx + 38, sy + 5], [sx + 60, sy - 4], [sx + 42, sy + 12], [sx - 52, sy + 24]], {
            fill: PAL.gold, color: PAL.gold, w: 2, close: true, glow: 10, glowColor: PAL.gold, a: wa,
          });
          fr.comet(sx - 60, sy + 22, 95, 6, PAL.ice, 0.65 * wa, -0.14);
          drawPerson(fr, sx, sy - 20, 1.18, PAL.gold, 'surf', t, wa);
        }
      });
    }

    /* B17: Tool 1 — Temptation Bundling (Milkman et al. 2014 +51%) */
    const w17 = span('B17', 'B17', 0.2, 0.25);
    if (t >= w17.a && t <= w17.b) {
      const ka = fade(t, w17.a, w17.b, 0.35, 0.32);
      const snap = E.outBack(seg(t, w17.sa + 0.3, w17.sa + 2.2));
      const statK = E.out3(seg(t, w17.sa + 0.7, w17.sa + 2.4));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.t1Header, 1, PAL.gold);

        const cx = 535, cy = 445, capW = 315, capH = 194;
        const off = lerp(80, 12, clamp(snap));
        fr.rect(cx - off - capW, cy - capH / 2, capW, capH, { r: 22, fill: PAL.card, fa: 0.94, color: PAL.ice, w: 2.5 });
        fr.text(L.t1ChoreTitle, cx - off - capW / 2, cy - 28, { font: fHead, size: 28, color: PAL.ice });
        fr.text(L.t1ChoreSub, cx - off - capW / 2, cy + 24, { font: fBody, size: 24, color: PAL.sub });

        fr.rect(cx + off, cy - capH / 2, capW, capH, { r: 22, fill: '#2B2110', fa: 0.94, color: PAL.gold, w: 2.5, glow: 14, glowColor: PAL.gold });
        drawHeadphones(fr, cx + off + capW / 2, cy - 58, 0.72, PAL.gold, 0.9);
        fr.text(L.t1LoveTitle, cx + off + capW / 2, cy - 6, { font: fHead, size: 28, color: PAL.gold });
        fr.text(L.t1LoveSub, cx + off + capW / 2, cy + 44, { font: fBody, size: 24, color: PAL.ink });

        if (snap > 0.75) {
          fr.spark(cx, cy, 24, PAL.gold, (snap - 0.75) * 4);
          fr.rect(cx - 280, cy + 140, 560, 68, { r: 14, fill: '#0E241C', fa: 0.94, color: PAL.emerald, w: 2 });
          fr.text(L.t1Spark, cx, cy + 174, { font: fHead, size: 26, color: PAL.emerald });
        }

        fr.rect(955, 240, 810, 510, { r: 22, fill: PAL.cardHi, fa: 0.94, color: PAL.gold, w: 2 });
        fr.text(L.t1Cite, 1360, 294, { font: fBody, size: 24, color: PAL.mute });

        fr.text(L.t1StatA, 1160, 425, { font: 'latinm', size: 92 * clamp(statK + 0.1), color: PAL.emerald, glow: 16, glowColor: PAL.emerald, a: statK });
        fr.text(L.t1StatALab1, 1160, 514, { font: fBody, size: 24, color: PAL.sub, a: statK });
        fr.text(L.t1StatALab2, 1160, 550, { font: fBody, size: 23, color: PAL.mute, a: statK });

        fr.line(1360, 355, 1360, 650, { w: 1, color: PAL.border });

        fr.text(L.t1StatB, 1560, 425, { font: 'latinm', size: 92 * clamp(statK + 0.1), color: PAL.gold, glow: 14, glowColor: PAL.gold, a: statK });
        fr.text(L.t1StatBLab1, 1560, 514, { font: fBody, size: 24, color: PAL.sub, a: statK });
        fr.text(L.t1StatBLab2, 1560, 550, { font: fBody, size: 23, color: PAL.mute, a: statK });

        fr.text('Management Science 60(2), 283–299', 1360, 696, { font: fMono, size: 20, color: PAL.dim });
      });
    }

    /* B18: Tool 2 — Micro-Wins (5% Entry -> Momentum Snowball) */
    const w18 = span('B18', 'B18', 0.2, 0.25);
    if (t >= w18.a && t <= w18.b) {
      const ka = fade(t, w18.a, w18.b, 0.35, 0.32);
      const sliceK = E.out3(seg(t, w18.sa + 0.2, w18.sa + (w18.sb - w18.sa) * 0.45));
      const rollK = E.out2(seg(t, w18.sa + (w18.sb - w18.sa) * 0.38, w18.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.t2Header, 1, PAL.emerald);

        fr.rect(190, 260, 420, 445, { r: 16, fill: '#22101B', fa: 0.92, color: PAL.rose, w: 2 });
        fr.text(L.t2Wall, 400, 325, { font: fHead, size: 25, color: PAL.rose });

        const bx = lerp(400, 810, sliceK);
        fr.rect(bx - 190, 520, 380, 165, { r: 16, fill: '#0C241C', fa: 0.96, color: PAL.emerald, w: 2.5, glow: 14, glowColor: PAL.emerald });
        fr.text(L.t2StepTitle, bx, 560, { font: fHead, size: 27, color: PAL.gold });
        fr.text(L.t2StepSub, bx, 604, { font: fBody, size: 24, color: PAL.ink });
        if (sliceK > 0.78) {
          fr.text(L.t2Win, bx, 650, { font: fHead, size: 24, color: PAL.emerald });
        }

        const sx = lerp(1135, 1615, rollK);
        const sr = lerp(36, 134, rollK);
        fr.line(1040, 685, 1760, 685, { w: 4, color: PAL.border });
        fr.circle(sx, 685 - sr, sr, { fill: '#152A3E', fa: 0.94, color: PAL.ice, w: 3.5, glow: 18, glowColor: PAL.ice });
        fr.text(`${(1 + rollK * 7).toFixed(0)}x`, sx, 685 - sr, { font: 'latinm', size: clamp(sr * 0.65, 26, 74), color: PAL.gold });
        fr.text(L.t2Snow, 1400, 292, { font: fHead, size: 28, color: PAL.ice });
      });
    }

    /* B19: Tool 3 — Gamify the Entry (Two Doors) */
    const w19 = span('B19', 'B19', 0.2, 0.25);
    if (t >= w19.a && t <= w19.b) {
      const ka = fade(t, w19.a, w19.b, 0.35, 0.32);
      const openK = E.out3(seg(t, w19.sa + 0.6, w19.sb - 0.5));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.t3Header, 1, PAL.gold);

        fr.rect(260, 255, 600, 495, { r: 22, fill: '#1A1118', fa: 0.92, color: PAL.rose, w: 2 });
        fr.line(260, 255, 860, 750, { w: 2, color: PAL.rose, a: 0.28 });
        fr.line(860, 255, 260, 750, { w: 2, color: PAL.rose, a: 0.28 });
        drawPadlock(fr, 560, 425, 1.35, PAL.rose, 0, 1);
        fr.text(L.t3DoorBad, 560, 565, { font: fHead, size: 29, color: PAL.rose });
        fr.text(L.t3DoorBadSub, 560, 622, { font: fBody, size: 24, color: PAL.mute });

        fr.rect(1040, 255, 600, 495, { r: 22, fill: '#1C190E', fa: 0.94, color: PAL.gold, w: 2.5, glow: 18, glowColor: PAL.gold });
        const doorW = lerp(490, 96, openK);
        fr.glow(1340, 450, 230 * openK, PAL.gold, 0.36);
        fr.rect(1095, 295, doorW, 330, { r: 14, fill: PAL.cardHi, fa: 0.95, color: PAL.gold, w: 2 });
        if (openK > 0.4) fr.spark(1380, 440, 28, PAL.gold, openK);
        fr.text(L.t3DoorGood, 1340, 575, { font: fHead, size: 29, color: PAL.gold });
        fr.text(L.t3DoorGoodSub, 1340, 632, { font: fBody, size: 24, color: PAL.ink });
      });
    }

    /* B20: Three Reward Signals Converge -> Active Willingness */
    const w20 = span('B20', 'B20', 0.2, 0.25);
    if (t >= w20.a && t <= w20.b) {
      const ka = fade(t, w20.a, w20.b, 0.35, 0.35);
      const flowK = E.out3(seg(t, w20.sa, w20.sb - 0.5));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.convHeader, 1, PAL.emerald);

        const cy = 540;
        const xs = [460, 960, 1460];
        xs.forEach((px, i) => {
          const py = 305;
          fr.line(px, py + 45, W / 2, cy - 85, { w: 4, color: PAL.gold, dash: [10, 8], dashOff: -t * 48, a: 0.75 * flowK });
          fr.rect(px - 205, py - 42, 410, 84, { r: 18, fill: PAL.cardHi, fa: 0.95, color: PAL.gold, w: 2.2, glow: 12, glowColor: PAL.gold });
          fr.text(L.convPillars[i], px, py, { font: fHead, size: 27, color: PAL.gold });
        });

        drawSolarEngine(fr, W / 2, cy + 40, 108, lerp(0.55, 1.0, flowK), t, 1);
        fr.rect(W / 2 - 290, 710, 580, 62, { r: 16, fill: '#0C241C', fa: 0.94, color: PAL.emerald, w: 2 });
        fr.text(L.convCore, W / 2, 741, { font: fHead, size: 27, color: PAL.emerald });
      });
    }
  }

  /* ---------- Act V: Emotional Healing & Loop Closure (B21 - B24) ---------- */
  function drawActFiveHealing(fr, t) {
    /* B21: Metaphor 4A — Peeling Off the "3-Minute Passion" Label */
    const w21 = span('B21', 'B21', 0.2, 0.25);
    if (t >= w21.a && t <= w21.b) {
      const ka = fade(t, w21.a, w21.b, 0.35, 0.32);
      const peelK = E.out3(seg(t, w21.sa + 0.3, w21.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.peelHeader, 1, PAL.gold);

        const px = lerp(W / 2, W / 2 - 110, peelK);
        const rot = -peelK * 0.16;
        fr.g({ at: [px, 445], rot }, () => {
          fr.rect(-370, -76, 740, 152, { r: 12, fill: '#334155', fa: 0.96, color: PAL.mute, w: 2.5 });
          fr.text(L.peelLabel, 0, 0, { font: fHead, size: 34, color: PAL.ink });
          // Glowing Golden Fold Creases Appearing Under Tape
          fr.line(-330, -40, 330, 40, { w: 2, dash: [8, 8], color: PAL.gold, a: peelK * 0.8 });
        });
        fr.text(L.peelNote, W / 2, 675, { font: fBody, size: 27, color: PAL.sub });
      });
    }

    /* B22: Metaphor 4B — Folding into a Golden Paper Airplane */
    const w22 = span('B22', 'B22', 0.2, 0.25);
    if (t >= w22.a && t <= w22.b) {
      const ka = fade(t, w22.a, w22.b, 0.35, 0.32);
      const foldK = E.out3(seg(t, w22.sa, w22.sb - 0.4));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.foldHeader, 1, PAL.gold);

        if (foldK < 0.7) {
          fr.g({ at: [W / 2 - 110, 445], rot: -0.16, s: 1 - foldK * 0.5, a: 1 - foldK / 0.7 }, () => {
            fr.rect(-360, -74, 720, 148, { r: 12, fill: '#334155', color: PAL.mute, w: 2 });
          });
        }
        const ax = lerp(W / 2 - 80, W / 2 + 120, foldK);
        const ay = lerp(445, 395, foldK);
        const sc = lerp(0.75, 1.65, foldK);
        fr.g({ at: [ax, ay], rot: -0.14 * foldK, s: sc, a: clamp(foldK * 1.5) }, () => {
          fr.poly([[-120, 20], [140, -10], [-75, -55]], { fill: PAL.gold, fa: 0.95, color: PAL.ink, w: 2, close: true, glow: 18, glowColor: PAL.gold });
          fr.poly([[-120, 20], [140, -10], [-65, 58]], { fill: PAL.amber, fa: 0.92, color: PAL.gold, w: 2, close: true });
        });
        fr.text(L.foldNote, W / 2, 675, { font: fBody, size: 27, color: PAL.sub });
      });
    }

    /* B23: Paper Airplane Soaring + Solar Engine at 100% */
    const w23 = span('B23', 'B23', 0.2, 0.25);
    if (t >= w23.a && t <= w23.b) {
      const ka = fade(t, w23.a, w23.b, 0.35, 0.35);
      const flyK = E.out2(seg(t, w23.sa, w23.sb - 0.2));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.flyHeader, 1, PAL.gold);

        const wavePts = [];
        for (let i = 0; i <= 60; i++) {
          const wx = lerp(120, 1800, i / 60);
          const wy = 695 + Math.sin(i * 0.35 - t * 2.5) * 22;
          wavePts.push([wx, wy]);
        }
        fr.poly(wavePts, { color: PAL.ice, w: 4, a: 0.55 });

        const px = lerp(280, 1520, flyK);
        const py = lerp(475, 315, flyK) + Math.sin(flyK * Math.PI * 2) * 24;
        fr.comet(px, py, 360, 10, PAL.gold, 0.85, -0.14);
        fr.g({ at: [px, py], rot: -0.14, s: 1.25 }, () => {
          fr.poly([[-90, 16], [105, -8], [-55, -42]], { fill: PAL.gold, color: PAL.ink, w: 2, close: true, glow: 18, glowColor: PAL.gold });
          fr.poly([[-90, 16], [105, -8], [-48, 44]], { fill: PAL.amber, color: PAL.gold, w: 2, close: true });
        });

        L.flyStars.forEach((st, idx) => {
          const sx = 460 + idx * 420;
          const sy = 505 - idx * 35;
          const sa = ss(flyK, 0.1 + idx * 0.2, 0.3 + idx * 0.2);
          fr.spark(sx, sy, 18, PAL.gold, sa);
          fr.text(st, sx, sy + 48, { font: fHead, size: 26, color: PAL.gold, a: sa });
        });

        drawSolarEngine(fr, 1540, 610, 64, 1.0, t, 0.95);
        fr.text(L.flyEngine, 1390, 610, { font: fBody, size: 24, color: PAL.emerald, align: 'r' });
      });
    }

    /* B24: Loop Closure (Golden MON–SUN Weekly Plan) + Final Rule Card */
    const w24 = span('B24', 'B24', 0.2, 0.0);
    if (t >= w24.a) {
      const ka = fade(t, w24.a, DUR, 0.45, 0.65);
      const cardK = E.out3(seg(t, w24.sa + 0.3, w24.sa + 2.4));
      fr.g({ a: ka }, () => {
        fr.g({ a: 0.26 }, () => {
          const px = 310, py = 220, pw = 1300, ph = 490;
          fr.rect(px, py, pw, ph, { r: 22, fill: PAL.card, color: PAL.gold, w: 1.5 });
          const colW = (pw - 80) / 7;
          L.hookDays.forEach((day, i) => {
            const dx = px + 40 + i * colW + colW / 2;
            fr.rect(dx - colW * 0.38, py + 95, colW * 0.76, 300, { r: 12, fill: PAL.cardHi, color: PAL.gold, w: 1.5 });
            fr.text(day, dx, py + 135, { font: fMono, size: 22, color: PAL.gold });
            drawStar(fr, dx, py + 245, 22, PAL.emerald, 1, 10);
          });
        });

        const pulse = mix(PAL.gold, PAL.ice, 0.35 + 0.35 * Math.sin((t * Math.PI) / BEAT));
        K.ruleCard(fr, W / 2, 470, 1480, 280, L.endTitle, L.endSub, {
          tag: L.endTag,
          bg: '#091020',
          border: pulse,
          titleColor: PAL.gold,
          titleSize: LANG === 'en' ? 38 : 42,
          a: cardK,
        });
      });
    }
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

      if (t <= bt('B04').b + 0.4) drawActOneHook(fr, t);
      if (t >= bt('B05').a - 0.4 && t <= bt('B09').b + 0.4) drawActTwoTrap(fr, t);
      if (t >= bt('B10').a - 0.4 && t <= bt('B15').b + 0.4) drawActThreeChicago(fr, t);
      if (t >= bt('B16').a - 0.4 && t <= bt('B20').b + 0.4) drawActFourTools(fr, t);
      if (t >= bt('B21').a - 0.4) drawActFiveHealing(fr, t);

      /* Timeline-locked Event SFX (automatically matches both ZH & EN durations) */
      fr.sfx(0.4, 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bt('B01').a + (bt('B01').b - bt('B01').a) * 0.6, 'tock', { pitch: 0, gain: 0.6 });
      fr.sfx(bt('B03').a + 0.8, 'thud', { gain: 0.72 });
      fr.sfx(bt('B04').a, 'bloom', { root: 2, gain: 0.82 });
      fr.sfx(bt('B05').a + (bt('B05').b - bt('B05').a) * 0.62, 'thud', { gain: 0.65 });
      fr.sfx(bt('B08').a, 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bt('B09').a + (bt('B09').b - bt('B09').a) * 0.66, 'thud', { gain: 0.7 });
      fr.sfx(bt('B10').a, 'bloom', { root: 1, gain: 0.75 });
      fr.sfx(bt('B12').a, 'tick', { pitch: 0, gain: 0.55 });
      fr.sfx(bt('B13').a, 'shimmer', { gain: 0.75 });
      fr.sfx(bt('B14').a, 'rise', { gain: 0.65 });
      fr.sfx(bt('B15').a, 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bt('B16').a, 'tock', { pitch: 1, gain: 0.6 });
      fr.sfx(bt('B16').a + 2.0, 'shimmer', { gain: 0.75 });
      fr.sfx(bt('B17').a + 1.5, 'shimmer', { gain: 0.75 });
      fr.sfx(bt('B18').a, 'tick', { pitch: 2, gain: 0.65 });
      fr.sfx(bt('B19').a + 1.0, 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bt('B20').a, 'shimmer', { gain: 0.75 });
      fr.sfx(bt('B21').a, 'soft', { gain: 0.7 });
      fr.sfx(bt('B22').a, 'shimmer', { gain: 0.75 });
      fr.sfx(bt('B23').a, 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bt('B24').a, 'bloom', { root: 2, gain: 0.85 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
