/* 《幸存者偏差：为什么装甲要加在没有弹孔的地方？》
 * Survivorship Bias: Why Armor Belongs Where There Are No Bullet Holes
 *
 * Duration: 144.55s (68 bars @ 112.9 BPM, 1 beat = 0.53144s, 1 bar = 2.12578s)
 * Language switch: ?lang=zh (default) or ?lang=en
 * All historical dates, SRG numbers (1.11/1.55/1.73/1.80), and Malkiel 1995 (17.09% vs 15.69%)
 * are verified real-world research facts.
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
  const DUR = +(68 * BAR).toFixed(2); // 144.55s
  const bT = bar => bar * BAR;

  const I18N = {
    zh: {
      watermark: '@VibeKnowledge · 112.9 BPM',
      titleLa: 'COLUMBIA UNIVERSITY · SRG 1943',
      titleZh: '幸存者偏差',
      titleTag: '为什么装甲要加在没有弹孔的地方？',
      titleSize: 168,
      titleTrack: 22,
      weightTitle: '1943 年的重量两难',
      weightLeft: '整架包满钢板',
      weightLeftBadge: '全机钢甲 · 过重无法起飞',
      weightLeftSub: '过重 · 无法起飞或载弹',
      weightRight: '仅加固一处关键部位',
      weightRightSub: '必须找出最致命的弱点',
      zoneWing: '机翼与其余部位 · 1.80 孔/平方英尺',
      zoneEngine: '四个发动机 · 仅 1.11 孔/平方英尺',
      initialPlan: '军官直觉：把有限的钢板加在弹孔最多的机身与机翼',
      stampReject: '否定',
      waldHeader: '1943 年返航轰炸机每平方英尺实测弹孔数（哥伦比亚大学 SRG）',
      unitSqFt: '孔 / 平方英尺',
      rows: [
        { name: '发动机', val: 1.11, highlight: true, note: '弹孔最少 · 沃德建议加固此处' },
        { name: '燃油系统', val: 1.55, highlight: false, note: '' },
        { name: '机身', val: 1.73, highlight: false, note: '' },
        { name: '其余部位', val: 1.80, highlight: false, note: '弹孔最多 · 军方原想加固此处' },
      ],
      proofTitle: '逐步推演：为什么“1.11”反而是最致命的部位？（10 架出击示意）',
      proofStep1: '① 假设高射炮均匀命中：7 架打中机翼/机身，3 架打中发动机',
      proofStep2: '② 飞回机场 vs 坠海消失：中发动机者无法进入统计表',
      proofStep3: '③ 只数“活下来的 7 架”：发动机当然几乎没有弹孔',
      wingHitTag: '机翼/机身中弹 (7架)',
      engHitTag: '发动机中弹 (3架)',
      hangarTitle: '飞回基地 · 进入修理厂统计（7 架）',
      seaTitle: '坠毁失联 · 从数据中消失（3 架）',
      surveyResult: '幸存者表格里：机身弹孔累累 · 发动机几乎空白',
      archTitle: '一段差点被销毁的绝密数学备忘录',
      archEvents: [
        { yr: '1938', desc: '奥地利数学家亚伯拉罕·沃德逃离纳粹赴美，任教哥伦比亚大学' },
        { yr: '1943', desc: '加入统计研究组（SRG），提交返航战机易损性评估报告' },
        { yr: '1980', desc: '美国海军分析中心将报告解密重印（编号 CRC-432）' },
        { yr: '1984', desc: 'Mangel & Samaniego 在《美国统计学会期刊》发表，定理广为人知' },
      ],
      finHeader: '华尔街的同一陷阱：1982–1991 美国股票共同基金真实回报',
      finLeftTitle: '只统计存活下来的基金',
      finLeftVal: '17.09%',
      finLeftSub: '看起来跑赢大盘 · 失败者已被剔除',
      finRightTitle: '计入清盘与合并消失的基金',
      finRightVal: '15.69%',
      finRightSub: '真实年化少 1.40% · 被过滤掉的失败收益',
      finCite: '数据来源：Burton G. Malkiel, Journal of Finance (1995)',
      armorTag: '金色装甲锁定四台发动机 · 1943 SRG 方案',
      endTag: '学术文献归档 · VERIFIED SOURCES',
      endTitle: '看不见的空白，往往才是全部真相的一半',
      endSub: 'Wald (1943) SRG / CRC-432 (1980) · Mangel & Samaniego, JASA (1984) · Malkiel (1995)',
      chapters: [
        { t: 0,      year: '1943', place: '欧洲战区 · 空军基地', src: null },
        { t: bT(12), year: '1943', place: '纽约 · 哥伦比亚大学 统计研究组', src: { la: 'Plane Vulnerability Based on Survivors', zh: '《基于幸存损伤评估战机易损性》', by: 'Abraham Wald · SRG Memo · 1943' } },
        { t: bT(40), year: '1980', place: '美国海军分析中心 · 机密解密', src: { la: 'CNA Research Contribution 432', zh: '《沃德战机存活研究》', by: 'Mangel & Samaniego, JASA · 1984' } },
        { t: bT(48), year: '1995', place: '普林斯顿 · 金融学杂志', src: { la: 'Returns from Equity Mutual Funds', zh: '《1971–1991 股票基金真实回报》', by: 'Burton G. Malkiel · JoF · 1995' } },
      ],
      sealChars: ['文', '献'],
      subs: [
        { a: 0.5,      b: bT(2) - 0.1,  zh: '1943 年，盟军轰炸机在欧洲战区损失惨重。' },
        { a: bT(2),    b: bT(4) - 0.1,  zh: '装甲钢板太重，整架包满就飞不动——只能加固{最危险}的部位。' },
        { a: bT(4),    b: bT(6) - 0.1,  zh: '地勤人员把所有飞回基地的战机，逐一标出了弹孔位置。' },
        { a: bT(6),    b: bT(7.85),     zh: '机翼和机身密密麻麻，只有四个{!发动机}干净得反常。' },
        { a: bT(12.2), b: bT(14.5),     zh: '哥伦比亚统计研究组的实测显示：机身每平方英尺多达 {1.73} 个弹孔。' },
        { a: bT(14.6), b: bT(16.6),     zh: '而发动机区域，每平方英尺平均只有 {!1.11} 个。' },
        { a: bT(16.8), b: bT(18.6),     zh: '军官的直觉顺理成章：哪里弹孔多，就加固哪里。' },
        { a: bT(18.7), b: bT(20.1),     zh: '但数学家亚伯拉罕·沃德，却当场{喊停}。' },
        { a: bT(20.3), b: bT(22.4),     zh: '沃德问：高射炮在天上，会特意绕开发动机吗？{不会}。' },
        { a: bT(22.5), b: bT(25.0),     zh: '假设 10 架轰炸机出击，炮火其实是{均匀}打在全身的。' },
        { a: bT(25.2), b: bT(27.8),     zh: '区别在于：打中机翼的 7 架飞回了基地，被记进了表格。' },
        { a: bT(28.0), b: bT(31.0),     zh: '而打中发动机的 3 架直接{!坠入海底}——它们从表格里消失了。' },
        { a: bT(31.2), b: bT(34.5),     zh: '当你只统计“活下来的 7 架”，发动机自然显得几乎没中弹。' },
        { a: bT(34.7), b: bT(37.5),     zh: '弹孔少，不是敌人打不中；是中了那一枪的，{!根本飞不回来}。' },
        { a: bT(37.7), b: bT(39.8),     zh: '所以装甲必须加在“没有弹孔”的{发动机}上。' },
        { a: bT(40.3), b: bT(44.0),     zh: '1938 年逃离纳粹赴美的沃德，在 1943 年写下了这份绝密备忘录。' },
        { a: bT(44.2), b: bT(47.8),     zh: '直到 1980 年解密、1984 年学术发表，它才以“{幸存者偏差}”闻名。' },
        { a: bT(48.3), b: bT(51.5),     zh: '金融市场也在天天重演：1995 年经济学家马尔基尔统计了十年基金数据。' },
        { a: bT(51.7), b: bT(54.2),     zh: '只算活下来的基金，年均回报高达 {17.09%}；' },
        { a: bT(54.3), b: bT(56.0),     zh: '算上倒闭清盘的基金，真实回报立刻跌到 {!15.69%}。' },
        { a: bT(56.3), b: bT(59.8),     zh: '从二战机库到华尔街榜单，陷阱永远一模一样：' },
        { a: bT(60.0), b: bT(63.4),     zh: '你看见的全部数据，都只是穿过过滤网的{幸存者}。' },
        { a: bT(63.6), b: bT(67.5),     zh: '真正的答案，往往藏在看不见的{空白处}。', big: 1 },
      ],
    },
    en: {
      watermark: '@VibeKnowledge · 112.9 BPM',
      titleLa: 'COLUMBIA UNIVERSITY · SRG 1943',
      titleZh: 'SURVIVORSHIP BIAS',
      titleTag: 'WHY ARMOR BELONGS WHERE THERE ARE NO BULLET HOLES',
      titleSize: 112,
      titleTrack: 8,
      weightTitle: 'THE 1943 WEIGHT DILEMMA',
      weightLeft: 'ARMOR THE ENTIRE PLANE',
      weightLeftBadge: '100% STEEL = TOO HEAVY',
      weightLeftSub: 'Too heavy to fly or carry bombs',
      weightRight: 'ARMOR ONE CRITICAL ZONE',
      weightRightSub: 'Find where hits are most lethal',
      zoneWing: 'WINGS & FRAME · 1.80 / sq ft',
      zoneEngine: '4 ENGINES · ONLY 1.11 / sq ft',
      initialPlan: 'ARMY INSTINCT: ARMOR THE MOST-HIT FUSELAGE & WINGS',
      stampReject: 'NO',
      waldHeader: '1943 RETURNING BOMBER HIT DENSITY (COLUMBIA SRG)',
      unitSqFt: 'holes / sq ft',
      rows: [
        { name: 'Engine', val: 1.11, highlight: true, note: 'LOWEST · WALD ARMORED HERE' },
        { name: 'Fuel System', val: 1.55, highlight: false, note: '' },
        { name: 'Fuselage', val: 1.73, highlight: false, note: '' },
        { name: 'Rest of Plane', val: 1.80, highlight: false, note: 'HIGHEST · ARMY FIRST PICK' },
      ],
      proofTitle: 'STEP-BY-STEP PROOF: WHY 1.11 WAS ACTUALLY THE MOST LETHAL (10-PLANE MODEL)',
      proofStep1: '1. Flak hits evenly: 7 planes hit in wings/body, 3 hit in engines',
      proofStep2: '2. Return vs Crash: Engine-hit planes vanish from the logbook',
      proofStep3: '3. Count only the 7 survivors: Engines look suspiciously clean',
      wingHitTag: 'WING / BODY HIT (7)',
      engHitTag: 'ENGINE HIT (3)',
      hangarTitle: 'RETURNED TO BASE · 7 PLANES (SURVEYED)',
      seaTitle: 'LOST AT SEA · 3 PLANES (ERASED)',
      surveyResult: 'SURVIVOR LOG: HEAVY WING HOLES · NEAR-EMPTY ENGINES',
      archTitle: 'A CLASSIFIED WARTIME MEMO DECLASSIFIED DECADES LATER',
      archEvents: [
        { yr: '1938', desc: 'Austrian mathematician Abraham Wald flees Nazi rule to Columbia University' },
        { yr: '1943', desc: 'Joins Statistical Research Group (SRG) and writes plane vulnerability memo' },
        { yr: '1980', desc: 'Center for Naval Analyses declassifies and reprints memo as CRC-432' },
        { yr: '1984', desc: 'Mangel & Samaniego publish analysis in JASA, popularizing Survivorship Bias' },
      ],
      finHeader: 'WALL STREET PROOF: US EQUITY MUTUAL FUNDS (1982–1991)',
      finLeftTitle: 'SURVIVING FUNDS ONLY',
      finLeftVal: '17.09%',
      finLeftSub: 'Closed & failed funds erased from the list',
      finRightTitle: 'ALL FUNDS (INCLUDING FAILED)',
      finRightVal: '15.69%',
      finRightSub: '1.40% / yr phantom boost from survivorship bias',
      finCite: 'Source: Burton G. Malkiel, The Journal of Finance (1995)',
      armorTag: 'GOLDEN ARMOR LOCKED ON ALL 4 ENGINES · 1943 SRG',
      endTag: 'VERIFIED ACADEMIC SOURCES',
      endTitle: 'THE MISSING DATA DECIDES THE TRUTH',
      endSub: 'Wald (1943) SRG / CRC-432 (1980) · Mangel & Samaniego, JASA (1984) · Malkiel (1995)',
      chapters: [
        { t: 0,      year: '1943', place: 'EUROPEAN THEATER · AIRBASE', src: null },
        { t: bT(12), year: '1943', place: 'NEW YORK · COLUMBIA SRG', src: { la: 'Plane Vulnerability Based on Survivors', zh: 'SRG Classified Memo (CRC-432)', by: 'Abraham Wald · Columbia · 1943' } },
        { t: bT(40), year: '1980', place: 'CENTER FOR NAVAL ANALYSES', src: { la: 'J. of the Am. Statistical Assoc.', zh: "Wald's Aircraft Survivability", by: 'Mangel & Samaniego · 1984' } },
        { t: bT(48), year: '1995', place: 'PRINCETON · JOURNAL OF FINANCE', src: { la: 'Equity Mutual Funds 1971–1991', zh: 'Mutual Fund Survivorship Bias', by: 'Burton G. Malkiel · JoF · 1995' } },
      ],
      sealChars: ['S', 'R', 'G'],
      subs: [
        { a: 0.5,      b: bT(2) - 0.1,  zh: 'In 1943, Allied bombers suffered heavy losses over Europe.' },
        { a: bT(2),    b: bT(4) - 0.1,  zh: 'Steel armor is heavy—cover the whole plane and it {cannot fly}.' },
        { a: bT(4),    b: bT(6) - 0.1,  zh: 'Engineers mapped every bullet hole on the planes that flew home.' },
        { a: bT(6),    b: bT(7.85),     zh: 'Wings and bodies were riddled; only the {!engines} looked clean.' },
        { a: bT(12.2), b: bT(14.5),     zh: 'Columbia SRG data showed {1.73} hits per sq ft on the fuselage.' },
        { a: bT(14.6), b: bT(16.6),     zh: 'Yet on the engines, they counted only {!1.11} hits per sq ft.' },
        { a: bT(16.8), b: bT(18.6),     zh: 'Officers wanted to reinforce where the holes clustered most.' },
        { a: bT(18.7), b: bT(20.1),     zh: 'Mathematician Abraham Wald ordered them to {stop}.' },
        { a: bT(20.3), b: bT(22.4),     zh: 'Wald asked: does enemy flak politely dodge the engines? {No}.' },
        { a: bT(22.5), b: bT(25.0),     zh: 'Imagine 10 bombers flying out, taking flak {evenly} everywhere.' },
        { a: bT(25.2), b: bT(27.8),     zh: 'The 7 planes hit in the wings limped home—and entered the log.' },
        { a: bT(28.0), b: bT(31.0),     zh: 'The 3 hit in the engines {!crashed at sea}—vanishing from the table.' },
        { a: bT(31.2), b: bT(34.5),     zh: 'Count only the 7 survivors, and engines look strangely untouched.' },
        { a: bT(34.7), b: bT(37.5),     zh: 'Fewer holes meant one thing: {!engine hits rarely fly home}.' },
        { a: bT(37.7), b: bT(39.8),     zh: 'So the armor belonged on the {engines}, where holes were missing.' },
        { a: bT(40.3), b: bT(44.0),     zh: 'Wald, who fled Nazi Austria in 1938, wrote this secret memo in 1943.' },
        { a: bT(44.2), b: bT(47.8),     zh: 'Declassified in 1980, it became the classic proof of {Survivorship Bias}.' },
        { a: bT(48.3), b: bT(51.5),     zh: 'Finance repeats the trap: Burton Malkiel tracked US equity funds (1982–1991).' },
        { a: bT(51.7), b: bT(54.2),     zh: 'Surviving funds averaged {17.09%} a year—' },
        { a: bT(54.3), b: bT(56.0),     zh: 'add back failed funds, and the true return drops to {!15.69%}.' },
        { a: bT(56.3), b: bT(59.8),     zh: 'From a 1943 airbase to Wall Street rankings, the rule holds:' },
        { a: bT(60.0), b: bT(63.4),     zh: 'Everything you see has already passed an invisible {filter}.' },
        { a: bT(63.6), b: bT(67.5),     zh: 'Look for the data that {never reached the table}.', big: 1 },
      ],
    },
  };

  const L = I18N[LANG];

  /* Bolder +10% English subtitles (`lorab` italic 600, 44px) */
  function drawSubtitles(fr, t) {
    const pal = K.PAL.gilt;
    const baseSize = LANG === 'en' ? 43 : 48;
    const bigSize = LANG === 'en' ? 50 : 62;
    for (const s of L.subs) {
      if (t < s.a || t > s.b) continue;
      const cs = K.parseMark(s.zh), str = cs.map(c => c.ch).join('');
      const size = s.big ? bigSize : baseSize;
      const track = LANG === 'en' ? 0.5 : size * 0.08;
      const y = 928;
      const n = Math.max(1, cs.length), stg = Math.min(LANG === 'en' ? 0.015 : 0.05, 0.72 / n);
      const out = 1 - ss(t, s.b - 0.35, s.b);
      const baseCol = s.tone === 'gold' ? pal.gold : pal.ink;
      fr.chars(str, W / 2, y, {
        font: LANG === 'en' ? 'lorab' : 'serif',
        size, track, color: baseCol, shadow: 0.92, shadowBlur: 18, shadowY: 2,
      }, i => {
        const k = seg(t, s.a + i * stg, s.a + i * stg + 0.26), tone = cs[i].tone;
        return {
          a: smooth(k) * out,
          blur: (1 - k) * 6 + (1 - out) * 5,
          color: tone === 'red' ? pal.red : tone === 'gold' ? pal.gold : baseCol,
        };
      });
    }
  }

  const HITS = (() => {
    const r = VK.rng(1943);
    const pts = [];
    for (let i = 0; i < 34; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const wx = side * (95 + r() * 225);
      const wy = -28 + (Math.abs(wx) - 95) * 0.16 + (r() - 0.5) * 44;
      pts.push({ x: wx, y: wy, beat: 8.0 + (i / 34) * 6.5, zone: 'wing' });
    }
    for (let i = 0; i < 22; i++) {
      const fx = (r() - 0.5) * 34;
      const fy = -165 + r() * 340;
      pts.push({ x: fx, y: fy, beat: 8.5 + (i / 22) * 6.0, zone: 'body' });
    }
    for (let i = 0; i < 10; i++) {
      const tx = (r() - 0.5) * 180;
      const ty = 175 + (r() - 0.5) * 28;
      pts.push({ x: tx, y: ty, beat: 10.0 + (i / 10) * 4.5, zone: 'wing' });
    }
    return pts;
  })();

  const ENGINES = [[-195, -42], [-105, -52], [105, -52], [195, -42]];

  function drawBomber(fr, cx, cy, scale, t, opts = {}) {
    fr.g({ at: [cx, cy], s: scale, a: opts.a == null ? 1 : opts.a }, () => {
      fr.glow(0, 0, 390, '#6B4A1C', 0.16);
      fr.circle(0, 0, 290, { color: '#DDBD74', w: 1, dash: [4, 10], a: 0.16 });
      fr.circle(0, 0, 210, { color: '#DDBD74', w: 1, a: 0.10 });

      const wingFill = fr.grad(-360, 0, 360, 0, [[0, '#1A140D'], [0.5, '#2C2217'], [1, '#1A140D']]);
      fr.poly([
        [-28, -90], [-360, -2], [-356, 36], [-28, 12],
        [28, 12], [356, 36], [360, -2], [28, -90],
      ], { close: true, fill: wingFill, color: '#B98A3E', w: 2 });

      fr.poly([
        [-14, 148], [-115, 188], [-110, 212], [-10, 198],
        [10, 198], [110, 212], [115, 188], [14, 148],
      ], { close: true, fill: '#211A12', color: '#B98A3E', w: 1.8 });

      const bodyFill = fr.grad(-32, 0, 32, 0, [[0, '#1C160F'], [0.5, '#3A2D1E'], [1, '#1C160F']]);
      fr.poly([
        [0, -225], [22, -195], [30, -110], [28, 30], [18, 170], [7, 222],
        [-7, 222], [-18, 170], [-28, 30], [-30, -110], [-22, -195],
      ], { close: true, fill: bodyFill, color: '#DDBD74', w: 2.2 });

      fr.ellipse(0, -160, 14, 22, { fill: '#DDBD74', fa: 0.25, color: '#F4E0B7', w: 1.2 });
      fr.line(0, -210, 0, 210, { color: '#DDBD74', w: 1, a: 0.22 });

      ENGINES.forEach(([ex, ey], idx) => {
        fr.rect(ex - 14, ey - 32, 28, 56, { r: 8, fill: '#17110B', color: '#DDBD74', w: 1.8 });
        fr.line(ex - 26, ey - 36, ex + 26, ey - 36, { color: '#F4E0B7', w: 2.2, a: 0.68 + 0.28 * Math.sin(t * 25 + idx) });
        fr.glow(ex, ey - 36, 22, '#F4E0B7', 0.18);
        if (opts.armor > 0) {
          const k = E.outBack(clamp((opts.armor - idx * 0.18) / 0.35));
          if (k > 0.01) {
            const shieldPulse = opts.armor >= 1 ? (0.5 + 0.5 * Math.sin(t * Math.PI / BEAT + idx * 0.4)) : 0;
            fr.g({ at: [ex, ey], s: 1.25 - 0.25 * clamp(k), a: clamp(k) }, () => {
              fr.rect(-21, -39, 42, 70, {
                r: 10, fill: '#F4E0B7', fa: 0.24 + 0.16 * shieldPulse,
                color: mix('#DDBD74', '#FFF5D6', shieldPulse), w: 2.8 + 0.8 * shieldPulse,
                glow: 14 + 12 * shieldPulse, glowColor: '#DDBD74',
              });
            });
          }
        }
      });

      if (opts.hits > 0) {
        const beatNow = opts.forceHits ? 999 : t / BEAT;
        HITS.forEach(h => {
          const appear = ss(beatNow, h.beat, h.beat + 0.4);
          if (appear <= 0) return;
          const a = appear * opts.hits * (opts.dimHits == null ? 1 : opts.dimHits);
          if (a <= 0.01) return;
          fr.glow(h.x, h.y, 14, '#D9583C', 0.36 * a);
          fr.circle(h.x, h.y, 3.8, { fill: '#FC593F', a });
        });
      }

      if (opts.highlightRed > 0) {
        fr.rect(-340, -68, 680, 128, { r: 18, color: '#D9583C', w: 2.5, dash: [10, 8], a: opts.highlightRed * 0.8 });
        fr.rect(-42, -195, 84, 390, { r: 18, color: '#D9583C', w: 2.5, dash: [10, 8], a: opts.highlightRed * 0.8 });
      }
      if (opts.highlightClean > 0) {
        ENGINES.forEach(([ex, ey]) => {
          fr.circle(ex, ey - 4, 36, { color: '#F4E0B7', w: 2, a: opts.highlightClean * 0.85, glow: 12, glowColor: '#DDBD74' });
        });
      }
      if (opts.labels > 0) {
        fr.line(-240, 26, -370, 92, { color: '#D9583C', w: 1.5, a: opts.labels });
        fr.text(L.zoneWing, -380, 98, { font: LANG === 'en' ? 'mono' : 'sansm', size: 18, color: '#D9583C', align: 'r', a: opts.labels });
        fr.line(195, -42, 375, -108, { color: '#F4E0B7', w: 1.5, a: opts.labels });
        fr.text(L.zoneEngine, 385, -112, { font: LANG === 'en' ? 'mono' : 'sansm', size: 18, color: '#F4E0B7', align: 'l', a: opts.labels });
      }
    });
  }

  /* Act I Weight Dilemma (Bars 0 - 4, 0 - 8.50s) */
  function drawWeightDilemma(fr, t, a) {
    if (a <= 0.01) return;
    const tilt = ss(t, bT(1.8), bT(3.5));
    fr.g({ a }, () => {
      fr.text(L.weightTitle, W / 2, 218, { font: LANG === 'en' ? 'mono' : 'serifm', size: 34, track: 3, color: '#E8E3D9' });
      // Left: Overloaded full armor plane sinking
      fr.g({ at: [520, 485 + tilt * 65], rot: -0.06 * tilt }, () => {
        fr.rect(-310, -155, 620, 310, { r: 18, fill: '#170B09', fa: 0.85, color: '#D9583C', a: 0.55, w: 1.6 });
        fr.text(L.weightLeft, 0, -76, { font: LANG === 'en' ? 'mono' : 'serif', size: 32, color: '#D9583C' });
        fr.rect(-195, -22, 390, 50, { r: 8, fill: '#D9583C', fa: 0.25, color: '#D9583C', w: 2 });
        fr.text(L.weightLeftBadge, 0, 4, { font: LANG === 'en' ? 'mono' : 'sansm', size: 21, color: '#FCA5A5' });
        fr.text(L.weightLeftSub, 0, 90, { font: LANG === 'en' ? 'sansr' : 'serifr', size: 24, color: '#94908B' });
      });
      // Right: Selective armor floating level
      fr.g({ at: [1400, 485 - tilt * 18] }, () => {
        fr.rect(-310, -155, 620, 310, { r: 18, fill: '#151009', fa: 0.85, color: '#DDBD74', a: 0.65, w: 1.8 });
        fr.text(L.weightRight, 0, -76, { font: LANG === 'en' ? 'mono' : 'serif', size: 32, color: '#F4E0B7' });
        fr.rect(-180, -22, 115, 50, { r: 8, fill: '#F4E0B7', fa: 0.35, color: '#F4E0B7', w: 2, glow: 10, glowColor: '#DDBD74' });
        fr.rect(-55, -22, 235, 50, { r: 8, color: '#5D5D5F', w: 1.2, dash: [6, 6] });
        fr.text(L.weightRightSub, 0, 90, { font: LANG === 'en' ? 'sansr' : 'serifr', size: 24, color: '#DDBD74' });
      });
    });
  }

  /* Act II: Wald 1943 Data Table & Generals' Trap (Bars 12 - 19, 25.51 - 42.52s) */
  function drawWaldData(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(12);
    const trapPhase = ss(t, bT(16.0), bT(16.8));
    fr.g({ a }, () => {
      fr.text(L.waldHeader, W / 2, 228, { font: LANG === 'en' ? 'mono' : 'serifm', size: 31, track: 2, color: '#E8E3D9' });
      const x0 = 280, maxBar = 360, yStart = 330, rowH = 114;
      L.rows.forEach((row, i) => {
        const k = E.out3(seg(lt, i * BEAT * 1.1, i * BEAT * 1.1 + 0.65));
        const y = yStart + i * rowH;
        const barW = (row.val / 2.0) * maxBar * k;
        const col = row.highlight ? '#F4E0B7' : '#D9583C';
        const pulse = row.highlight ? (0.5 + 0.5 * Math.sin(Math.max(0, lt - 2.2) * (Math.PI / BEAT))) : 0;
        const redPulse = (!row.highlight && i >= 2 && trapPhase > 0) ? (0.5 + 0.5 * Math.sin(lt * (Math.PI / BEAT))) : 0;
        fr.rect(x0 - 30, y - 40, 1420, 80, {
          r: 12,
          fill: row.highlight ? '#231A0F' : (redPulse > 0 ? '#240E0C' : '#120E0A'),
          fa: 0.78 + 0.12 * Math.max(pulse, redPulse),
          color: row.highlight ? mix('#DDBD74', '#FFF5D6', pulse * 0.65) : (redPulse > 0 ? '#D9583C' : '#44372B'),
          w: row.highlight ? (2 + pulse * 1.2) : (redPulse > 0 ? 2 : 1),
        });
        fr.text(row.name, x0, y, { font: LANG === 'en' ? 'sansm' : 'serifm', size: 29, color: row.highlight ? '#F4E0B7' : '#E8E3D9', align: 'l' });
        fr.rect(x0 + 275, y - 13, Math.max(8, barW), 26, { r: 6, fill: col, glow: row.highlight ? (12 + 10 * pulse) : 6, glowColor: col });
        if (row.highlight && lt > 2.2) {
          const scanX = x0 + 275 + ((lt - 2.2) * 140 % Math.max(40, barW));
          fr.glow(scanX, y, 36, '#FFF5D6', 0.45 * ss(lt, 2.2, 2.8));
        }
        fr.text(`${row.val.toFixed(2)} ${L.unitSqFt}`, x0 + 295 + barW, y, {
          font: 'mono', size: 24, color: col, align: 'l', a: k,
        });
        if (row.note) {
          fr.text(row.note, x0 + 1360, y, { font: LANG === 'en' ? 'mono' : 'sansr', size: 21, color: row.highlight ? '#F4E0B7' : '#FCA5A5', align: 'r', a: k });
        }
      });

      /* Seal REJECTED stamped cleanly across the 1.80 red bar at Bar 18.8 */
      const sealK = E.outBack(seg(t, bT(18.7), bT(19.0)));
      if (sealK > 0.01) {
        K.seal(fr, 740, 650, 54, [L.stampReject], clamp(sealK), { rot: -0.16, s: 1.4 - 0.4 * clamp(sealK) });
      }
    });
  }

  /* Tiny plane icon for 10-plane proof */
  function miniPlane(fr, px, py, col, a, scale = 1.6, rot = 0) {
    if (a <= 0.01) return;
    fr.g({ at: [px, py], s: scale, rot, a }, () => {
      fr.poly([[0, -13], [15, 2], [4, 2], [4, 11], [9, 15], [-9, 15], [-4, 11], [-4, 2], [-15, 2]], {
        close: true, fill: col,
      });
    });
  }

  /* Act III: Step-by-Step 10-Plane Proof (Bars 20 - 39, 42.52 - 85.03s) */
  function drawTenPlaneProof(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(20);
    // Sub-phases:
    // 0..10.6s  (Bars 20..24): All 10 bombers in sky, flak hits evenly (7 wing, 3 engine)
    // 10.6..23.4s (Bars 25..30): Split! 7 fly left to hangar, 3 crash right into ocean & fade from table
    // 23.4..42.5s (Bars 31..39): Highlight survivors-only math! Show why engine looks 1.11
    const split = E.io3(seg(t, bT(25), bT(27.5)));
    const phase3 = ss(t, bT(31), bT(32.2));
    const stepLabel = t < bT(25) ? L.proofStep1 : (t < bT(31) ? L.proofStep2 : L.proofStep3);

    fr.g({ a }, () => {
      fr.text(L.proofTitle, W / 2, 214, { font: LANG === 'en' ? 'mono' : 'serifm', size: 29, track: 2, color: '#E8E3D9' });
      fr.text(stepLabel, W / 2, 266, { font: LANG === 'en' ? 'sansm' : 'serif', size: 30, color: '#F4E0B7' });

      /* Left & Right containers appear during split */
      const boxA = ss(t, bT(24.6), bT(25.6));
      if (boxA > 0.01) {
        fr.rect(170, 315, 760, 445, { r: 18, fill: '#14100B', fa: 0.82, color: '#DDBD74', a: 0.55 * boxA, w: 1.6 });
        fr.text(L.hangarTitle, 550, 355, { font: LANG === 'en' ? 'mono' : 'sansm', size: 25, color: '#DDBD74', a: boxA });

        fr.rect(990, 315, 760, 445, { r: 18, fill: '#160908', fa: 0.82, color: '#D9583C', a: 0.55 * boxA, w: 1.6 });
        fr.text(L.seaTitle, 1370, 355, { font: LANG === 'en' ? 'mono' : 'sansm', size: 25, color: '#D9583C', a: boxA });
      }

      /* 10 Bombers: #1-#7 wing hits (gold survive), #8-#10 engine hits (red crash) */
      for (let i = 0; i < 10; i++) {
        const colIdx = i % 5, rowIdx = Math.floor(i / 5);
        const skyX = W / 2 + (colIdx - 2) * 230;
        const skyY = 435 + rowIdx * 175 + Math.sin(t * 1.8 + i) * 6;
        const isEngineHit = i >= 7;

        let targetX, targetY, col = '#E7C477', alpha = 1, rot = 0;
        if (!isEngineHit) {
          const lx = i % 4, ly = Math.floor(i / 4);
          targetX = 330 + lx * 145 + (ly === 1 ? 65 : 0);
          targetY = 465 + ly * 135;
        } else {
          const rx = i - 7;
          const sink = ss(t, bT(28), bT(34)) * 38;
          targetX = 1170 + rx * 190;
          targetY = 490 + sink;
          col = '#D9583C';
          alpha = 1 - 0.65 * ss(t, bT(28.5), bT(34));
          rot = split * 0.25;
        }
        const px = lerp(skyX, targetX, split);
        const py = lerp(skyY, targetY, split);
        miniPlane(fr, px, py, col, alpha, 2.2, rot);

        /* Show hit marker on each plane starting Bar 22.5 */
        const hitK = ss(t, bT(22.5) + i * 0.14, bT(22.8) + i * 0.14);
        if (hitK > 0.01 && alpha > 0.05) {
          const hx = isEngineHit ? px : px + 18;
          const hy = isEngineHit ? py - 6 : py + 4;
          fr.circle(hx, hy, 6.5, { fill: '#FC593F', a: hitK * alpha, glow: 8, glowColor: '#FC593F' });
        }
        fr.text(`#${i + 1}`, px, py + 44, { font: 'mono', size: 16, color: col, a: alpha });
      }

      /* In Phase 3 (Bars 31-39): Show the resulting Survivor Table distortion */
      if (phase3 > 0.01) {
        const pulse = 0.5 + 0.5 * Math.sin((t - bT(31)) * Math.PI / BEAT);
        fr.rect(200, 676, 1520, 68, { r: 12, fill: '#1A140C', fa: 0.92, color: '#F4E0B7', a: phase3 * (0.5 + 0.4 * pulse), w: 1.8 });
        fr.text(L.surveyResult, W / 2, 710, { font: LANG === 'en' ? 'mono' : 'serifm', size: 27, color: '#F4E0B7', a: phase3 });
      }
    });
  }

  /* Act IV-A: 1938-1984 Real Archive Timeline (Bars 40 - 47, 85.03 - 102.04s) */
  function drawArchiveTimeline(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(40);
    fr.g({ a }, () => {
      fr.text(L.archTitle, W / 2, 224, { font: LANG === 'en' ? 'mono' : 'serifm', size: 34, track: 3, color: '#E8E3D9' });
      const lineProg = ss(lt, 0.3, 4.0);
      fr.line(280, 320, 280, 320 + 420 * lineProg, { color: '#DDBD74', w: 2.2, a: 0.55 });
      const travelY = 340 + ((lt * 38) % 380);
      fr.glow(280, travelY, 44, '#F4E0B7', 0.45 * lineProg);
      L.archEvents.forEach((ev, i) => {
        const k = ss(lt, i * 2.8, i * 2.8 + 0.9);
        if (k <= 0.01) return;
        const y = 340 + i * 125;
        const pulse = 0.5 + 0.5 * Math.sin(lt * Math.PI / BEAT + i * 0.8);
        if (i >= 2) {
          fr.rect(325, y - 36, 1340, 72, {
            r: 12, fill: '#1D150B', fa: 0.45 + 0.22 * pulse,
            color: mix('#B98A3E', '#F4E0B7', pulse), w: 1.4, a: k,
          });
        }
        fr.spark(280, y, 8 + 3 * pulse, '#F4E0B7', k);
        fr.text(ev.yr, 360, y, { font: 'latinm', size: 50, color: '#F4E0B7', align: 'l', a: k });
        fr.text(ev.desc, 520, y, { font: LANG === 'en' ? 'sansr' : 'serifr', size: 28, color: '#E8E3D9', align: 'l', a: k });
      });
    });
  }

  /* Act IV-B: Malkiel 1995 Mutual Fund Proof (Bars 48 - 55, 102.04 - 119.04s) */
  function drawMalkielProof(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(48);
    const kLeft = E.out3(seg(lt, 1.5, 3.2));
    const kRight = E.out3(seg(lt, 5.2, 7.0));
    const gapPulse = 0.5 + 0.5 * Math.sin(lt * Math.PI / BEAT);
    fr.g({ a }, () => {
      fr.text(L.finHeader, W / 2, 224, { font: LANG === 'en' ? 'mono' : 'serifm', size: 31, track: 2, color: '#E8E3D9' });

      /* Left Card: Surviving Funds Only 17.09% */
      fr.rect(200, 295, 720, 415, { r: 20, fill: '#151009', fa: 0.88, color: '#DDBD74', a: 0.65, w: 1.8 });
      fr.text(L.finLeftTitle, 560, 355, { font: LANG === 'en' ? 'mono' : 'serif', size: 32, color: '#F4E0B7' });
      fr.text(L.finLeftVal, 560, 475, { font: 'latinm', size: 122, color: '#F4E0B7', glow: 14, glowColor: '#DDBD74', glowA: 0.35, a: 0.25 + 0.75 * kLeft });
      fr.rect(310, 580, 500, 20, { r: 10, fill: '#261D12' });
      fr.rect(310, 580, Math.max(12, 500 * 0.88 * kLeft), 20, { r: 10, fill: '#F4E0B7', glow: 10, glowColor: '#DDBD74' });
      fr.text(L.finLeftSub, 560, 650, { font: LANG === 'en' ? 'sansr' : 'serifr', size: 25, color: '#C4BBB1', a: ss(lt, 2.0, 3.2) });

      /* Right Card: All Funds 15.69% */
      fr.rect(1000, 295, 720, 415, { r: 20, fill: '#160B0A', fa: 0.80 + 0.14 * gapPulse, color: '#D9583C', a: 0.65 + 0.30 * gapPulse, w: 2.0 });
      fr.text(L.finRightTitle, 1360, 355, { font: LANG === 'en' ? 'mono' : 'serif', size: 32, color: '#D9583C' });
      fr.text(L.finRightVal, 1360, 475, { font: 'latinm', size: 122, color: '#D9583C', glow: 14 + 8 * gapPulse, glowColor: '#D9583C', glowA: 0.38, a: 0.2 + 0.8 * kRight });
      fr.rect(1110, 580, 500, 20, { r: 10, fill: '#281310' });
      const rightBarW = Math.max(12, 500 * 0.80 * kRight);
      fr.rect(1110, 580, rightBarW, 20, { r: 10, fill: '#D9583C', glow: 10 + 6 * gapPulse, glowColor: '#D9583C' });
      if (lt > 6.5) {
        fr.glow(1110 + ((lt - 6.5) * 110 % Math.max(40, rightBarW)), 590, 34, '#FCA5A5', 0.45 * ss(lt, 6.5, 7.2));
      }
      fr.text(L.finRightSub, 1360, 650, { font: LANG === 'en' ? 'sansr' : 'serifr', size: 25, color: '#FCA5A5', a: ss(lt, 5.8, 7.0) });

      fr.text(L.finCite, W / 2, 755, { font: 'mono', size: 20, track: 2, color: '#94908B' });
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: { root: 0, drone: 1, bpm: BPM },
    draw(fr, t) {
      const coolMod = ss(t, bT(48), bT(49)) * (1 - ss(t, bT(56), bT(57)));
      fr.look.bg = 'gilt';
      fr.look.bgo = { warm: 1 - 0.5 * coolMod, floor: 0.55, pool: 1 };
      fr.look.bloom = 0.36;
      fr.look.grain = 0.042;

      fr.text(L.watermark, 103, 24, { font: 'mono', size: 14, track: 2, color: '#94908B', align: 'l', a: 0.55 });
      K.hudYear(fr, t, L.chapters, DUR);

      /* Act I-A: Weight Dilemma (Bars 0 - 4) */
      if (t < bT(4.1)) {
        drawWeightDilemma(fr, t, fade(t, 0, bT(4.1), 0.45, 0.4));
      }

      /* Act I-B: Returning Bomber Bullet Map (Bars 4 - 8) */
      if (t >= bT(3.9) && t <= bT(8.1)) {
        const aMap = fade(t, bT(3.9), bT(8.1), 0.45, 0.35);
        drawBomber(fr, W / 2, 505, 0.96 + 0.05 * ss(t, bT(4), bT(7.8)), t, {
          a: aMap,
          hits: 1,
          highlightClean: ss(t, bT(6.0), bT(6.8)),
          labels: ss(t, bT(5.6), bT(6.6)),
        });
      }

      /* Drop A Title Card (Bars 8 - 12, 17.01 - 25.51s) */
      if (t >= bT(8) - 0.15 && t <= bT(12) + 0.2) {
        const lt = t - bT(8);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.35 * (1 - Math.abs(lt) / 0.45), '#F4E0B7');
        K.titleGilt(fr, Math.max(0, lt), {
          la: L.titleLa, zh: L.titleZh, tag: L.titleTag,
          size: L.titleSize, track: L.titleTrack,
          cy: 455, tagDy: 245,
          a: fade(t, bT(8), bT(12), 0.2, 0.55),
        });
      }

      /* Act II: Wald 1943 Data & Generals' Trap (Bars 12 - 20) */
      if (t >= bT(11.9) && t <= bT(20.1)) {
        drawWaldData(fr, t, fade(t, bT(11.9), bT(20.1), 0.4, 0.45));
      }

      /* Act III: Step-by-Step 10-Plane Mathematical Proof (Bars 20 - 40) */
      if (t >= bT(19.9) && t <= bT(40.1)) {
        drawTenPlaneProof(fr, t, fade(t, bT(19.9), bT(40.1), 0.45, 0.45));
      }

      /* Act IV-A: 1938-1984 Archive Timeline in Bridge (Bars 40 - 48) */
      if (t >= bT(39.9) && t <= bT(48.1)) {
        drawArchiveTimeline(fr, t, fade(t, bT(39.9), bT(48.1), 0.45, 0.45));
      }

      /* Act IV-B: Malkiel 1995 Mutual Fund Proof in Drop C (Bars 48 - 56) */
      if (t >= bT(47.9) && t <= bT(56.1)) {
        drawMalkielProof(fr, t, fade(t, bT(47.9), bT(56.1), 0.45, 0.45));
      }

      /* Act V: Finale Bomber Return & Golden Engine Armor (Bars 56 - 68) */
      if (t >= bT(55.9)) {
        const aEnd = fade(t, bT(55.9), DUR, 0.5, 0.8);
        const armorProg = seg(t, bT(57.2), bT(59.8));
        const endZoom = 0.96 + 0.05 * ss(t, bT(56), bT(63));
        drawBomber(fr, W / 2, 505, endZoom, t, {
          a: aEnd * (1 - 0.38 * ss(t, bT(62.8), bT(63.8))),
          hits: 1,
          forceHits: true,
          dimHits: 0.25,
          armor: armorProg,
        });
        const tagA = fade(t, bT(58.0), bT(62.8), 0.35, 0.35);
        if (tagA > 0.01) {
          fr.text(L.armorTag, W / 2, 222, { font: LANG === 'en' ? 'mono' : 'serifm', size: 27, track: 3, color: '#F4E0B7', a: tagA, glow: 10, glowColor: '#DDBD74' });
        }
        const endCardA = ss(t, bT(62.6), bT(63.6)) * (1 - ss(t, DUR - 0.8, DUR));
        if (endCardA > 0.01) {
          const borderGlow = mix('#DDBD74', '#FFF5D6', 0.35 + 0.35 * Math.sin(t * Math.PI / BEAT));
          K.ruleCard(fr, W / 2, 485, 1280, 235, L.endTitle, L.endSub, {
            tag: L.endTag,
            bg: '#0E0A05', border: borderGlow, titleColor: '#F4E0B7',
            titleSize: LANG === 'en' ? 40 : 48, a: endCardA,
          });
        }
      }

      /* Subtle unpitched beat-aligned SFX (zero pitched notes clashing with BGM) */
      fr.sfx(bT(8), 'bloom', { root: 2, gain: 0.7 });
      for (let i = 0; i < 4; i++) fr.sfx(bT(12) + i * BEAT * 1.1, 'tock', { pitch: 0, gain: 0.45 });
      fr.sfx(bT(18.7), 'stamp', { gain: 0.85 });
      fr.sfx(bT(25), 'shimmer', { gain: 0.65 });
      fr.sfx(bT(28), 'thud', { gain: 0.65 });
      fr.sfx(bT(40), 'soft', { gain: 0.7 });
      fr.sfx(bT(48), 'bloom', { root: 2, gain: 0.75 });
      for (let i = 0; i < 4; i++) fr.sfx(bT(57.2) + i * BEAT, 'tock', { pitch: 1, gain: 0.5 });
      fr.sfx(bT(62.6), 'shimmer', { gain: 0.6 });

      drawSubtitles(fr, t);
    },
  });
})();
