/* 《墨菲定律》(14 大定律系列 01 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, mix, rgba } = VK;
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '为什么平时天天带伞不下雨，偏偏没带就{!暴雨倾盆}？', en: 'Sunny every day you bring an umbrella, and {!pouring} the day you forget?' },
    { id: 'B02', a: 4.35, b: 10.20, zh: '手机戴着壳怎么摔都不坏，刚摘一秒屏幕就{!碎了}——这真不是倒霉。', en: 'Safe in a case, {!shattered} the second you take it off—it isn’t bad luck.' },
    { id: 'B03', a: 10.45, b: 15.80, zh: '只要漏洞存在，时间总会把它变成必然，这叫{墨菲定律}。', en: 'Time turns flaws into certainty: {Murphy’s Law}.', big: 1 },
    { id: 'B04', a: 16.05, b: 21.40, zh: '1949 年，美国空军工程师爱德华·墨菲在做{火箭雪橇减速实验}。', en: 'In 1949, engineer Edward Murphy ran a {rocket-sled deceleration test}.' },
    { id: 'B05', a: 21.65, b: 27.20, zh: '需要把 16 个传感器装在安全带上，每个都有{正反两种接法}。', en: 'Technicians wired 16 harness sensors, each with {two ways to plug}.' },
    { id: 'B06', a: 27.45, b: 33.40, zh: '测试完读数居然全是零——技术员把 16 个传感器{!全部装反了}。', en: 'Every gauge read zero—all 16 sensors were {!wired backward}.' },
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
    { t: 0,           no: '01', zh: L('偏偏没带伞', 'No Umbrella') },
    { t: bt('B03').a, no: '02', zh: L('墨菲定律', "Murphy's Law") },
    { t: bt('B04').a, no: '03', zh: L('16 个装反传感器', '16 Reversed Sensors') },
    { t: bt('B08').a, no: '04', zh: L('86.6% 数学必然', '86.6% Math Certainty') },
    { t: bt('B14').a, no: '05', zh: L('防呆设计与双备份', 'Error-Proof & Backups') },
  ];

  /* Scene 1 (B01): Umbrella under clear sun vs empty hand under downpour */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      fr.line(W / 2, 230, W / 2, 660, { w: 1.2, color: PAL.faint });
      const lx = W / 2 - 330;
      fr.arc(lx, 410, 82, Math.PI, 0, { w: 3.5, color: PAL.goldHi });
      fr.line(lx, 328, lx, 505, { w: 2.8, color: PAL.gold });
      fr.text(L('带伞出门 · 万里无云', 'Umbrella Packed · Clear Skies'), lx, 575, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.goldHi });

      const rx = W / 2 + 330;
      for (let i = 0; i < 20; i++) {
        const px = rx - 150 + hash(i * 13 + 2) * 300;
        const py = 265 + ((hash(i * 19 + 5) * 250 + t * 440) % 250);
        fr.line(px, py, px - 6, py + 24, { w: 2.2, color: PAL.red, a: 0.78 * k });
      }
      fr.text(L('偏偏忘带 · 暴雨倾盆', 'Left at Home · Heavy Downpour'), rx, 575, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.red, a: k });
    });
  }

  /* Scene 2 (B02): Phone case removed -> instant red crack */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const crackK = E.out3(seg(lt, 1.5, 2.3));
    fr.g({ a }, () => {
      fr.text(L('摘下保护壳的一秒 · 防护窗口归零', 'Case Off for One Second · Zero Protection'), W / 2, 220, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.dim });
      fr.rect(W / 2 - 96, 290, 192, 340, { r: 22, color: crackK > 0.2 ? PAL.red : PAL.gold, w: 3, fill: '#0E0A07' });
      if (crackK < 0.8) {
        fr.rect(W / 2 - 110, 276, 220, 368, { r: 28, color: PAL.goldHi, w: 2, a: 1 - crackK });
      }
      if (crackK > 0.05) {
        K.luminaBranch(fr, [[W / 2 - 78, 330], [W / 2 - 18, 420], [W / 2 + 38, 468], [W / 2 + 80, 600]], crackK, {
          color: PAL.red, w: 3.2,
        });
        K.stampSeal(fr, W / 2 + 280, 440, L(['裸', '奔', '碎', '屏'], ['FA', 'IL']), crackK, { hw: 36 });
      }
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = "MURPHY'S LAW";
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · SYSTEMS & PROBABILITY',
      zh: L('墨菲定律', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('它从不诅咒任何人 · 只是在惩罚侥幸心理', 'No Curse · Punishing Wishful Thinking'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'MX981 Rocket Sled Test (1949)', L('爱德华·墨菲', 'Edward A. Murphy Jr.'), 'MURPHY’S LAW', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Rocket Sled Track + 16 Sensors all wired backward -> 0.00 reading */
  function drawB04to07(fr, t, a, b04, b05, b06, b07) {
    const sledX = lerp(340, 1520, E.out3(ss(t, b04.a, b05.a)));
    const flipAll = ss(t, b06.a, b06.a + 1.2);
    const quoteK = ss(t, b07.a, b07.a + 1.0);
    fr.g({ a }, () => {
      K.citation(fr, 'Edwards AFB · MX981 Test (1949)', L('爱德华兹空军基地', 'Edwards Air Force Base'), '16 SENSORS REVERSED', a);
      fr.text(L('1949 年 MX981 火箭雪橇 · 16 组安全带传感器', '1949 MX981 Rocket Sled · 16 Harness Sensors'), W / 2, 195, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.goldHi });

      // Rocket sled rail + nose cone passing cleanly above sensors
      fr.line(300, 275, 1620, 275, { w: 2, color: PAL.faint });
      fr.poly([[sledX - 45, 250], [sledX + 45, 250], [sledX + 68, 266], [sledX - 45, 272]], {
        close: true, fill: '#2B1F0F', color: PAL.goldHi, w: 2,
      });

      for (let i = 0; i < 16; i++) {
        const col = i % 8, row = Math.floor(i / 8);
        const sx = W / 2 - 420 + col * 120;
        const sy = 355 + row * 112;
        const isBad = flipAll > i / 16;
        const c = isBad ? PAL.red : PAL.gold;
        fr.circle(sx, sy, 26, { color: c, w: 2.2, fill: isBad ? '#240B07' : '#171008' });
        fr.text(isBad ? L('反', 'REV') : L('正', 'OK'), sx, sy + 1, { font: isEn ? 'mono' : 'serifm', size: isEn ? 17 : 22, color: c });
      }
      K.nakedMetric(fr, W / 2, 625, flipAll > 0.5 ? '0.00' : L('待测', 'READY'),
        quoteK > 0.3 ? L('只要存在做错的接法，迟早有人会全装反', 'If it can be wired wrong, someone eventually will') : (flipAll > 0.5 ? L('16 个传感器全部装反 · 读数彻底归零', 'All 16 Sensors Wired Backward · Zero Reading') : L('每个接头都有正反两种接法', 'Two Ways to Plug Every Sensor')), {
          size: isEn && flipAll <= 0.5 ? 72 : 96, labelSize: isEn ? 26 : 28, color: flipAll > 0.5 ? PAL.red : PAL.dim, accent: PAL.red,
        });
    });
  }

  /* Scene 5 (B08-B13): Compound Probability Curve 1 - (0.99)^200 = 86.6% + Anxiety Shake */
  function drawB08to13(fr, t, a, b08, b09, b10, b11, b13) {
    const curveK = E.out3(ss(t, b09.a, b10.a));
    const shakeK = ss(t, b11.a, b13.a);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      K.citation(fr, 'P = 1 - (1 - 0.01)^N', L('复合概率与记忆偏误', 'Compound Odds & Memory Bias'), 'PROBABILITY INEVITABILITY', a);
      fr.text(L('并非玄学诅咒 · 1% 的漏洞重复 200 次就会变成大概率灾难', 'Not a Curse · A 1% Flaw Repeated 200 Times Becomes Likely'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });

      // Left exponential cumulative risk curve
      const gx = 320, gy = 610, gw = 580, gh = 290;
      fr.line(gx, gy, gx + gw, gy, { w: 2, color: PAL.faint });
      fr.line(gx, gy, gx, gy - gh, { w: 2, color: PAL.faint });
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const u = (i / 20) * curveK;
        const p = 1 - Math.pow(0.99, u * 200);
        pts.push([gx + u * gw, gy - p * gh]);
      }
      K.luminaBranch(fr, pts, 1, { color: PAL.red, w: 3.5 });
      fr.text(L('N = 200 次重复', 'N = 200 Repetitions'), gx + gw - (isEn ? 105 : 70), gy + 32, { font: 'serifr', size: 22, color: PAL.dim });

      // Right 86.6% KPI & Anxiety reinforcement note
      K.nakedMetric(fr, 1340, 420, `${(86.6 * Math.max(0.15, curveK)).toFixed(1)}%`,
        shakeK > 0.25 ? L('越害怕失误越手抖 · 侥幸心理罚单', 'Fear Makes Hands Shake · Wishful Thinking Tax') : L('1% 小隐患在 200 次重复后的必然暴雷率', 'Failure Odds After 200 Tries at 1% Risk'), {
          size: 112, labelSize: isEn ? 24 : 26, color: PAL.red, accent: PAL.red, badge: L('爆', '!'), a,
        });
      fr.glow(1340, 420, 120 + pulse * 18, PAL.red, 0.12 * curveK);
    });
  }

  /* Scene 6 (B14-B16): Engineer's Defensive Blueprint (Asymmetrical Poka-Yoke + Double Backup) */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const fixK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 465, 250 + pulse * 20, PAL.gold, 0.14 * fixK);
      fr.text(L('别祈祷风平浪静 · 像工程师一样在船底备好救生艇', "Don't Pray for Calm Seas · Pack a Lifeboat Like an Engineer"), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      const cards = [
        { x: 420, badge: L('一', '1'), title: L('防呆物理接口', 'Error-Proof'), desc: L('只留唯一正确接法 · 装反插不进', 'One way to plug · impossible backward') },
        { x: 960, badge: L('二', '2'), title: L('核心双备份', '2× Backups'), desc: L('把单点失误概率压低到万分之一', 'Cut single-point risk to 1 in 10,000') },
        { x: 1500, badge: L('三', '3'), title: L('起飞检查清单', 'Checklists'), desc: L('用白纸黑字流程杜绝侥幸', 'Written steps beat wishful memory') },
      ];
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const ca = ss(t, b14.a + i * 1.1, b14.a + i * 1.1 + 0.8);
        K.nakedMetric(fr, c.x, 470, c.title, c.desc, {
          font: isEn ? 'latinm' : 'serif', size: isEn ? 44 : 54, labelSize: isEn ? 21 : 24, color: PAL.goldHi, accent: PAL.gold, badge: c.badge,
          a: Math.max(0.25, ca) * a,
        });
      }
      if (fixK > 0.3) {
        K.stampSeal(fr, 1525, 270, L(['万', '无', '一', '失'], ['SA', 'FE']), (fixK - 0.3) / 0.7, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '墨菲定律',
      enTitle: "Murphy's Law",
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '墨菲定律',
      exportEn: 'Murphys_Law',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06'), b07 = bt('B07');
      const b08 = bt('B08'), b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b13 = bt('B13');
      const b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b08.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b14.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b05, b06, b07);
      if (a5 > 0.01) drawB08to13(fr, t, a5, b08, b09, b10, b11, b13);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.2, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 1.5, 'thud', { gain: 0.75 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.2, 'tock', { gain: 0.7 });
      fr.sfx(b09.a, 'rise', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
