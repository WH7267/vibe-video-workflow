/* 《过度独立伪装》(现代心理学系列 03 · 完整版)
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
  const BPM = 112.9;

  const PAL = {
    ink: '#F2ECE1', gold: '#E5C67E', goldHi: '#F7E7BD', goldLo: '#B38C45',
    red: '#D9583C', dim: '#BFB5A7', mute: '#8F8579', faint: '#524A42',
  };

  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.35, b: 3.90, zh: '生病自己去医院、搬家不找朋友，这真的是{内心强大}吗？', en: 'Hospital alone, moving alone—is that really {pure strength}?' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '嘴上总说“不想麻烦别人”，心底其实只是怕{!靠不住别人}。', en: 'Hating to bother people often hides {!fear of letdowns}.' },
    { id: 'B03', a: 10.45, b: 16.00, zh: '把不敢依赖包装成享受孤独，心理学叫这防弹衣{过度独立}。', en: 'Disguising avoidance as pride: {Hyper-Independence}.', big: 1 },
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
    { t: 0,           no: '01', zh: '独自扛下全部' },
    { t: bt('B03').a, no: '02', zh: '过度独立' },
    { t: bt('B04').a, no: '03', zh: '被误读的勋章' },
    { t: bt('B06').a, no: '04', zh: '玻璃堡垒与半截单车' },
    { t: bt('B14').a, no: '05', zh: '练习微小求助' },
  ];

  /* Scene 1 (B01): Large Solo Fortress Core — Fixed Cryptic "四周连接数" -> Plain Language! */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      fr.glow(W / 2, 435, 220 + pulse * 18, PAL.gold, 0.14);
      fr.circle(W / 2, 435, 168, { color: PAL.gold, w: 3, fill: '#120C07' });
      fr.text('独自扛下全部', W / 2, 435, { font: 'serifm', size: 36, color: PAL.goldHi, a: k });
      fr.text('遇到急事敢向谁求助：无人可问（0 人）', W / 2, 665, { font: 'serifm', size: 30, color: PAL.red, a: k });
    });
  }

  /* Scene 2 (B02): Deflecting reaching hand away from invisible shield */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const bounce = E.out3(seg(lt, 0.5, 2.2));
    fr.g({ a }, () => {
      fr.text('“不用麻烦了，我自己完全能搞定”', W / 2, 205, { font: 'serifm', size: 34, color: PAL.dim });
      fr.circle(W / 2 + 120, 455, 165, { color: PAL.red, w: 3.5, dash: [12, 8], fill: '#180B08' });
      fr.text('防弹硬壳', W / 2 + 120, 455, { font: 'serifm', size: 34, color: PAL.goldHi });
      const reachX = lerp(420, W / 2 - 65, Math.sin(bounce * Math.PI));
      K.luminaBranch(fr, [[320, 455], [reachX, 455]], 1, { color: PAL.goldHi, w: 3.5, keepHead: true });
      fr.text('怕被辜负失望，干脆先把伸过来的手弹开', W / 2, 680, { font: 'serifm', size: 30, color: PAL.red, a: ss(lt, 1.1, 2.2) });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · ATTACHMENT DEFENSE',
      zh: '过度独立',
      size: 172,
      track: 26,
      tag: '不是内心无坚不摧 · 而是受过伤的大脑穿上了防弹衣',
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Bowlby Attachment & Compulsive Self-Reliance', '防御性独立', 'HYPER-INDEPENDENCE', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B05): Badge of "Needing Nobody" glowing inside tall glass dome */
  function drawB04to05(fr, t, a, b04, b05) {
    const k = ss(t, b05.a, b05.a + 1.2);
    fr.g({ a }, () => {
      fr.text('被误读的勋章 · “谁也不靠”的冰冷玻璃罩', W / 2, 200, { font: 'serifm', size: 34, color: PAL.goldHi });
      K.giltCoin(fr, W / 2, 460, 118, { a });
      fr.text('谁也不靠', W / 2, 462, { font: 'serifm', size: 34, color: '#2B1D0A' });
      fr.arc(W / 2, 495, 225, Math.PI, 0, { w: 3, color: PAL.red, a: k });
      fr.line(W / 2 - 225, 495, W / 2 + 225, 495, { w: 2, color: PAL.red, a: k });
      fr.text('高墙挡住了风雨 · 也彻底锁住了温暖与阳光', W / 2, 650, { font: 'serifm', size: 30, color: PAL.red, a: k });
    });
  }

  /* Scene 5 (B06-B13): Glass Fortress Bricks + Sawed Half Tandem Bicycle */
  function drawB06to13(fr, t, a, b06, b09, b11, b13) {
    const bikeK = ss(t, b11.a, b11.b);
    const sunK = ss(t, b13.a, b13.b);
    fr.g({ a }, () => {
      K.citation(fr, 'John Bowlby · Compulsive Self-Reliance', '依恋防卫账本', 'SAWED TANDEM BIKE', a);
      fr.text(bikeK > 0.3 ? '就像把双人自行车生生锯掉一半：不用配合别人，却踩得喘不过气' :
        '预期损失厌恶：既然求助可能扑空，不如一次次加砖把需求关掉',
        W / 2, 195, { font: 'serifm', size: 30, color: PAL.goldHi });

      if (bikeK < 0.35) {
        // Glass fortress stacking bricks
        for (let i = 0; i < 6; i++) {
          const bx = 640 + (i % 3) * 320;
          const by = 520 - Math.floor(i / 3) * 105;
          fr.rect(bx - 125, by - 36, 250, 72, { r: 8, fill: '#190C09', color: PAL.red, w: 2 });
          fr.text(['曾经被敷衍', '求助扑过空', '提前关掉心门', '加厚情绪硬壳', '绝对自力更生', '拒绝外人靠近'][i],
            bx, by, { font: 'serifm', size: 24, color: PAL.ink });
        }
      } else {
        // Bespoke Sawed Tandem Bicycle (solo rider straining vs sunlit gap)
        const bx = W / 2 - 120, by = 480;
        fr.circle(bx - 135, by + 55, 62, { color: PAL.goldHi, w: 3.5 });
        fr.circle(bx + 135, by + 55, 62, { color: PAL.red, w: 3, dash: [8, 6], a: 0.45 });
        fr.poly([[bx - 135, by + 55], [bx - 40, by - 35], [bx + 25, by + 55]], { close: true, color: PAL.goldHi, w: 3 });
        // Jagged saw line where rear seat was cut off
        fr.line(bx + 25, by - 45, bx + 25, by + 65, { w: 4, dash: [6, 6], color: PAL.red });
        fr.text('✂ 锯掉双人座 · 一个人咬牙死蹬', bx + 45, by - 85, { font: 'serifm', size: 28, color: PAL.red });
        if (sunK > 0.2) {
          fr.text('把风关在门外，也把阳光全挡在外面', W / 2, 685, { font: 'serifm', size: 30, color: PAL.goldHi, a: sunK });
        }
      }
    });
  }

  /* Scene 6 (B14-B16): Low-Risk Micro-Dependency & Reaching Out in Daylight */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const reach = ss(t, b15.a, b16.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 460, 260 + pulse * 24, PAL.gold, 0.16 * reach);
      fr.text('最高级的成熟：夜里能独立前行 · 天亮时也敢安心伸手求助', W / 2, 195, { font: 'serifm', size: 32, color: PAL.goldHi });
      K.nakedMetric(fr, W / 2, 475, '练习微小依赖', '从请信得过的朋友帮个小忙、分担一句烦心事开始', {
        font: 'serif', size: 84, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: '暖', a: 0.4 + 0.6 * reach,
      });
      if (reach > 0.4) {
        K.stampSeal(fr, 1525, 265, ['敞', '开', '心', '门'], (reach - 0.4) / 0.6, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '过度独立伪装',
      enTitle: 'Hyper-Independence',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '过度独立伪装',
      exportEn: 'Hyper_Independence',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05');
      const b06 = bt('B06'), b09 = bt('B09'), b11 = bt('B11'), b13 = bt('B13');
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
      if (a5 > 0.01) drawB06to13(fr, t, a5, b06, b09, b11, b13);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.5, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b11.a, 'tock', { gain: 0.65 });
      fr.sfx(b15.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b16.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
