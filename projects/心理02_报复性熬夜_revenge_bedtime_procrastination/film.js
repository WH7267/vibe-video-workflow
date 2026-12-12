/* 《报复性熬夜》(现代心理学系列 02 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Pure deterministic seek(t) — full-length animated documentary from 0s to end.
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '困到眼皮直打架、手机砸脸上了，为什么还{!舍不得睡}？', en: 'Your phone drops on your face—why still {!refuse to sleep}?' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '明明知道明天早起、熬夜伤身，深夜却涌起强烈{!不甘心}。', en: 'You know morning comes fast, yet midnight triggers {!stubborn refusal}.' },
    { id: 'B03', a: 10.45, b: 16.00, zh: '你舍不得的不是手机，是白天被偷走的自由——{报复性熬夜}。', en: 'You cling to stolen freedom: {Revenge Bedtime Procrastination}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('凌晨两点的不甘', '2 AM Defiance') },
    { t: bt('B03').a, no: '02', zh: L('报复性熬夜', 'Bedtime Revenge') },
    { t: bt('B04').a, no: '03', zh: L('24小时时钟被切九成', '90% Clock Claimed') },
    { t: bt('B08').a, no: '04', zh: L('心理抗拒高利贷', 'High-Interest Loan') },
    { t: bt('B13').a, no: '05', zh: L('白天夺回30分钟领地', 'Reclaim 30 Minutes') },
  ];

  /* Helper: Real 24h Clock Dial (User specifically replaced sphere/coin with true clock!) */
  function drawClock24(fr, cx, cy, R, claimedFrac, sweepK, labelMode) {
    const x = fr.x;
    fr.g({ at: [cx, cy] }, () => {
      fr.circle(0, 0, R + 12, { fill: '#120C07', color: '#524A42', w: 2 });
      // Claimed 90% red sector (Daytime belonging to others)
      const splitAng = -Math.PI / 2 + clamp(claimedFrac, 0.05, 0.96) * Math.PI * 2;
      x.save();
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, R, -Math.PI / 2, splitAng);
      x.closePath();
      x.fillStyle = rgba('#D9583C', 0.34);
      x.fill();
      x.lineWidth = 2.4;
      x.strokeStyle = rgba('#D9583C', 0.85);
      x.stroke();
      x.restore();

      // Remaining 10% golden slice (01:00–03:00 belonging purely to yourself)
      x.save();
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, R, splitAng, Math.PI * 1.5);
      x.closePath();
      x.fillStyle = rgba('#F7E7BD', 0.42);
      x.fill();
      x.lineWidth = 2.8;
      x.strokeStyle = rgba('#F7E7BD', 0.95);
      x.stroke();
      x.restore();

      // 24 tick marks around outer dial + cardinal numerals (0, 6, 12, 18)
      for (let h = 0; h < 24; h++) {
        const ang = -Math.PI / 2 + (h / 24) * Math.PI * 2;
        const inner = h % 6 === 0 ? R - 20 : R - 10;
        fr.line(Math.cos(ang) * inner, Math.sin(ang) * inner, Math.cos(ang) * R, Math.sin(ang) * R, {
          w: h % 6 === 0 ? 3 : 1.4, color: h % 6 === 0 ? PAL.goldHi : PAL.dim,
        });
      }
      if (labelMode) {
        fr.text('00:00', 0, -R - 26, { font: 'mono', size: 20, color: PAL.goldHi });
        fr.text('06:00', R + 42, 0, { font: 'mono', size: 20, color: PAL.dim });
        fr.text('12:00', 0, R + 26, { font: 'mono', size: 20, color: PAL.dim });
        fr.text('18:00', -R - 42, 0, { font: 'mono', size: 20, color: PAL.dim });
      }
      // Rotating hour & minute hands
      const handAng = -Math.PI / 2 + sweepK * Math.PI * 2;
      fr.line(0, 0, Math.cos(handAng) * (R * 0.68), Math.sin(handAng) * (R * 0.68), { w: 4, color: PAL.goldHi, glow: 10, glowColor: PAL.gold });
      fr.circle(0, 0, 8, { fill: PAL.goldHi });
    });
  }

  /* Scene 1 (B01): Giant Glowing Analog Clock Dial striking 02:15 */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      drawClock24(fr, W / 2, 402, 168, 0.90, 0.09 + t * 0.03, true);
      fr.text('02 : 15 AM', W / 2, 668, { font: 'mono', size: 46, color: PAL.goldHi, a: k });
      fr.text(L('身体求睡 · 脑子偏偏拒绝闭眼', 'Body Begs for Sleep · Mind Refuses to Quit'), W / 2, 728, { font: isEn ? 'latinm' : 'serifm', size: 30, color: PAL.red, a: k });
    });
  }

  /* Scene 2 (B02): Body Battery 15% vs Autonomy Drive 100% (Fixed Spacing) */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = E.out3(seg(lt, 0.3, 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 700, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, '15%', L('生理体能已耗尽红线', 'Physical Energy Critical'), {
        size: 114, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('困', '!'), barPct: 0.15, barW: 320, barColor: PAL.red, a,
      });
      K.nakedMetric(fr, 1380, 480, '100%', L('内心对自由的补偿渴望', 'Drive to Reclaim Freedom'), {
        size: 114, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('抢', '+'), barPct: k, barW: 320, barColor: PAL.goldHi, a,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'BEDTIME REVENGE';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · PSYCHOLOGICAL REACTANCE',
      zh: L('报复性熬夜', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 22,
      tag: L('用明天的健康 · 赎回今天被剥夺的掌控感', "Buying Tonight With Tomorrow's Health"),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Kroese et al. (2014) · Brehm (1966)', L('心理抗拒与睡前拖延', 'Kroese & Jack Brehm'), 'REVENGE PROCRASTINATION', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Real 24-Hour Clock Dial Sliced 90% Away Leaving 01:00–03:00 */
  function drawB04to07(fr, t, a, b04, b05, b06) {
    const kSlice = E.out3(ss(t, b05.a, b06.a + 1.2));
    fr.g({ a }, () => {
      fr.text(L('24 小时生命时钟分配 · 为什么只有凌晨没人管你？', '24-Hour Clock · Why Only 2 AM Belongs to You?'), W / 2, 190, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });
      drawClock24(fr, W / 2, 470, 178, lerp(0.5, 0.90, kSlice), t * 0.05, true);
      K.nakedMetric(fr, 385, 480, '90%', L('挤地铁 · 听指令 · 回复消息', 'Commute · Boss · Nonstop Replies'), { size: 112, labelSize: 26, color: PAL.red, accent: PAL.red, a });
      K.nakedMetric(fr, 1535, 480, '10%', L('01:00–03:00 无人打扰的领地', '01:00–03:00 Untouched Territory'), {
        size: 112, labelSize: 26, color: PAL.goldHi, accent: PAL.gold, a: 0.3 + 0.7 * kSlice,
      });
    });
  }

  /* Scene 5 (B08-B12): Reactance High-Interest Loan Vicious Cycle */
  function drawB08to12(fr, t, a, b08, b10, b11) {
    const loopK = ss(t, b10.a, b11.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      K.citation(fr, 'Jack Brehm (1966) · Psychological Reactance', L('心理抗拒理论', 'Psychological Reactance'), 'HIGH-INTEREST ENERGY LOAN', a);
      fr.text(L('向“明天的自己”借高利贷 → 白天失控与夜晚报复死循环', "Borrowing Energy From Tomorrow → The Vicious Control Loop"), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.red });

      // 3-node vicious loop cycle (clean ring inside triangle, zero box intersection)
      fr.circle(W / 2, 475, 138, { color: PAL.faint, w: 2, dash: [10, 8] });
      const drawNode = (x, y, txt, col) => {
        fr.rect(x - 175, y - 46, 350, 92, { r: 12, fill: '#180B08', color: col, w: 2.5 });
        fr.text(txt, x, y, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 22 : 28, color: col });
      };
      drawNode(W / 2, 275, L('白天长期被剥夺掌控感', 'Control Stripped All Day'), PAL.red);
      drawNode(W / 2 + 345, 595, L('深夜报复性刷屏夺回主权', 'Midnight Revenge Scrolling'), PAL.goldHi);
      drawNode(W / 2 - 345, 595, L('次日精力暴跌 · 白天更失控', 'Exhausted & Worse Control'), PAL.red);

      fr.glow(W / 2, 470, 80 + pulse * 20, PAL.red, 0.16 * loopK);
      fr.text(L('用明天的健康赎回今天', 'Borrowing Tomorrow'), W / 2, 470, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 20 : 22, color: PAL.goldHi, a: 0.4 + 0.6 * loopK });
    });
  }

  /* Scene 6 (B13-B16): Reclaim Untouchable 30 Minutes of Daylight Territory */
  function drawB13to16(fr, t, a, b13, b14, b15, b16) {
    const fixK = ss(t, b14.a, b15.b);
    const calmK = ss(t, b16.a, b16.a + 1.0);
    fr.g({ a }, () => {
      fr.text(L('靠早睡闹钟与骂自己治不好熬夜 · 必须在白天切出“绝对领地”', 'Alarms Won’t Fix It · Carve Untouchable Daylight Territory'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });
      // 24h Clock with vibrant daytime 30-min block lit up cleanly!
      drawClock24(fr, 620, 475, 175, 0.72, 0.75 + t * 0.02, true);
      K.nakedMetric(fr, 1360, 480, L('30 分钟', '30 Min'), L('下班后谁都别找你 · 只对自己负责', 'After Work · Unreachable · Yours Alone'), {
        size: 108, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('赢', '+'), a: 0.35 + 0.65 * fixK,
      });
      if (calmK > 0.3) {
        K.stampSeal(fr, 1550, 265, L(['夺', '回', '白', '天'], ['FR', 'EE']), (calmK - 0.3) / 0.7, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '报复性熬夜',
      enTitle: 'Revenge Bedtime Procrastination',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '报复性熬夜',
      exportEn: 'Revenge_Bedtime_Procrastination',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b08 = bt('B08'), b10 = bt('B10'), b11 = bt('B11');
      const b13 = bt('B13'), b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b08.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b05, b06);
      if (a5 > 0.01) drawB08to12(fr, t, a5, b08, b10, b11);
      if (a6 > 0.01) drawB13to16(fr, t, a6, b13, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a, 'tock', { gain: 0.65 });
      fr.sfx(b11.a, 'thud', { gain: 0.7 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
