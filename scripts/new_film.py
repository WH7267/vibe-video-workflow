# -*- coding: utf-8 -*-
"""Scaffold a new Vibe Knowledge Studio film project.

Usage:
  python scripts/new_film.py --list-styles
  python scripts/new_film.py --describe-style night
  python scripts/new_film.py projects/my_topic --style obsidian --mode narrated --title "片名" --duration 90
  python scripts/new_film.py projects/my_topic --style hud --mode narrated --title "片名" --duration 60
"""
import argparse
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STYLES_FILE = ROOT / "engine/styles.json"


def load_styles():
    data = json.loads(STYLES_FILE.read_text(encoding="utf-8"))
    return {s["id"]: s for s in data["styles"]}


def main():
    parser = argparse.ArgumentParser(description="Scaffold a Vibe Knowledge Studio project")
    parser.add_argument("project", nargs="?", help="Target project directory")
    parser.add_argument("--style", default="obsidian", help="Style ID (default: obsidian black/gold/amber; see --list-styles)")
    parser.add_argument("--mode", default="narrated", choices=("narrated", "silent"), help="Edge-TTS narrated film (default) or silent subtitle film")
    parser.add_argument("--title", default="未命名专题", help="Film Chinese title")
    parser.add_argument("--en-title", default="Untitled Topic", help="Film English title")
    parser.add_argument("--duration", type=float, default=0.0, help="Min duration in seconds (0 = adaptive content duration snapped to 4-bar phrase)")
    parser.add_argument("--fps", type=int, default=30, help="Frame rate")
    parser.add_argument("--author", default="猫知大赏", help="Author watermark")
    parser.add_argument("--list-styles", action="store_true")
    parser.add_argument("--describe-style", help="Show details of a style")
    args = parser.parse_args()

    styles = load_styles()
    if args.list_styles:
        for sid, s in styles.items():
            print(f"{sid:14s} | {s['name']} ({s['en_name']}) | {', '.join(s['use_cases'])}")
        return
    if args.describe_style:
        s = styles.get(args.describe_style)
        if not s:
            sys.exit(f"Unknown style: {args.describe_style}")
        print(json.dumps(s, ensure_ascii=False, indent=2))
        return
    if not args.project:
        sys.exit("Specify a project directory or --list-styles")
    if args.style not in styles:
        sys.exit(f"Unknown style '{args.style}'. Run --list-styles")

    proj = Path(args.project).resolve()
    proj.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / "engine/index.html", proj / "index.html")
    prof = styles[args.style]

    if not (proj / "facts.md").exists():
        (proj / "facts.md").write_text(
            f"# 《{args.title}》事实核查表\n\n"
            "## 一句话论点\n- （填：观众看完只能带走的一句话）\n\n"
            "## 核心比喻与日常形象\n- 形象：（填：外行一眼认得的东西，不使用点线圈代指）\n- 锚点：（填：观众生活里见过的一件事）\n\n"
            "## 事实与出处清单\n| 编号 | 事实 / 年份 / 人名 / 数字 | 出处（论文 / 书籍 / 机构） | 把握程度 |\n|---|---|---|---|\n"
            "| F1 | | | |\n\n"
            "## 示意声明\n- （列出画面中做了比例压缩或模拟简化的部分）\n",
            encoding="utf-8",
        )

    if not (proj / "storyboard.md").exists():
        (proj / "storyboard.md").write_text(
            f"# 《{args.title}》分镜表\n\n"
            f"- **模式**：{args.mode}\n"
            f"- **风格**：{args.style}（{prof['name']}）\n"
            f"- **时长**：{f'{args.duration:g}s+' if args.duration > 0 else '活性时长（结尾仅留 3–5 秒收束，按 1 小节 2.13s 对齐）'} · 112.9 BPM 卡点 · {args.fps} fps\n\n"
            "| # 时间 | 字幕 / 旁白 | 画法（六选一/不画） | 屏上是什么，在干什么 | 屏上小字 | 观众明白了什么 | 声音 |\n"
            "|---|---|---|---|---|---|---|\n"
            "| 1 · 0.4-4.2 | （黄金开场钩子 <=15字：零行话、只画1个单焦点动作且必须与片名同题） | 亲自试 | | | （外行3秒能看懂的问题） | chord + tick |\n"
            "| 2 · 4.25-8.4 | （日常反直觉结果：用生活数字/现实反差把悬念拉满，禁概念词） | 照着句子画 | | | | tick |\n"
            "| 3 · 8.5-12.7 | （片名卡：~8.5s 第4小节卡点破题，才正式亮出主题/公式名） | 只上字 | | | | bloom |\n",
            encoding="utf-8",
        )

    if not (proj / "publish.md").exists():
        (proj / "publish.md").write_text(
            f"# 发布包 · 《{args.title}》\n\n"
            f"**标题建议**：Vibe知识大赏 | 《{args.title}》？（补一句反直觉钩子）\n\n"
            "**简介**：\n（2-3 句核心概括，带一个具体年份+人名+反直觉结论）\n\n"
            "**话题标签**：\n`#vibe知识大赏 #AI把知识拍成大片了 #知识科普`\n",
            encoding="utf-8",
        )

    if args.mode == "narrated" and not (proj / "narration.json").exists():
        nar = {
            "voice": "zh-CN-YunxiNeural",
            "rate": "+8%",
            "en_voice": "en-US-AndrewNeural",
            "en_rate": "+5%",
            "lead": 0.40,
            "gap": 0.30,
            "beats": [
                {"id": "B01", "text": "把这里换成一眼看懂的一句大白话钩子。", "en": "Open with one plain concrete hook sentence."},
                {"id": "B02", "text": "为什么看起来很划算，结果却恰恰相反？", "en": "Why does the obvious choice backfire completely?"},
            ],
        }
        (proj / "narration.json").write_text(json.dumps(nar, ensure_ascii=False, indent=2), encoding="utf-8")

    if not (proj / "film.js").exists():
        profile_json = json.dumps(prof, ensure_ascii=False)
        (proj / "film.js").write_text(
            f"/* 《{args.title}》 — style={args.style}, mode={args.mode}\n"
            f" * {args.en_title}\n"
            " * Bilingual independent modes: ?lang=zh (default) | ?lang=en\n"
            " */\n"
            "(function () {\n"
            "  'use strict';\n"
            "  const { W, H, clamp, lerp, seg, ss, E, fade, rgba, mix } = VK;\n"
            "  const K = VKit;\n"
            "  const QS = new URLSearchParams(location.search);\n"
            "  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';\n"
            f"  const PROFILE = {profile_json};\n"
            "  const FALLBACK_SUBS = [\n"
            "    // 黄金8秒钩子：<=15字大白话、0行话、单焦点动作、与片名同题；随后在片名卡破题\n"
            "    { id: 'B01', a: 0.4, b: 4.15, zh: '把这里换成一眼看懂的一句{大白话钩子}。', en: 'Open with one {plain concrete action}.' },\n"
            "    { id: 'B02', a: 4.25, b: 8.4, zh: '为什么看起来划算，结果却{反直觉}？', en: 'Why does the obvious choice {backfire}?' },\n"
            "  ];\n"
            "  // 有旁白模式自动加载 tts.py 生成的 audio/timeline_<lang>.json 对齐每句真实起止时间\n"
            "  const TL = VK.loadTimeline(LANG);\n"
            "  const SUBS = VK.subsFromTimeline(TL, FALLBACK_SUBS);\n"
            "  const TITLE_AT = (SUBS[1] ? SUBS[1].b + 0.15 : 8.5);\n"
            "  const MARKS = [\n"
            "    { t: 0.4, no: '01', zh: '引', en: 'HOOK' },\n"
            "  ];\n"
            "  /* Content-driven adaptive timing: aligned to narration + 3-5s outro, snapped UP to 1-bar beat @ 112.9 BPM */\n"
            "  const LAST_SUB_END = SUBS.length ? SUBS[SUBS.length - 1].b : 12;\n"
            f"  const CONTENT_END = Math.max({args.duration}, (TL && TL.total_dur ? TL.total_dur + 1.8 : 0), LAST_SUB_END + 3.0, 12);\n"
            "  const T = VK.snapBars(CONTENT_END, 112.9, 1);\n"
            "  const { bpm: BPM, beat: BEAT, bar: BAR, dur: DUR, bT } = T;\n\n"
            "  VK.film({\n"
            "    dur: DUR,\n"
            f"    fps: {args.fps},\n"
            f"    world: '{prof['world']}',\n"
            f"    meta: {{ root: 0, drone: 1, bpm: BPM, bars: T.bars, exportZh: {json.dumps(args.title, ensure_ascii=False)}, exportEn: {json.dumps(args.en_title, ensure_ascii=False)} }},\n"
            "    draw(fr, t) {\n"
            "      VStyles.apply(fr, PROFILE, t);\n"
            "      K.watermark(fr, null, 0.85, { lang: LANG });\n"
            "      K.chapterMark(fr, t, MARKS, DUR, { theme: PROFILE.id });\n\n"
            "      // Lock key scene cuts & SFX onto narration beats / 112.9 BPM (black-gold gilt title card)\n"
            "      if (t >= TITLE_AT && t <= TITLE_AT + BAR * 2.5) {\n"
            f"        K.titleGilt(fr, t - TITLE_AT, {{ la: LANG === 'en' ? 'VIBE CATPEDIA' : '猫知大赏 · VIBE CATPEDIA', zh: LANG === 'en' ? {json.dumps(args.en_title, ensure_ascii=False)} : {json.dumps(args.title, ensure_ascii=False)}, tag: LANG === 'en' ? 'CORE QUESTION' : '副标题', tagDy: 190, size: LANG === 'en' ? 104 : 132, track: LANG === 'en' ? 6 : 16, a: fade(t, TITLE_AT, TITLE_AT + BAR * 2.5, 0.45, 0.55) }});\n"
            "      }\n"
            "      fr.sfx(0.4, 'chord', {});\n"
            "      fr.sfx(TITLE_AT, 'bloom', {});\n\n"
            "      VStyles.caption(fr, t, SUBS, PROFILE, { lang: LANG });\n"
            "    },\n"
            "  });\n"
            "})();\n",
            encoding="utf-8",
        )
    print(f"Scaffolded project at {proj} (style={args.style}, mode={args.mode})")


if __name__ == "__main__":
    main()
