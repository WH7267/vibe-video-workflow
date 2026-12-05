# Vibe Video Workflow (`vibe-knowledge-studio`)

当你在本工作区创作新的「Vibe 知识大赏」科普/历史/财经短片时，必须遵循以下已验证定稿规范：

1. **阅读主流程**：先读 [SKILL.md](SKILL.md)、[references/visualization-design.md](references/visualization-design.md) 与 [references/engine-api.md](references/engine-api.md)。
2. **双语独立成片、活性时长与双行字幕**：每次创作必须同时输出 **中文独立版（`--lang zh`）** 与 **英文独立版（`--lang en`）**，保持真实论文/文献考据，画面节奏稳重清晰。**采用“活性时长 + 照样规范卡点”**：严禁为了凑 2 分钟/56 小节而压缩公式或案例；先把主题、生活例子与公式代入演示完全讲透，再通过 `VK.snapBars(contentEnd, 112.9, 4)` **向上对齐最近的 4 小节乐句（`~8.5s` 整数倍）**并用 `bT(bar)` 卡拍转场（`audio.py` 自动循环配乐适配任意时长）：
   - **中文版字幕**：上方中文主字幕（`42–48px`），下方英文第二翻译字幕（**`31px`**，即 `entropy_demo` 基准 `27px` 放大 15%）。
   - **英文版字幕**：上方英文主字幕（`43px`、`lorab` 加粗），下方中文第二翻译字幕（**`31px`**，`serifr`）。
   - 统一调用 `K.subs(fr, t, SUBS, style, { lang: LANG })` 或 `VStyles.caption(fr, t, SUBS, PROFILE, { lang: LANG })`。
3. **字卡与尺寸定稿参数**：成片固定 **`1920×1080 @ 30fps`**；中间主舞台字卡/图表/时间轴严格按 `references/visualization-design.md` 第五节大字号规范执行（标题 `30–34px`、行标签 `28–32px`、大数字 `50–122px`、正文 `24–28px`、注释不低于 `18–20px`），并同步加宽框体防裁切。
4. **固定品牌水印与默认配乐**：
   - 水印已内置于 `K.watermark(fr, null, 0.85, { lang: LANG })`（基于 `engine/brand/cat_logo.png` 鎏金坐猫星辉图标），自动同时绘制左上角 `30px` 精简标与右下角放大 10% 的 `46px` 半透明角标（中文版显示 `猫知大赏`，英文版显示 `Vibe Catpedia`）；**所有新片必须调用 `K.watermark`，禁止写死其他频道水印文字**。
   - `engine/audio.py` 默认使用 `assets/music/vibe_doc_112_9_aggro.m4a`（112.9 BPM 原创无版权曲）；必要时按 `references/google-flow-hybrid.md` 融入 1–2 个 Google Flow 电影镜头。
5. **渲染与自动按主题归档导出**：
   - **若当前运行在 Android / Termux / 无桌面环境（检测不到桌面 Chrome）**：**禁止在本地强跑 `render.py` 全片导出**。完成 `facts.md`、`storyboard.md`、`film.js` 后，直接执行 `git pull --rebase origin main && git add -A && git commit -m "feat: add <topic>" && git push origin main`——GitHub Actions 已开启监听 `projects/*/film.js`，**推送后会自动启动云端双语渲染并打包 MP4**，无需人工再去点按钮。
   - **若运行在 Windows / macOS / 桌面 Linux 本机**：在 `META` 中填好 `exportZh` 与 `exportEn` 主题文件名；运行 `python engine/render.py projects/<topic> --lang zh` 与 `python engine/audio.py projects/<topic> --lang zh`（已默认开启 `JPEG 96` 流 + 8 并发 + RTX NVENC）。Windows 本机混音完成后会**自动复制按主题命名的完整成片**至 **`F:\完整影片-CH\<中文主题>.mp4`** 与 **`F:\完整影片-EN\<English Topic>.mp4`**。
