/* 《假性休息与躺平式疲惫》(现代心理学系列 01 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Pure deterministic seek(t) — full-length animated documentary from 0s to end.
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, mix } = VK;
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '为什么周末在床上躺了两天，周一却{!比上班还累}？', en: 'Lying in bed all weekend—why are you {!more exhausted} on Monday?' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '什么活没干只是躺着刷手机，脑子却沉得像{!灌了铅}。', en: 'Zero chores done, yet your head feels {!heavy as lead}.' },
    { id: 'B03', a: 10.45, b: 16.00, zh: '身体躺平不等于大脑关机，这就是{假性休息}制造的疲惫。', en: 'Stillness is not shutdown: {Rest Burnout}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('周末越躺越累', 'Weekend Exhaustion') },
    { t: bt('B03').a, no: '02', zh: L('假性休息', 'Rest Burnout') },
    { t: bt('B04').a, no: '03', zh: L('换个姿势耗电', 'Passive Drain') },
    { t: bt('B06').a, no: '04', zh: L('蔡格尼克后台窗口', 'Background Tabs') },
    { t: bt('B13').a, no: '05', zh: L('外部卸载清缓存', 'Paper Offloading') },
  ];

  /* Scene 1 (B01): Large Draining Battery Gauge behind Locked Phone Screen */
  function drawB01(fr, t, a, b01) {
    const k = clamp((t - b01.a) / Math.max(1.5, b01.b - b01.a - 0.3), 0, 1);
    const pct = Math.round(lerp(68, 14, E.in2(k)));
    fr.g({ a }, () => {
      fr.text(L('周末躺了 48 小时 · 体内精神电量变化', '48 Hours in Bed · Mental Battery Level'), W / 2, 200, { font: isEn ? 'latinm' : 'serifm', size: 34, color: PAL.dim });
      K.nakedMetric(fr, W / 2, 485, `${pct}%`, L('身体看似没动 · 后台一直在狂掉电', 'Body Still · Brain Draining in Background'), {
        size: 122, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('耗', '!'), barPct: pct / 100, barW: 480, barColor: PAL.red, a,
      });
    });
  }

  /* Scene 2 (B02): Body stillness 0% vs Brain stimulation 95% */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = E.out3(seg(lt, 0.3, 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 700, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, '0%', L('物理身体活动量（完全躺平）', 'Physical Activity (Lying Flat)'), {
        size: 114, labelSize: 28, color: PAL.dim, accent: PAL.faint, barPct: 0.05, barW: 340, barColor: PAL.mute, a,
      });
      K.nakedMetric(fr, 1380, 480, '95%', L('大脑碎片信息处理负荷', 'Brain Fragmented-Input Load'), {
        size: 114, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('烫', '!'), barPct: 0.95 * k, barW: 340, barColor: PAL.red, a,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'REST BURNOUT';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · COGNITIVE RECOVERY',
      zh: L('假性休息', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('没有心理闭合的休息 · 只是换个姿势在耗电', 'Rest Without Closure Still Drains You'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Zeigarnik Effect (1927) · Masicampo (2011)', L('蔡格尼克效应', 'Bluma Zeigarnik & Masicampo'), 'REST BURNOUT', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B05): Smartphone Screen Flooded with Micro-Stimuli Tabs */
  function drawB04to05(fr, t, a, b04, b05) {
    const lt = Math.max(0, t - b05.a);
    const pulse = 0.5 + 0.5 * Math.sin(t * 7.5);
    const cards = isEn
      ? ['14 Unread Messages', 'Algorithm Video Loops', 'Unmade Monday Plans', 'Breaking Anxiety Alerts', 'Endless Price Scrolling', 'Unfinished Tasks']
      : ['未回复消息 × 14', '短视频算法刺激', '周一未定计划', '焦虑热搜弹窗', '比价信息流', '未收尾的工作'];
    fr.g({ a }, () => {
      fr.text(L('看似一动不动 · 每划一次屏就在处理十几条新刺激', 'Body Motionless · Every Swipe Fires Nonstop Stimuli'), W / 2, 200, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });
      for (let i = 0; i < 6; i++) {
        const bx = 510 + (i % 3) * 450;
        const by = 375 + Math.floor(i / 3) * 185;
        fr.rect(bx - 175, by - 55, 350, 110, { r: 12, color: i % 2 === 0 ? PAL.red : PAL.goldLo, w: 2.2, fill: '#140B08' });
        fr.text(cards[i], bx, by, {
          font: isEn ? 'latinm' : 'serifm', size: isEn ? 22 : 26, color: i % 2 === 0 ? PAL.red : PAL.ink,
        });
      }
      fr.glow(W / 2, 470, 150 + pulse * 55, PAL.red, 0.08 + 0.12 * ss(lt, 0, 1.2));
    });
  }

  /* Scene 5 (B06-B12): 1927 Zeigarnik Effect — Overheating Dark Phone Draining in Background */
  function drawB06to12(fr, t, a, b06, b08, b09, b11) {
    const heatK = ss(t, b09.a, b09.b);
    const pct = Math.round(lerp(58, 11, ss(t, b08.a, b11.b)));
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);

    fr.g({ a }, () => {
      K.citation(fr, 'Bluma Zeigarnik (1927) · Background Tension', L('蔡格尼克效应', 'The Zeigarnik Effect'), 'UNFINISHED LOOPS', a);
      fr.text(heatK > 0.3
        ? L('手机息屏黑着，机身却一直在发热掉电', 'Screen Locked Dark · Battery Overheating Underneath')
        : L('蔡格尼克效应：脑海里一百个没关掉的后台窗口', 'Zeigarnik Effect: 100 Open Background Tabs in Your Mind'),
        W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });

      // Overheating dark smartphone silhouette on left (alive thermal pulse so zero >3.5s freeze)
      const px = 560, py = 465;
      fr.glow(px, py, 200 + pulse * 42, PAL.red, 0.16 + 0.14 * heatK);
      fr.rect(px - 105, py - 175, 210, 350, { r: 24, fill: '#0D0806', color: PAL.red, w: 3 });
      fr.circle(px, py - 125, 6 + pulse * 3, { fill: PAL.red, a: 0.45 + 0.55 * pulse });
      fr.text(L('屏幕已锁定（黑屏）', 'Screen Locked'), px, py - 50, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 18 : 20, color: PAL.mute });
      fr.text(`${pct}%`, px, py + 24, { font: 'latinm', size: 74, color: PAL.red });
      fr.text(L('后台发烫掉电中…', 'Draining in Background…'), px, py + 115, { font: isEn ? 'latin' : 'serifr', size: isEn ? 16 : 22, color: PAL.red });

      // Floating open background tabs right side
      const tabs = isEn
        ? ['Unsent Emails', 'Monday Report Outline', 'Lingering Scrolling Guilt', '100+ Unfinished Loops']
        : ['未发出的邮件', '下周一汇报提纲', '模糊的愧疚与负罪感', '100+ 未闭环杂念'];
      for (let i = 0; i < 4; i++) {
        const ty = 320 + i * 95;
        fr.rect(920, ty - 32, 620, 64, { r: 10, fill: '#180B08', color: PAL.red, w: 1.8 });
        fr.text(isEn ? `Background Tab: ${tabs[i]}` : `后台挂起中：${tabs[i]}`, 1230, ty, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 24 : 26, color: PAL.dim });
      }
    });
  }

  /* Scene 6 (B13-B16): Masicampo Offloading -> Write Open Loops on Paper & Unplug */
  function drawB13to16(fr, t, a, b13, b14, b15, b16) {
    const clearK = E.out3(ss(t, b14.a, b15.b));
    const unplugK = ss(t, b16.a, b16.a + 1.0);
    fr.g({ a }, () => {
      K.citation(fr, 'Masicampo & Baumeister (2011) · Offloading', L('外部卸载闭环效应', 'Cognitive Offloading'), 'TRUE RECOVERY', a);
      fr.text(unplugK > 0.3
        ? L('手机放去另一个房间 · 彻底失联半小时散步或发呆', 'Phone in Another Room · Unplug for 30 Quiet Minutes')
        : L('一键关闭后台窗口：把悬而未决的事全部写到纸上', 'Close Background Tabs: Dump Every Open Loop on Paper'),
        W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });

      // Left: Brain tension gauge dropping from 95% -> 8%
      K.nakedMetric(fr, 520, 480, `${Math.round(lerp(95, 8, clearK))}%`, L('大脑后台挂起警报数', 'Active Mental Background Alarms'), {
        size: 114, labelSize: 28, color: clearK > 0.5 ? PAL.goldHi : PAL.red, accent: PAL.gold,
        barPct: lerp(0.95, 0.08, clearK), barW: 340, barColor: clearK > 0.5 ? PAL.goldHi : PAL.red,
      });

      // Right: Crisp Paper Checklist Sheet with golden checkmarks
      const rx = 1360, ry = 465;
      fr.rect(rx - 220, ry - 165, 440, 330, { r: 12, fill: '#161009', color: PAL.goldHi, w: 2.5 });
      fr.text(L('纸面外部卸载清单', 'Paper Offload List'), rx, ry - 115, { font: isEn ? 'latinm' : 'serifm', size: 28, color: PAL.goldHi });
      const todos = isEn
        ? ['Monday Email → Draft line 1', 'Weekly Plan → 9 AM tomorrow', 'Mental Noise → Safely on paper']
        : ['周一邮件 → 写出首句', '周会方案 → 明早九点写', '杂念清零 → 纸已记好'];
      for (let i = 0; i < 3; i++) {
        const check = clamp(clearK * 3 - i, 0, 1);
        fr.text(`${check > 0.5 ? '✓ ' : '□ '}${todos[i]}`, rx, ry - 30 + i * 75, {
          font: isEn ? 'latinm' : 'serifm', size: isEn ? 22 : 26, color: check > 0.5 ? PAL.goldHi : PAL.dim,
        });
      }

      if (unplugK > 0.4) {
        K.stampSeal(fr, 1550, 265, L(['真', '正', '回', '血'], ['RE', 'ST']), (unplugK - 0.4) / 0.6, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '假性休息与躺平式疲惫',
      enTitle: 'Rest Burnout',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '假性休息与躺平式疲惫',
      exportEn: 'Rest_Burnout',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b08 = bt('B08'), b09 = bt('B09'), b11 = bt('B11');
      const b13 = bt('B13'), b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b06.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b06.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to05(fr, t, a4, b04, b05);
      if (a5 > 0.01) drawB06to12(fr, t, a5, b06, b08, b09, b11);
      if (a6 > 0.01) drawB13to16(fr, t, a6, b13, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.2, 'tock', { gain: 0.65 });
      fr.sfx(b14.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b16.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
