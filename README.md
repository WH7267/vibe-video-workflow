# Vibe Video Workflow (`vibe-knowledge-studio`)

全流程 **「Vibe 知识大赏」AI 动态科普短片生产工作流**（1920×1080 @ 30fps）：
支持 **中文 / 英文独立成片双版本**、**无旁白电影感（`silent`）与 Edge-TTS 旁白（`narrated`）双模式**、**原创无版权 NumPy BGM 合成**，以及 **GitHub Actions 云端一键出片（手机端可触发下载）**。

---

## 一、 已固化的核心工程与素材

| 路径 | 说明 | 状态 |
|---|---|---|
| `SKILL.md` | 7 步标准流与 8 条核心铁律（含中心字卡大字号规范） | ✅ 固化 |
| `references/visualization-design.md` | 讲解设计、七列分镜表、1920×1080 字号/框体参数规范 | ✅ 固化 |
| `references/engine-api.md` | `VK` / `VKit` / `VStyles` JS API 与 CLI 速查 | ✅ 固化 |
| `references/google-flow-hybrid.md` | Google Flow 电影感空镜混合工作流规范 | ✅ 固化 |
| `engine/` | `vk.js`、`vk-kit.js`、`vk-styles.js`、`styles.json`、`render.py`、`modal_render.py`、`audio.py`、`synth_bgm.py`、`tts.py`、`qa.py` | ✅ 固化 |
| `assets/music/vibe_doc_112_9_aggro.m4a` | **默认背景音**（112.9 BPM 纪录片强推动力原创无版权音轨） | ✅ 默认 |
| `assets/music/vibe_doc_112_9.m4a` | 标准版 112.9 BPM 纪录片原创背景音 | ✅ 备用 |
| `assets/brand/` | **猫知大赏 / Vibe Catpedia 品牌原图**：频道头像 `cat_avatar.jpg` 与 1024px 透明底 `cat_logo_transparent.png` | ✅ 固化 |
| `engine/brand/cat_logo.png` | 引擎内置预解码鎏金坐猫星辉水印图标（左上 30px + 右下放大 10% 至 46px 双角固定） | ✅ 固化 |
| `examples/entropy_demo/` | 《为什么房间总会变乱？》60 秒标杆示例工程（含事实表、分镜、脚本） | ✅ 已验证 |
| `projects/survivorship_bias/` | 《幸存者偏差》中/英独立双版 145 秒完整工程（大字卡 + `lorab` 加粗 + 猫水印） | ✅ 已通过质检 |
| `projects/kelly_criterion/` | 《凯利公式》中/英独立双版 119 秒完整工程（由平板 Termux `agy` 创建 + 猫水印） | ✅ 已同步云端 |
| `.github/workflows/render.yml` | GitHub 云端渲染工作流（Ubuntu + Chromium + FFmpeg + 自动打包 MP4） | ✅ 云端就绪 |

---

## 二、 本地快速使用（Windows / macOS / Linux）

```bash
# 1. 创建新专题骨架
python scripts/new_film.py projects/my_topic --style gilt --mode silent --title "片名" --duration 120

# 2. 浏览器实时预览（支持 ?lang=zh 或 ?lang=en）
python engine/render.py projects/my_topic --serve

# 3. 抽帧与动态检查（遮住底部字幕过三问）
python engine/render.py projects/my_topic --lang zh --stills 35.0 98.0 114.0
python engine/render.py projects/my_topic --lang en --stills 35.0 98.0 114.0
python engine/render.py projects/my_topic --det

# 4. 多进程全片渲染（JPEG 流 + 8 并发；本机驱动升级至 610+ 后自动启用 RTX NVENC）+ 混音 + 自动质检
# 注：Windows 本机混音完成且存在 F:\ 时，会自动将主题命名成片备份到 F:\完整影片-CH\ 与 F:\完整影片-EN\
python engine/render.py projects/my_topic --lang zh
python engine/render.py projects/my_topic --lang zh --events
python engine/audio.py projects/my_topic --lang zh
python engine/qa.py projects/my_topic/renders/final_zh.mp4
```

---

## 三、 云端 Modal 并发出片（电脑 / 平板通用，免开笔电）

1. **Modal 分布式切片并发 + GitHub Release 直链下载**
   - 在电脑 AGY 或平板 Termux AGY 写完 `projects/<topic>/` 并 `git push` 后，`.github/workflows/render.yml` 会自动调度 **`engine/modal_render.py`**（若未配置 Modal Secret 则自动回退至 GitHub Runner）。
   - Modal 会使用预烘焙好的缓存镜像（Chrome + FFmpeg + OFL 字体），先跑 `--det` 校验（若有 `narration.json` 则先跑 `tts.py`），再把中/英双版切分成最多 24 片/语言并发渲染，最后无损拼合、混音、`qa.py` 质检。
   - 成品 `final_zh.mp4` / `final_en.mp4` 会同时打包为 **Artifact** 并直接发布到 **GitHub Release**（平板点开链接即可直接下载或播放 `.mp4`，无需解压）。
   - 也可在仓库 **Actions → `Cloud Render Vibe Video` → `Run workflow`** 手动选择项目、语言、BGM 及运行后端（`auto` / `modal` / `github`）。
2. **音乐资产再合成**
   ```bash
   python engine/synth_bgm.py assets/music/vibe_doc_112_9_aggro.m4a --bars 72 --preset aggro
   ```
