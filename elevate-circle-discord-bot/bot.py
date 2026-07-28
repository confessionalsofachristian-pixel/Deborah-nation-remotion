"""
Elevate Circle engagement bot.

Watches the Discord server continuously and, every Sunday night (Europe/London
time), exports a weekly engagement report to a Google Sheet: member list,
messages posted per member, who posted in #wins-and-checkins, and voice
minutes spent in "The Round Table".

Voice time can only be measured for periods while this bot is actually
running — Discord's API does not expose historical voice-channel logs, so
the bot must stay online all week to track it.
"""

import json
import os
from datetime import datetime, time as dtime, timedelta
from zoneinfo import ZoneInfo

import discord
from discord.ext import commands, tasks
from dotenv import load_dotenv

from sheets import append_weekly_report

load_dotenv()

TOKEN = os.environ["DISCORD_BOT_TOKEN"]
GUILD_ID = int(os.environ["GUILD_ID"])
WINS_CHANNEL_NAME = os.environ.get("WINS_CHANNEL_NAME", "wins-and-checkins")
VOICE_CHANNEL_NAME = os.environ.get("VOICE_CHANNEL_NAME", "The Round Table")
EXPORT_HOUR = int(os.environ.get("EXPORT_HOUR", 23))
STATE_FILE = os.environ.get("VOICE_STATE_FILE", "voice_log.json")

UK_TZ = ZoneInfo("Europe/London")
UTC = ZoneInfo("UTC")

intents = discord.Intents.default()
intents.members = True  # privileged — enable "Server Members Intent" in the dev portal
intents.voice_states = True

bot = commands.Bot(command_prefix="!", intents=intents)

# user_id -> UTC datetime they joined the tracked voice channel (open session)
_open_sessions: dict[int, datetime] = {}


def _load_voice_log() -> list[dict]:
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE) as f:
            return json.load(f)
    return []


def _save_voice_log(entries: list[dict]) -> None:
    with open(STATE_FILE, "w") as f:
        json.dump(entries, f, indent=2)


def _record_session(user_id: int, username: str, joined_at: datetime, left_at: datetime) -> None:
    entries = _load_voice_log()
    entries.append({
        "user_id": user_id,
        "username": username,
        "joined_at": joined_at.isoformat(),
        "left_at": left_at.isoformat(),
        "minutes": round((left_at - joined_at).total_seconds() / 60, 1),
    })
    _save_voice_log(entries)


@bot.event
async def on_ready():
    print(f"Logged in as {bot.user} — watching guild {GUILD_ID}")
    guild = bot.get_guild(GUILD_ID)
    if guild is None:
        print(f"WARNING: bot is not in a guild with id {GUILD_ID}")
        return
    # Pick up anyone already sitting in the voice channel when the bot (re)starts.
    voice_channel = discord.utils.find(lambda c: c.name == VOICE_CHANNEL_NAME, guild.voice_channels)
    if voice_channel:
        now = datetime.now(tz=UTC)
        for member in voice_channel.members:
            _open_sessions.setdefault(member.id, now)
    if not weekly_export.is_running():
        weekly_export.start()


@bot.event
async def on_voice_state_update(member: discord.Member, before: discord.VoiceState, after: discord.VoiceState):
    if member.guild.id != GUILD_ID:
        return

    now = datetime.now(tz=UTC)
    was_in = before.channel is not None and before.channel.name == VOICE_CHANNEL_NAME
    is_in = after.channel is not None and after.channel.name == VOICE_CHANNEL_NAME

    if is_in and not was_in:
        _open_sessions[member.id] = now
    elif was_in and not is_in:
        joined_at = _open_sessions.pop(member.id, None)
        if joined_at:
            _record_session(member.id, str(member), joined_at, now)


async def _collect_message_counts(guild: discord.Guild, since: datetime) -> dict[int, int]:
    counts: dict[int, int] = {}
    for channel in guild.text_channels:
        if not channel.permissions_for(guild.me).read_message_history:
            continue
        try:
            async for message in channel.history(after=since, limit=None):
                if message.author.bot:
                    continue
                counts[message.author.id] = counts.get(message.author.id, 0) + 1
        except discord.Forbidden:
            continue
    return counts


async def _collect_wins_posters(guild: discord.Guild, since: datetime) -> set[int]:
    channel = discord.utils.find(lambda c: c.name == WINS_CHANNEL_NAME, guild.text_channels)
    posters: set[int] = set()
    if channel is None:
        return posters
    async for message in channel.history(after=since, limit=None):
        if not message.author.bot:
            posters.add(message.author.id)
    return posters


def _collect_voice_minutes(since: datetime) -> dict[int, float]:
    minutes: dict[int, float] = {}
    for entry in _load_voice_log():
        joined_at = datetime.fromisoformat(entry["joined_at"])
        if joined_at >= since:
            minutes[entry["user_id"]] = minutes.get(entry["user_id"], 0) + entry["minutes"]
    return minutes


async def run_export() -> int:
    guild = bot.get_guild(GUILD_ID)
    if guild is None:
        print(f"Guild {GUILD_ID} not found — is the bot still in the server?")
        return 0

    since = datetime.now(tz=UTC) - timedelta(days=7)

    message_counts = await _collect_message_counts(guild, since)
    wins_posters = await _collect_wins_posters(guild, since)
    voice_minutes = _collect_voice_minutes(since)

    rows = []
    for member in guild.members:
        if member.bot:
            continue
        rows.append({
            "member": str(member),
            "joined_server": member.joined_at.date().isoformat() if member.joined_at else "",
            "messages_this_week": message_counts.get(member.id, 0),
            "posted_in_wins": "yes" if member.id in wins_posters else "no",
            "voice_minutes_round_table": round(voice_minutes.get(member.id, 0), 1),
        })

    week_ending = datetime.now(tz=UK_TZ).date().isoformat()
    append_weekly_report(rows, week_ending=week_ending)
    print(f"Exported {len(rows)} members to Google Sheet for week ending {week_ending}")
    return len(rows)


@tasks.loop(time=dtime(hour=EXPORT_HOUR, tzinfo=UK_TZ))
async def weekly_export():
    if datetime.now(tz=UK_TZ).weekday() != 6:  # Sunday
        return
    await run_export()


@weekly_export.before_loop
async def _before_weekly_export():
    await bot.wait_until_ready()


@bot.command(name="export_now")
@commands.has_permissions(manage_guild=True)
async def export_now(ctx: commands.Context):
    """Manual trigger for testing — run the weekly export immediately."""
    await ctx.send("Running the engagement export now…")
    count = await run_export()
    await ctx.send(f"Done — {count} members exported to the Google Sheet.")


if __name__ == "__main__":
    bot.run(TOKEN)
