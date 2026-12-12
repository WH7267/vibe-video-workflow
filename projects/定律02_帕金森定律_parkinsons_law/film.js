/* 《帕金森定律》(14 大定律系列 02 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, mix, rgba } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';
  const isEn = LANG === 'en';
  const L = (zh, en) => (isEn ? en : zh);
  const BPM = 112.9;

  const PAL = {
    ink: '#F2ECE1', gold: '#E5C67E', goldHi: '#F7E7BD', goldLo: '#B38C45',
    red: '#D9583C', dim: '#BFB5A7', mute: '#8F8579', faint: '#524A42',
  };

  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.35, b: 4.10, zh: '同一份工作，给你五小时写完，给{!五天}也照样拖到第五天。', en: 'Five hours to write a report—five hours; {!five days}—it still takes five days.' },
    { id: 'B02', a: 4.35, b: 10.50, zh: '给你十分钟出门你光速出发；给两小时准备反而磨蹭到{!依然迟到}。', en: 'Ten minutes to leave, you’re on time; two hours to get ready, still {!late}.' },
    { id: 'B03', a: 10.75, b: 16.00, zh: '工作像气体，给多大容器就膨胀多大，这叫{帕金森定律}。', en: 'Work expands like gas to fill its time box: {Parkinson’s Law}.', big: 1 },
    { id: 'B04', a: 16.25, b: 21.40, zh: '每天从早忙到晚脚不沾地，晚上却发现{!正事一件没推动}。', en: 'Hustling all day, yet {!zero key tasks} moved forward.' },
    { id: 'B05', a: 21.65, b: 27.60, zh: '对比死线前一小时的超神效率，与自由周末的废柴感，{反差极其荒诞}。', en: 'Superhuman deadline speed vs. a wasted weekend—{absurd contrast}.' },
  ];

  const TL = VK.loadTimeline(LANG);
  const SUBS = VK.subsFromTimeline(TL, FALLBACK_SUBS);
  const BEAT_MAP = Object.fromEntries(SUBS.map((s, i) => [s.id || `B${String(i + 1).padStart(2, '0')}`, s]));
  const bt = id => BEAT_MAP[id] || SUBS[0];

  const LAST_BEAT_END = Math.max(0, ...SUBS.map(s => s.b), (TL && TL.total_dur) || 0);
  const CONTENT_END = LAST_BEAT_END + 3.0;
  const T = VK.snapBars(CONTENT_END, BPM, 1);
  const DUR = T.dur;

  const MARKS = [
    { t: 0,           no: '01', zh: L('气体膨胀时间', 'Work Expands') },
    { t: bt('B03').a, no: '02', zh: L('帕金森定律', "Parkinson's Law") },
    { t: bt('B04').a, no: '03', zh: L('死线超神效率', 'Deadline Rush') },
    { t: bt('B06').a, no: '04', zh: L('英国海军部数据', 'Admiralty Data') },
    { t: bt('B14').a, no: '05', zh: L('主动砍半期限', 'Halve Deadlines') },
  ];

  /* Scene 1 (B01): Same core task expanding inside 5-hour vs 5-day containers */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.3, b01.a + 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 230, W / 2, 660, { w: 1.2, color: PAL.faint });
      K.giltCoin(fr, W / 2 - 330, 420, 68, { a });
      fr.text(L('5 小时', '5 Hrs'), W / 2 - 330, 422, { font: isEn ? 'latinm' : 'serifm', size: 28, color: '#2B1D0A' });
      fr.text(L('紧凑容器 · 准时完成', 'Tight Box · Done on Time'), W / 2 - 330, 545, { font: 'serifm', size: 26, color: PAL.goldHi });

      const expandR = lerp(68, 152, k);
      fr.circle(W / 2 + 330, 420, expandR, { color: PAL.red, w: 2.5, fill: '#220B07', fa: 0.75, glow: 14, glowColor: PAL.red });
      fr.text(L('5 天', '5 Days'), W / 2 + 330, 422, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.red });
      fr.text(L('宽裕容器 · 照样拖到最后', 'Loose Box · Still Takes All 5 Days'), W / 2 + 330, 610, { font: 'serifm', size: 26, color: PAL.red, a: k });
    });
  }

  /* Scene 2 (B02): 10-minute sprint vs 2-hour stall */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = clamp(lt / 3.2, 0, 1);
    fr.g({ a }, () => {
      fr.text(L('同样是出门准备 · 两种时间容器', 'Same Routine to Leave · Two Time Boxes'), W / 2, 225, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.dim });
      K.nakedMetric(fr, W / 2 - 330, 445, '10 min', L('光速洗漱 · 准时出门', 'Fast Prep · Out On Time'), {
        color: PAL.goldHi, accent: PAL.gold, badge: L('快', '✓'), barPct: k, barColor: PAL.gold, a,
      });
      K.nakedMetric(fr, W / 2 + 330, 445, '120 min', L('刷手机纠结 · 依然迟到', 'Scrolling & Stalling · Still Late'), {
        color: PAL.red, accent: PAL.red, badge: L('拖', '!'), barPct: k * 0.35, barColor: PAL.red, a,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = "PARKINSON'S LAW";
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · TIME & EFFICIENCY',
      zh: L('帕金森定律', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 146,
      track: isEn ? 6 : 22,
      tag: L('工作像气体 · 给多大容器就膨胀多大', 'Work Expands to Fill Its Time'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, "Parkinson's Law (1958)", L('西里尔·帕金森', 'C. Northcote Parkinson'), "PARKINSON'S LAW", ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B05): Flat fake busyness vs Vertical Deadline Spike */
  function drawB04to05(fr, t, a, b04, b05) {
    const spikeK = E.out3(ss(t, b05.a + 0.2, b05.a + 1.8));
    fr.g({ a }, () => {
      fr.text(L('一周真实产出曲线 · 平时空转 vs 死线最后一小时', 'Weekly Output · Idle Days vs. Final Deadline Hour'), W / 2, 215, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });
      fr.line(340, 580, 1580, 580, { w: 1.5, color: PAL.faint });
      K.luminaBranch(fr, [
        [360, 558], [600, 550], [860, 555], [1100, 545], [1290, 535],
        [1420, lerp(535, 290, spikeK)], [1510, lerp(535, 275, spikeK)],
      ], 1, { color: PAL.goldHi, w: 3.5 });
      fr.text(L('假性忙碌 · 进度几乎贴地', 'Busywork · Flat Progress'), 760, 515, { font: 'serifr', size: isEn ? 24 : 26, color: PAL.red });
      if (spikeK > 0.35) {
        fr.text(L('死线前 1 小时效率飙升', 'Final Hour Surge'), 1390, 235, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.goldHi, a: (spikeK - 0.35) / 0.65 });
      }
    });
  }

  /* Scene 5 (B06-B13): 1958 British Admiralty Bar Chart (-68% Warships vs +78% Clerks) + Fake-Busy Fillers */
  function drawB06to13(fr, t, a, b06, b08, b09, b12) {
    const clerkK = E.out3(ss(t, b08.a, b08.a + 1.4));
    const triviaK = ss(t, b09.a, b12.a);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      K.citation(fr, 'The Economist · Admiralty Data (1914–1928)', L('英国皇家海军部统计', 'Royal Navy Admiralty Stats'), 'WORK EXPANDS TO FILL TIME', a);
      if (triviaK < 0.35) {
        fr.text(L('1958 帕金森惊人发现：军舰越来越少，坐办公室盖章的人却疯狂翻倍', '1958 Finding: Fewer Warships, Yet Office Bureaucrats Surged'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
        K.nakedMetric(fr, 610, 480, '-68%', L('一线战舰与作战水兵数量', 'Frontline Warships & Sailors'), {
          size: 118, labelSize: 28, color: PAL.dim, accent: PAL.dim, barPct: 0.32, barW: 340, barColor: PAL.dim, a,
        });
        K.nakedMetric(fr, 1310, 480, `+${Math.round(78 * clerkK)}%`, L('办公室文书行政官员暴增', 'Office Paperwork Bureaucrats'), {
          size: 118, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('胀', '+'), barPct: 0.4 + 0.6 * clerkK, barW: 340, barColor: PAL.red, a,
        });
      } else {
        fr.text(L('时间越宽松，大脑越会塞满“假性忙碌”来逃避硬核思考', 'Too Much Time Makes the Brain Pad Hours With Busywork'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.red });
        const fillers = isEn ? ['Tweaking fonts 40 min', 'Tidying desk 30 min', 'Checking group chats', 'Overthinking opening line'] : ['调字体行距 40 分钟', '收拾桌面 30 分钟', '顺手回复闲聊群', '反复纠结无关紧要开头'];
        for (let i = 0; i < 4; i++) {
          const y = 315 + i * 85;
          const bw = lerp(240, 820, 0.5 + 0.5 * Math.sin(t * 1.4 + i));
          fr.rect(W / 2 - 460, y - 26, bw, 52, { r: 8, fill: '#220C08', color: PAL.red, w: 2 });
          fr.text(fillers[i], W / 2 - 430, y, { align: 'left', font: 'serifm', size: 24, color: PAL.ink });
        }
        fr.glow(W / 2, 650, 80 + pulse * 16, PAL.red, 0.14);
        fr.text(L('核心难题进度：依然 0%', 'Core Priority Progress: Still 0%'), W / 2, 675, { font: 'serifm', size: 28, color: PAL.red });
      }
    });
  }

  /* Scene 6 (B14-B16): Compress Container + Live 25:00 Timer + Ugly First Draft */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const fixK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    const secLeft = Math.max(0, Math.round(1500 - ((t - b14.a) * 18) % 1500));
    const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
    const ssStr = String(secLeft % 60).padStart(2, '0');
    fr.g({ a }, () => {
      fr.glow(W / 2, 460, 260 + pulse * 20, PAL.gold, 0.14 * fixK);
      fr.text(L('靠打鸡血治不好注水 · 主动收紧容器才能逼出最高配置', 'Pep Talks Fail · Shrink the Box to Unlock Peak Focus'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      // Animated live 25-minute countdown ring
      fr.circle(540, 470, 145, { color: PAL.faint, w: 6 });
      fr.arc(540, 470, 145, -Math.PI / 2, -Math.PI / 2 + (secLeft / 1500) * Math.PI * 2, { color: PAL.goldHi, w: 6 });
      fr.text(`${mm}:${ssStr}`, 540, 470, { font: 'mono', size: 52, color: PAL.goldHi });
      fr.text(L('单任务 25 分钟锁定', 'Strict 25-Min Single Task'), 540, 655, { font: 'serifm', size: 26, color: PAL.dim });

      K.nakedMetric(fr, 1260, 470, L('期限直接砍半', 'Cut Deadlines 50%'), L('先写出粗糙初稿再打磨 · 越限越快', 'Ship an Ugly Draft First · Constraint Sparks Speed'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 62 : 78, labelSize: isEn ? 24 : 28, color: PAL.goldHi, accent: PAL.gold, badge: L('快', '!'), a: 0.4 + 0.6 * fixK,
      });
      if (fixK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['高', '效', '交', '付'], ['SH', 'IP']), (fixK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '帕金森定律',
      enTitle: "Parkinson's Law",
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '帕金森定律',
      exportEn: 'Parkinsons_Law',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b08 = bt('B08'), b09 = bt('B09'), b12 = bt('B12');
      const b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b06.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b06.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b14.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to05(fr, t, a4, b04, b05);
      if (a5 > 0.01) drawB06to13(fr, t, a5, b06, b08, b09, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'tock', { gain: 0.6 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.2, 'rise', { gain: 0.7 });
      fr.sfx(b08.a, 'thud', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
