---
name: vibe-knowledge-studio
description: >
  全流程「猫知大赏 / Vibe Catpedia」中/英双语科普短片工作流。
  当用户要制作新主题短片、续做 Vibe 知识大赏/猫知大赏、生成 1080p Canvas 动画、植入猫水印或触发云端渲染时启用。
---

# 猫知大赏 / Vibe Catpedia 工作室统一入口（仓库内同步版）

1. 先同步并阅读仓库根目录的 [GEMINI.md](../../../GEMINI.md)、[SKILL.md](../../../SKILL.md) 与 [references/visualization-design.md](../../../references/visualization-design.md)。新建专题目录统一命名为 **`projects/<中文主题>_<英文简写>`**（如 `projects/最大化陷阱_maximizers_trap`）。
2. 遵循全部已验证定稿规范（已全部固化锁定）：
   - **固定画幅**：`1920×1080 @ 30fps`。
   - **固定黑/金/褐主风格（`obsidian`）、具象器物与零重叠标准**：默认使用 `obsidian`（「黑金丝绒」：深黑褐底 `#060403` + 微暖琥珀光池 + 香槟金细线 + 朱红点缀，禁止偏蓝 `night`）。禁止大圆角 UI 方框、禁止中文画面堆大写英文标签；**严禁拿 `giltCoin`/单圆/纯数字敷衍实物**（蛋糕用 `K.cakeSlice`、冲突用 `K.radarChart`、鳄鱼用 `K.alligatorBite`、饮品时间用 `K.milkTeaCup`/`K.hourglass`、时钟画真实表盘）；中心主角应饱满展开在安全舞台（`x: 240..1680, y: 170..790`），禁止线条穿字、圆内文字溢出、极暗红字或左右面积与数字反串；单屏静止不超 `2.5s`。**严禁 3–5 句以上旁白停在同一张静态多框/字卡图上只靠微弱呼吸光撑 20–45 秒**：共享大舞台跨多句时，必须每句驱动一次可见状态跃迁——依次点亮当前讲到的环节、动态长出导视箭头 `K.luminaBranch` 指过去、退暗已讲完项，或切入该句对应的新类比道具。
   - **科普大白话因果与比喻自检**：所有大纲/旁白/屏上标签必须因果完整、贴近生活常识、音画称呼严格一致（如孩子分蛋糕标“孩子 A/B”不标“甲方/乙方”，规则自驱不用外罚例子，标点与简体汉字无歧义），并必须经 `--stills 2.0 6.5 23.0` 截屏人眼/AI 读图核对后再出片。
   - **大纲与金句 10% 灵动润色权**：用户提供的大纲/黄金句（如 Gemini App 文案）保持 **90% 主干还原**，允许最多 **10%** 的字句衔接与开场节奏灵动微调，不被文字死框限制创意。
   - **活性时长 + 3–5 秒片尾收束**：不设固定小节上限；先按外行易懂节奏写透剧本，再按 `LAST_SUB_END + 3.0` 调 `VK.snapBars(CONTENT_END, 112.9, 1)` 按单小节（`2.13s`）收尾，片尾停留控制在 **3–5 秒**。
   - **黄金 8 秒大白话开场钩子 + 3 秒路人盲测**：`0–3s` 单视觉焦点 + `<=15` 字大白话；前 10 秒零行话；片名与前 5 秒画面强绑定；可在 `~8.5s`（`bT(4)`）落片名卡提速破题；必跑 `--stills 2.5` 确认外行 3 秒能懂。
   - **中/英独立双语成片 + 双语双行字幕**：中文版上方中文（`42–48px`）、下方英文（**`34px`**，较 `31px` +10%）；英文版上方英文（`lorab` `43px`）、下方中文（`31px`）。统一调用 `K.subs` / `VStyles.caption`。
   - **默认有旁白模式 + 更低恒定底音 BGM（再降 15%）**：默认启用 `--mode narrated`（`narration.json`，中文 `zh-CN-YunxiNeural` + 英文 `en-US-AndrewNeural`），`tts.py` 先生成时间轴后由 `VK.loadTimeline(LANG)` 驱动字幕；`audio.py` 对 BGM 不做起伏闪避，直接以 **`--tts-bed-db -12.0`**（纯配乐 `--bgm-db -8.5`）恒定保持在柔和清晰的背景底音音量。
   - **中间字卡大字号**：标题 `30–34px`、标签 `28–32px`、大数字 `50–122px`、正文 `24–28px`、注释 `>= 18–20px`。
   - **固定双角猫水印（方案 1 鎏金坐猫星辉）**：必须调用 `K.watermark(fr, null, 0.85, { lang: LANG })`（左上 `30px` 图标 + `猫知大赏 · Vibe Catpedia` / `Vibe Catpedia · @VibeCatpedia`；右下放大 10% 为 `46px` 图标 + `20px` `猫知大赏` / `Vibe Catpedia`）。
   - **默认配乐**：`assets/music/vibe_doc_112_9_aggro.m4a`。
   - **按主题自动归档（Windows）**：`META` 填 `exportZh` / `exportEn`，本地 `audio.py` 自动复制至 `F:\完整影片-CH\` 与 `F:\完整影片-EN\`。
   - **默认全片渲染只走云端 Modal（严禁本机重复渲染）**：写完 `projects/<topic>/` 后**只执行** `git pull --rebase origin main && git add projects/<topic> && git commit -m "feat: add <topic>" && git push origin main`，`.github/workflows/render.yml` 会自动调度 `engine/modal_render.py` 多容器并发渲染双语成片、完成 `qa.py` 质检并发布至 **GitHub Release**（直接下载 `.mp4`，无需解压；中文版自动转拼音命名 `<PinYin>_zh.mp4` 防止被 GitHub 过滤汉字变成 `zh.mp4`，Release 正文附中文原标题对照）。**除非用户明确要求“本地渲染”，否则禁止在本机或平板启动全片 `render.py`**。
