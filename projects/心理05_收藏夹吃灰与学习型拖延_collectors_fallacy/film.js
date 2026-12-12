/* 《收藏夹吃灰与学习型拖延》(现代心理学系列 05 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '收藏夹里存了几百个干货，为什么{!一个都没看}？', en: 'Saved hundreds of tutorials—why haven’t you {!watched a single one}?' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '手指点一下收藏心里瞬间踏实，几个月后再看全在{!吃灰}。', en: 'Tapping Save feels reassuring for seconds—months later it {!collects dust}.' },
    { id: 'B03', a: 10.45, b: 16.00, zh: '把存起来误以为学会了，心理学叫这{收藏者谬误}。', en: 'Mistaking saving for mastering: {Collector’s Fallacy}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('收藏了528条 · 看完0条', '528 Saved · 0 Watched') },
    { t: bt('B03').a, no: '02', zh: L('收藏者谬误', "Collector's Fallacy") },
    { t: bt('B04').a, no: '03', zh: L('整排未拆塑封的书架', 'Shrink-Wrapped Bookshelf') },
    { t: bt('B06').a, no: '04', zh: L('假完成闭环与自我设限', 'Self-Handicapping Loop') },
    { t: bt('B14').a, no: '05', zh: L('十条收藏上限闸门', '10-Bookmark Cap') },
  ];

  /* Scene 1 (B01): Saved 528 vs Applied 0 */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 700, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, `${Math.round(lerp(12, 528, k))}`, L('收藏夹里的干货教程数', 'Saved Tutorials in Bookmarks'), {
        size: 118, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('存', '+'), a,
      });
      K.nakedMetric(fr, 1380, 480, '0', L('真正从头到尾看完练会', 'Finished & Practiced for Real'), {
        size: 118, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('零', '0'), a,
      });
    });
  }

  /* Scene 2 (B02): Bookmark Star turning dusty gray */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const fadeGray = ss(lt, 1.2, 2.8);
    const col = mix(PAL.goldHi, PAL.mute, fadeGray);
    fr.g({ a }, () => {
      fr.text(L('按下“收藏”那一秒的虚假安慰', 'The 5-Second Illusion of Tapping Save'), W / 2, 200, { font: isEn ? 'latinm' : 'serifm', size: 34, color: PAL.dim });
      K.giltCoin(fr, W / 2, 440, 125, { a: 1 - fadeGray * 0.55 });
      fr.text(L('★ 已收藏', '★ SAVED'), W / 2, 442, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 34 : 38, color: '#2B1D0A' });
      fr.text(fadeGray > 0.5
        ? L('三个月后：积满灰尘、一次没打开', 'Months Later: Collecting Digital Dust')
        : L('瞬间多巴胺安慰 +1', 'Instant Dopamine Comfort +1'), W / 2, 650, {
        font: isEn ? 'latinm' : 'serifm', size: 32, color: col,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = "COLLECTOR'S FALLACY";
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · ILLUSION OF PROGRESS',
      zh: L('收藏者谬误', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 22,
      tag: L('存进收藏夹的不是知识 · 是缓解焦虑的数字止痛药', 'Bookmarks Aren’t Mastery · Digital Comfort'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Gollwitzer (2009) · Jones & Berglas (1978)', L('学习型拖延与自我设限', 'Gollwitzer · Jones & Berglas'), "COLLECTOR'S FALLACY", ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B05): Bespoke Bookshelf of Shrink-Wrapped Hardcover Books (User Chosen Metaphor!) */
  function drawB04to05(fr, t, a, b04, b05) {
    const kPride = ss(t, b05.a, b05.a + 1.2);
    fr.g({ a }, () => {
      fr.text(L('买满一书架未拆塑封的书 · 以为自己已经满腹经纶', 'A Bookcase of Unopened Hardcovers · Feeling Well-Read'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });

      // Wide sculpted wooden bookshelf frame across left/center
      const sx = 540, sy = 450;
      fr.rect(sx - 270, sy - 150, 540, 290, { r: 8, fill: '#140E09', color: PAL.goldLo, w: 3 });
      fr.line(sx - 265, sy, sx + 265, sy, { w: 4, color: PAL.goldLo });
      for (let i = 0; i < 12; i++) {
        const bx = sx - 235 + (i % 6) * 86;
        const by = sy - 125 + Math.floor(i / 6) * 145;
        fr.rect(bx, by, 68, 118, { r: 4, fill: '#2B1D0A', color: PAL.goldHi, w: 2 });
        // Crisp diagonal plastic shrink-wrap sheen
        fr.line(bx + 8, by + 12, bx + 58, by + 105, { w: 1.5, color: '#FFF8E2', a: 0.45 });
        fr.text(L('未拆', 'SEALED'), bx + 34, by + 60, { font: isEn ? 'latinm' : 'serifr', size: isEn ? 13 : 18, color: PAL.red });
      }
      fr.text(L('100% 购买占有', '100% Owned & Wrapped'), sx, 645, { font: isEn ? 'latinm' : 'serifm', size: 28, color: PAL.goldHi });

      // Right: Reading progress still 0%
      K.nakedMetric(fr, 1380, 480, L('0 页', '0 Pages'), L('以为已经“饱读诗书”· 实际从未翻开', 'Feels Accomplished · Never Opened Once'), {
        font: isEn ? 'latinm' : 'latinl', size: isEn ? 96 : 112, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('虚', '0'), barPct: 0.04, barW: 340, barColor: PAL.red, a: 0.35 + 0.65 * kPride,
      });
    });
  }

  /* Scene 5 (B06-B13): Premature Completion Bias + Self-Handicapping Shield */
  function drawB06to13(fr, t, a, b06, b09, b12) {
    const shieldK = ss(t, b09.a, b09.b);
    const shockK = ss(t, b12.a, b12.a + 1.0);
    fr.g({ a }, () => {
      K.citation(fr, 'Jones & Berglas (1978) · Self-Handicapping', L('预防性自我设限', 'Self-Handicapping'), 'RISK-FREE ILLUSION', a);
      fr.text(shieldK > 0.3
        ? L('停在“收集干货准备起跑” → 就能永远假装是个“没发力的潜力股”', 'Staying in "Research Mode" → An Undefeated Genius Who Never Started')
        : L('点击收藏瞬间 → 大脑奖赏系统分不清“存了资料”与“真的学会”', 'Tapping Save → Brain Confuses Storing Files With Real Mastery'),
        W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 30, color: PAL.goldHi });

      fr.line(W / 2, 250, W / 2, 680, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 470, L('上场真干', 'Ship Real Work'), L('写不好、敲错代码、可能公开丢脸', 'Clumsy Drafts · Risk of Public Failure'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: 25, color: PAL.dim, accent: PAL.faint, badge: L('痛', '!'),
      });
      K.nakedMetric(fr, 1380, 470, L('一直囤货', 'Keep Hoarding'), L('零风险自我感动 · 数字止痛药', 'Zero Risk · Digital Painkiller'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: 25, color: PAL.red, accent: PAL.red, badge: L('躲', '-'), a: 0.35 + 0.65 * shieldK,
      });
      if (shockK > 0.3) {
        K.stampSeal(fr, 1545, 260, L(['数', '字', '止', '痛'], ['DU', 'ST']), (shockK - 0.3) / 0.7, { hw: 38 });
      }
    });
  }

  /* Scene 6 (B14-B16): Hard Gate "Max 10 Bookmarks" -> Practice 15 Clumsy Minutes */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const gateK = ss(t, b15.a, b16.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 460, 260 + pulse * 24, PAL.gold, 0.15 * gateK);
      fr.text(L('真正拉开差距的不是收藏多少秘籍 · 而是笨拙练成哪一招', 'Mastery Comes From One Clumsy Rep · Not Hoarding Secrets'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });
      K.nakedMetric(fr, W / 2, 475, L('收藏上限 10 条', 'Max 10 Bookmarks'), L('不把旧的消化用出来，绝不存新的一条 · 现在练 15 分钟', 'Use One Before Saving Another · Practice 15 Messy Minutes'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 82 : 96, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('行', '!'), a: 0.4 + 0.6 * gateK,
      });
      if (gateK > 0.4) {
        K.stampSeal(fr, 1525, 260, L(['动', '手', '去', '练'], ['DO', 'IT']), (gateK - 0.4) / 0.6, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '收藏夹吃灰与学习型拖延',
      enTitle: "Collector's Fallacy",
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '收藏夹吃灰与学习型拖延',
      exportEn: 'Collectors_Fallacy',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05');
      const b06 = bt('B06'), b09 = bt('B09'), b12 = bt('B12');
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
      if (a5 > 0.01) drawB06to13(fr, t, a5, b06, b09, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 1.2, 'tock', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a, 'thud', { gain: 0.65 });
      fr.sfx(b12.a, 'stamp', { gain: 0.7 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
