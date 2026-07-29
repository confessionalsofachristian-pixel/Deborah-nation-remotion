# Elevate Circle Discord Bot

Implements Option B from the playbook ("Part 5 — Connecting Claude to the
Discord"): a real Discord bot that watches your server and, every Sunday
night, exports a weekly engagement report to a Google Sheet:

- Member list + when they joined
- Messages posted per member this week
- Who posted in `#wins-and-checkins`
- Voice minutes spent in `🔊 The Round Table`

**Important limitation:** Discord's API doesn't expose historical voice-channel
logs. Voice minutes can only be tracked for time the bot is actually online, so
it needs to run continuously (see "Hosting it" below), not just once a week.

## 1. Create the Discord bot

1. https://discord.com/developers/applications → **New Application** → name it
   (e.g. `Elevate Circle Bot`).
2. **Bot** tab → **Reset Token** / **Copy** to get your bot token. Keep this secret.
3. Still on the Bot tab, under **Privileged Gateway Intents**, enable
   **Server Members Intent**. (Message Content intent is not needed.)
4. **OAuth2 → URL Generator** → scope `bot` → permissions: `View Channels`,
   `Read Message History`, `Connect`, `Send Messages` → copy the generated URL,
   open it, pick your server, Authorize.
5. Get your server's ID: in Discord, enable **Settings → Advanced → Developer
   Mode**, then right-click the server icon → **Copy Server ID**.

## 2. Set up the Google Sheet

1. Create a new Google Sheet (any name), open it, copy the ID out of the URL:
   `https://docs.google.com/spreadsheets/d/THIS_PART_IS_THE_ID/edit`
2. In [Google Cloud Console](https://console.cloud.google.com/): create a
   project (or use an existing one) → enable the **Google Sheets API** and
   **Google Drive API**.
3. **APIs & Services → Credentials → Create Credentials → Service account**.
   Give it any name, no roles needed.
4. Open the new service account → **Keys → Add Key → Create new key → JSON**.
   Download it and save it in this folder as `credentials.json`.
5. Open `credentials.json`, copy the `client_email` value, then in your Google
   Sheet click **Share** and give that email address **Editor** access.

## 3. Configure and run

```bash
cd elevate-circle-discord-bot
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# edit .env: paste your bot token, server ID, and Google Sheet ID
# make sure credentials.json from step 2.4 is in this folder

python bot.py
```

The bot logs in and starts tracking. Test it without waiting for Sunday by
typing `!export_now` in any channel it can see (you need "Manage Server"
permission in Discord).

## Hosting it continuously

The bot needs to stay running all week to track voice time and pick up the
Sunday-night export. Options, roughly in order of effort:

- **Simplest**: leave it running on a machine that's always on, e.g.
  `nohup python bot.py &` or inside a `screen`/`tmux` session.
- **Small VPS** (DigitalOcean, Hetzner, etc.): run it as a `systemd` service so
  it restarts automatically on crash/reboot.
- **Managed platform** (Railway, Render, Fly.io): push this folder, set the
  env vars from `.env.example` in their dashboard, run `python bot.py` as a
  worker process. Also upload `credentials.json` as a secret file/mount.

## Config reference (`.env`)

| Variable | Meaning |
|---|---|
| `DISCORD_BOT_TOKEN` | Bot token from step 1 |
| `GUILD_ID` | Your server's ID |
| `WINS_CHANNEL_NAME` | Channel name to check for check-ins (default `wins-and-checkins`) |
| `VOICE_CHANNEL_NAME` | Voice channel to track (default `The Round Table`) |
| `EXPORT_HOUR` | Hour (0–23, Europe/London time) the Sunday export runs |
| `GOOGLE_SHEET_ID` | Target Google Sheet ID |
| `GOOGLE_CREDENTIALS_FILE` | Path to the service account JSON (default `credentials.json`) |
| `VOICE_STATE_FILE` | Local file the bot uses to persist voice sessions between restarts |
