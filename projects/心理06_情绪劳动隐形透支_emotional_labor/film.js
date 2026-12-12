/* 《情绪劳动隐形透支》(现代心理学系列 06 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '每天坐办公室吹空调回消息，为什么下班比搬砖还{!累}？', en: 'Sitting in cool AC all day—why feel {!more drained} than hauling bricks?' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '回到家累到一句话都不想说——因为你演了一整天{好脾气}。', en: 'Too wiped out to speak at home—because you acted {polite all day}.' },
    { id: 'B03', a: 10.45, b: 16.00, zh: '强迫自己永远得体稳定，背后消耗巨款，这叫{情绪劳动}。', en: 'Acting calm burns hidden fuel: {Emotional Labor}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('为什么坐着比搬砖累', 'More Drained Than Bricks') },
    { t: bt('B03').a, no: '02', zh: L('情绪劳动', 'Emotional Labor') },
    { t: bt('B04').a, no: '03', zh: L('群聊“好的收到”', '"Got It, Thanks!"') },
    { t: bt('B06').a, no: '04', zh: L('油门与刹车一起踩', 'Gas & Brake Floored') },
    { t: bt('B14').a, no: '05', zh: L('15分钟去面具缓冲带', '15-Min Unmasked Buffer') },
  ];

  /* Scene 1 (B01): Physical fatigue 5% vs Emotional depletion 96% */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 700, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, '5%', L('体力肌肉真实消耗', 'Physical Muscle Strain'), {
        size: 118, labelSize: 28, color: PAL.dim, accent: PAL.faint, barPct: 0.05, barW: 320, barColor: PAL.mute, a,
      });
      K.nakedMetric(fr, 1380, 480, '96%', L('情绪自控隐形耗电', 'Hidden Emotional Drain'), {
        size: 118, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('空', '!'), barPct: 0.96 * k, barW: 320, barColor: PAL.red, a,
      });
    });
  }

  /* Scene 2 (B02): Enlarged Boiling Kettle under Polite Smiling Mask */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const rattle = Math.sin(lt * 18) * 4;
    fr.g({ a }, () => {
      fr.text(L('戴着“好脾气面具”的沸腾高压水壶', 'Boiling Kettle Under a Polite Smile'), W / 2, 200, { font: isEn ? 'latinm' : 'serifm', size: 34, color: PAL.dim });
      fr.circle(W / 2, 460, 145, { color: PAL.goldHi, w: 3, fill: '#140E08' });
      fr.text(L('得体微笑', 'POLITE SMILE'), W / 2, 462, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 30 : 40, color: PAL.goldHi });
      fr.line(W / 2 - 96, 295 + rattle, W / 2 + 96, 295 + rattle, { w: 6, color: PAL.red, glow: 16, glowColor: PAL.red });
      fr.text(L('内部高压沸腾 · 回到家直接失语', 'Boiling Inside · Too Wiped Out to Speak at Home'), W / 2, 670, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.red, a: ss(lt, 1.0, 2.2) });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'EMOTIONAL LABOR';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · EMOTIONAL REGULATION',
      zh: L('情绪劳动', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('累死成年人的 · 往往是一整天假装情绪稳定', 'Pretending to Be Unshakeable Exhausts You'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Managed Heart (1983)', L('阿莉·霍赫希尔德', 'Arlie Hochschild'), 'EMOTIONAL LABOR', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B05): Inner Fury vs Chat Output */
  function drawB04to05(fr, t, a, b04, b05) {
    const kReply = ss(t, b05.a + 0.4, b05.a + 1.6);
    fr.g({ a }, () => {
      fr.text(L('工作群日常切片 · 真实内心 vs 对话框输出', 'Work Chat Reality · Inside vs Typed Output'), W / 2, 200, { font: isEn ? 'latinm' : 'serifm', size: 34, color: PAL.goldHi });
      fr.line(W / 2, 250, W / 2, 680, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, L('一万个白眼', 'Screaming Inside'), L('内心对着离谱需求的真实怒火', 'Silent Fury at Unreasonable Requests'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 66 : 84, labelSize: 26, color: PAL.red, accent: PAL.red, badge: L('怒', '!'), a,
      });
      K.nakedMetric(fr, 1380, 480, L('好的收到，辛苦啦', '"Got it, thanks!"'), L('强踩刹车挤出的标准礼貌', 'Polite Output Forced Through Brakes'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 64 : 68, labelSize: 26, color: PAL.goldHi, accent: PAL.gold, badge: L('装', '~'), a: 0.25 + 0.75 * kReply,
      });
    });
  }

  /* Scene 5 (B06-B13): Hochschild Surface Acting — Car Slamming Gas & Brake -> Overheating Engine */
  function drawB06to13(fr, t, a, b06, b08, b09, b13) {
    const engineK = ss(t, b08.a, b09.b);
    const vib = Math.sin(t * 24) * 3 * engineK;
    fr.g({ a }, () => {
      K.citation(fr, 'Arlie Hochschild (1983) · The Managed Heart', L('表层扮演内耗模型', 'Surface Acting'), 'SURFACE ACTING', a);
      fr.text(L('大脑一边猛踩“真实愤怒油门”，一边死踩“礼貌克制刹车”', 'Brain Slams the Frustration Gas & Politeness Brake Together'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.red });

      // Two large pedals pressed down simultaneously + overheating tachometer
      fr.g({ at: [W / 2 + vib, 455] }, () => {
        // Gas pedal (left red)
        fr.rect(-360, -90, 220, 175, { r: 12, fill: '#2B0D08', color: PAL.red, w: 3 });
        fr.text(L('真实愤怒（油门）', 'Frustration (Gas)'), -250, -30, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 21 : 24, color: PAL.red });
        fr.text(L('踩到底 100%', 'Floored 100%'), -250, 30, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 26 : 30, color: PAL.ink });

        // Tachometer redline overheating in middle
        fr.circle(0, 0, 96, { fill: '#1C0906', color: PAL.red, w: 3.5, glow: 18 * engineK, glowColor: PAL.red });
        fr.text(L('发动机冒烟', 'Overheating'), 0, -10, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 22 : 24, color: PAL.red });
        fr.text(L('原地空转', '0 mph'), 0, 28, { font: isEn ? 'latin' : 'serifr', size: isEn ? 20 : 22, color: PAL.dim });

        // Brake pedal (right gold)
        fr.rect(140, -90, 220, 175, { r: 12, fill: '#1C140A', color: PAL.goldHi, w: 3 });
        fr.text(L('礼貌克制（刹车）', 'Politeness (Brake)'), 250, -30, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 21 : 24, color: PAL.goldHi });
        fr.text(L('死死踩住 100%', 'Locked 100%'), 250, 30, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 26 : 30, color: PAL.ink });
      });

      fr.text(L('累死成年人的不是工作量 · 而是假装自己永远情绪稳定', 'Exhaustion Isn’t Workload · It’s Pretending to Stay Calm'), W / 2, 680, {
        font: isEn ? 'latinm' : 'serifm', size: 30, color: PAL.goldHi, a: ss(t, b09.a, b13.a),
      });
    });
  }

  /* Scene 6 (B14-B16): 15-Minute Unmasked Buffer Zone Before Entering Home */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const dropK = ss(t, b15.a, b16.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 460, 260 + pulse * 24, PAL.gold, 0.16 * dropK);
      fr.text(L('进家门前先独处放空 · 允许自己这十五分钟不必假笑', 'Unwind Before Home · Zero Forced Smiles for 15 Minutes'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });
      K.nakedMetric(fr, W / 2, 475, L('15 分钟缓冲带', '15-Min Buffer Zone'), L('车里、公园长椅或安静房间摘下面具 · 让生命力自然回流', 'Sit Quietly in Your Car or Park · Drop the Mask & Recharge'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 80 : 96, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('卸', '+'), a: 0.4 + 0.6 * dropK,
      });
      if (dropK > 0.4) {
        K.stampSeal(fr, 1525, 260, L(['做', '回', '自', '己'], ['RE', 'AL']), (dropK - 0.4) / 0.6, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '情绪劳动隐形透支',
      enTitle: 'Emotional Labor',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '情绪劳动隐形透支',
      exportEn: 'Emotional_Labor',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05');
      const b06 = bt('B06'), b08 = bt('B08'), b09 = bt('B09'), b13 = bt('B13');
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
      if (a5 > 0.01) drawB06to13(fr, t, a5, b06, b08, b09, b13);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.4, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b08.a, 'tock', { gain: 0.7 });
      fr.sfx(b15.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b16.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
