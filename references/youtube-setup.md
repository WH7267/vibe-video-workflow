# Stage 2: YouTube Data API v3 Scheduled Upload Setup Guide

`scripts/youtube_upload.py` automates scheduled uploads of all 30 Chinese (`--lang zh`) and 30 English (`--lang en`) videos using `publish.md` / `publish_en.md` titles, descriptions, hashtags, and resumable upload checkpoints.

## 1. One-Time Google Cloud Console Setup (~3 minutes)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create (or select) a project (e.g., `vibe-catpedia-uploader`).
2. Go to **APIs & Services → Library**, search **YouTube Data API v3**, and click **Enable**.
3. Go to **APIs & Services → OAuth consent screen**:
   - Choose **External** → fill App name (`Vibe Catpedia Uploader`) & your email.
   - Under **Test users**, add the Google account(s) that own your Chinese and English YouTube channels (this avoids needing Google app verification while in Testing mode).
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Desktop app**.
   - Download the JSON file and save it locally as:
     `secrets/youtube_client_secret.json` (`secrets/` is gitignored and never pushed).

## 2. Pre-Flight Dry Run (Safe, Zero Quota Used)

```powershell
# Verify all 30 ZH videos & schedule slots (1/day at 20:00 Beijing time)
python scripts/youtube_upload.py --lang zh --start-at 2026-12-14T20:00:00+08:00 --limit 30 --dry-run

# Verify all 30 EN videos & schedule slots (1/day at 09:00 US Eastern)
python scripts/youtube_upload.py --lang en --start-at 2026-12-14T09:00:00-05:00 --limit 30 --dry-run
```

## 3. Running Scheduled Uploads & Quota Notes

- **Default Daily Quota**: A new Cloud project allows `10,000` units/day; each `videos.insert` uses `~1,600` units (**max 5–6 uploads per day per Cloud project**).
- Run `--limit 5` once per day (checkpoints in `secrets/youtube_state_zh.json` and `secrets/youtube_state_en.json` automatically resume from where you left off):

```powershell
# Upload next 5 Chinese videos & schedule 24h apart
python scripts/youtube_upload.py --lang zh --start-at 2026-12-14T20:00:00+08:00 --limit 5

# Upload next 5 English videos (separate OAuth token_en.json -> pick EN channel in browser popup)
python scripts/youtube_upload.py --lang en --start-at 2026-12-14T09:00:00-05:00 --limit 5
```

- **Important OAuth Note**: Unverified Cloud apps in **Testing** mode set uploaded videos to `private` if restricted until audit OR allow scheduling `private -> publishAt`; test with `--limit 1` first to confirm scheduled `publishAt` unlocks cleanly on your channel.
