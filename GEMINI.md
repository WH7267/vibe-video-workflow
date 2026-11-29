# Vibe Video Workflow (`vibe-knowledge-studio`)

当你在本工作区创作新的「Vibe 知识大赏」科普/历史/财经短片时，必须遵循以下已验证定稿规范：

1. **阅读主流程**：先读 [SKILL.md](SKILL.md)、[references/visualization-design.md](references/visualization-design.md) 与 [references/engine-api.md](references/engine-api.md)。
2. **双语独立成片**：每次创作必须同时输出 **中文独立版（`--lang zh`）** 与 **英文独立版（`--lang en`）**（非仅加字幕），保持真实论文/文献考据，英文主字幕使用 `lorab` 加粗，时长推荐 2–5 分钟把逻辑讲透，画面节奏保持稳重清晰。
3. **字卡与字幕定稿参数**：中间主舞台字卡/图表/时间轴严格按 `references/visualization-design.md` 第五节大字号规范执行（标题 `30–34px`、行标签 `28–32px`、大数字 `50–122px`、正文 `24–28px`、注释不低于 `18–20px`），并同步加宽框体防裁切。
4. **固定品牌水印与默认配乐**：
   - 水印已内置于 `K.watermark(fr, ...)`（基于 `engine/brand/cat_logo.png` 鎏金坐猫星辉图标），自动同时绘制左上角精简标与右下角放大 10% 半透明角标（中文版显示 `猫知大赏`，英文版显示 `Vibe Catpedia`）；**所有新片必须调用 `K.watermark(fr)`，禁止写死其他频道水印文字**。
   - `engine/audio.py` 默认使用 `assets/music/vibe_doc_112_9_aggro.m4a`（112.9 BPM 原创无版权曲）；必要时按 `references/google-flow-hybrid.md` 融入 1–2 个 Google Flow 电影镜头。
5. **渲染与云端导出（防平板卡死规范）**：
   - **若当前运行在 Android / Termux / 无桌面环境（检测不到桌面 Chrome）**：**禁止在本地强跑 `render.py` 全片导出**。完成 `facts.md`、`storyboard.md`、`film.js` 后，直接执行 `git pull --rebase origin main && git add -A && git commit -m "feat: add <topic>" && git push origin main`——GitHub Actions 已开启监听 `projects/*/film.js`，**推送后会自动启动云端双语渲染并打包 MP4**，无需人工再去点按钮。
   - **若运行在 Windows / macOS / 桌面 Linux 本机**：直接 `python engine/render.py projects/<topic> --lang zh`（已默认开启 `JPEG 96` 流 + 8 并发；本机驱动升级至 610+ 后自动启用 `h264_nvenc`）。
