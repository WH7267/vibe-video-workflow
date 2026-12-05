# 引擎 API 与 CLI 速查

## 一、`VK` 核心 API（`engine/vk.js`）

- `VK.film({ dur, fps, world, meta, draw(fr, t) })`：注册影片，暴露 `window.seek(t)`、`window.END`、`window.FPS`、`window.events()`。
- 时间与缓动：`clamp(x, a, b)`、`lerp(a, b, k)`、`seg(t, a, b)`、`smooth(x)`、`ss(t, a, b)`、`fade(t, a, b, fin, fout)`、`E.{lin, in2, out2, in3, out3, io3, out5, outExpo, outBack}`、`VK.snapBars(contentSec, bpm=112.9, unitBars=4)`（按内容时长向上对齐 4 小节乐句并输出 `{ dur, bars, bar, beat, bT }`）。
- 确定性随机：`VK.hash(n)`、`VK.rng(seed)`、`VK.noise1(x)`。
- 颜色与品牌：`VK.rgba(hex, a)`、`VK.mix(c1, c2, k)`、`VK.brandLogo()`（预解码完成的 `cat_logo.png`）。
- `fr`（`Frame` 实例）常用绘图方法：
  - `fr.g(o, fn)`：带 `{ a, at: [x,y], rot, s, blur, clip, add }` 的上下文包装
  - `fr.layer(o, fn)`：离屏临时画布整体透明/缩放/模糊合成
  - `fr.glow(x, y, r, color, a)`、`fr.spark(x, y, r, color, a)`、`fr.comet(x, y, len, r, color, a, ang)`、`fr.flash(a, color)`
  - `fr.line(x1, y1, x2, y2, o)`、`fr.poly(pts, o)`（`o.k` 控制 0..1 生长进度）、`fr.circle`、`fr.ellipse`、`fr.arc`、`fr.rect`、`fr.path`
  - `fr.text(str, x, y, o)`、`fr.chars(str, x, y, o, perFn)`
  - `fr.sfx(t, name, params)`：在 `draw` 中声明事件音效（`tick`, `soft`, `chord`, `bloom`, `rise`, `thud`, `tock`, `stamp`, `shimmer`, `hush`）
  - `fr.look.under(ctx, t)` / `fr.look.post(ctx, t)`：跳过中间辉光层，直接画在背景之后或画面最顶层

## 二、`VKit` 语法组件（`engine/vk-kit.js`）

- `VKit.subs(fr, t, SUBS, 'night'|'gilt'|'flat', { lang })`（双语双行字幕：中文版上中/下英，英文版上英/下中；下方第二翻译字幕固定 `31px`）
- `VKit.watermark(fr, handle, a, opts)`（固定绘制「猫知大赏 / Vibe Catpedia」左上 + 放大 10% 右下双角猫 Logo 水印；`opts.lang` 支持 `'zh'|'en'`）
- `VKit.chapterMark(fr, t, MARKS, end)`
- `VKit.hudYear(fr, t, CHAPTERS, end)`（带滚动里程表、文献出处与朱红印章）
- `VKit.titleNight(fr, lt, { badge, zh, sub, en, a })` / `VKit.titleGilt(fr, lt, { la, zh, tag, a })`
- `VKit.gauge(fr, x, y, w, h, title, val, maxVal, o)`
- `VKit.ruleCard(fr, cx, cy, w, h, title, body, o)`
- `VKit.numberLine(fr, x0, x1, y, o)`、`VKit.footnote(fr, text, a)`

## 三、`VStyles` 风格系统（`engine/vk-styles.js`）

- `VStyles.apply(fr, profile, t)`：设置背景、粒子/网格底纹、辉光与颗粒强度
- `VStyles.caption(fr, t, SUBS, profile, { lang })`（自适应渲染双语双行字幕，下方翻译 `31px`）
