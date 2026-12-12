# 阶段二：YouTube Data API v3 定时排期上传配置指南（中文界面版）

[scripts/youtube_upload.py](../scripts/youtube_upload.py) 可自动读取 `F:\完整影片-CH`（中文版）与 `F:\完整影片-EN`（英文版）中的全套成片，配合每期目录下的 `publish.md` / `publish_en.md` 自动解析标题、简介、标签与定时发布时间（`publishAt`），并支持断点续传。

---

## 一、首次配置 Google Cloud 控制台（约 2–3 分钟，中文界面操作）

1. **打开 Google Cloud 控制台并新建/选择项目**
   - 访问 [Google Cloud Console](https://console.cloud.google.com/)，登录您的 Google 账号。
   - 点击页面左上角的项目下拉框 → 点击 **「新建项目」(New Project)**（例如命名为 `vibe-catpedia-uploader`）→ 点击 **「创建」**，创建后确认当前选中了该项目。

2. **启用 YouTube Data API v3**
   - 点击左上角菜单（`≡`）→ **「API 和服务」** → **「已启用的 API 和服务」**（或 **「库」 / Library**）。
   - 在顶部点击 **「+ 启用 API 和服务」**，搜索框输入 **`YouTube Data API v3`**。
   - 点开搜索结果中的 **YouTube Data API v3** → 点击蓝色按钮 **「启用」(Enable)**。

3. **配置 OAuth 同意屏幕（关键：把频道邮箱加进“测试用户”）**
   - 在左侧菜单点击 **「API 和服务」** → **「OAuth 同意屏幕」**（新版控制台也叫 **「Google Auth Platform」→「品牌设定 / 目标群体」**）。
   - **User Type / 目标群体** 选择 **「外部」(External)** → 点击 **「创建」**。
   - **应用信息**：应用名称填 `Vibe Catpedia Uploader`，用户支持电子邮件和开发者联系邮箱都填您自己的 Gmail，点击 **「保存并继续」**（“范围 / Scopes”页直接跳过点 **「保存并继续」**）。
   - 来到 **「测试用户」(Test users)** 页面 → 点击 **「+ ADD USERS / 添加用户」** → **填入拥有您中文 / 英文 YouTube 频道的 Google 邮箱** → 保存。
     > *说明：只要把自己加进测试用户，应用保持“测试中”即可直接给自己频道上传视频，不需要提交 Google 官方审核。*

4. **创建并下载“桌面应用”凭据**
   - 左侧菜单点击 **「API 和服务」** → **「凭据」(Credentials)**（或 Google Auth Platform → **「客户端」**）。
   - 点击顶部 **「+ 创建凭据」** → 选择 **「OAuth 客户端 ID」**。
   - **应用类型** 选择 **「桌面应用」(Desktop app)**，名称可保留默认或填 `Vibe Desktop`，点击 **「创建」**。
   - 在弹出框点击 **「下载 JSON」**，把下载的文件重命名并放到：
     `c:\Users\ahhao\.gemini\antigravity\scratch\vibe-knowledge-studio\secrets\youtube_client_secret.json`
     （`secrets/` 目录已在 `.gitignore` 中屏蔽，绝不会上传到 GitHub。）

---

## 二、安全预检（`--dry-run`，不会真实上传或消耗配额）

```powershell
# 预检中文版 30 期（例：自 2026-12-14 北京时间 20:00 起，每天 1 条）
python scripts/youtube_upload.py --lang zh --start-at 2026-12-14T20:00:00+08:00 --limit 30 --dry-run

# 预检英文版 30 期（例：自 2026-12-14 美东时间 09:00 起，每天 1 条）
python scripts/youtube_upload.py --lang en --start-at 2026-12-14T09:00:00-05:00 --limit 30 --dry-run
```

---

## 三、正式授权与定时排期上传

- **每日 API 配额说明**：Google Cloud 新项目默认每天 `10,000` 单位配额；每上传 1 条视频约消耗 `1,600` 单位（即**每天最多可传 5–6 条**）。
- 脚本会自动把已传序号记在 `secrets/youtube_state_zh.json` 与 `secrets/youtube_state_en.json`，下次继续跑 `--limit 5` 会自动从下一期接续，绝不重复上传：

```powershell
# 中文频道：先测试第 1 条（弹窗登录选择您的中文 YouTube 频道）
python scripts/youtube_upload.py --lang zh --start-at 2026-12-14T20:00:00+08:00 --limit 1

# 确认无误后每天跑一次传 5 条
python scripts/youtube_upload.py --lang zh --start-at 2026-12-14T20:00:00+08:00 --limit 5

# 英文频道：单独保存 token_en.json，首次弹出浏览器时选择英文频道即可
python scripts/youtube_upload.py --lang en --start-at 2026-12-14T09:00:00-05:00 --limit 1
```

> **提示（未审核应用首次实测必看）**：处于“测试中”的 OAuth 应用在首次调用上传后，请用 `--limit 1` 登录 YouTube Studio 检查一下这条视频是否正常处于“定时发布（Scheduled / 私享转公开）”状态；如果遇到接口提示未验证应用被锁成永久仅自己可见，可在 YouTube Studio 一键改排期，或在 Cloud 控制台申请配额/验证。
