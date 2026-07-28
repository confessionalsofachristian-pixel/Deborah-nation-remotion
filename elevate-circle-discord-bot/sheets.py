import os

import gspread
from google.oauth2.service_account import Credentials

SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]

CREDENTIALS_FILE = os.environ.get("GOOGLE_CREDENTIALS_FILE", "credentials.json")
SHEET_ID = os.environ.get("GOOGLE_SHEET_ID")

HEADER = [
    "week_ending",
    "member",
    "joined_server",
    "messages_this_week",
    "posted_in_wins",
    "voice_minutes_round_table",
]


def _get_worksheet():
    creds = Credentials.from_service_account_file(CREDENTIALS_FILE, scopes=SCOPES)
    gc = gspread.authorize(creds)
    sheet = gc.open_by_key(SHEET_ID)
    try:
        worksheet = sheet.worksheet("Engagement Tracker")
    except gspread.WorksheetNotFound:
        worksheet = sheet.add_worksheet(title="Engagement Tracker", rows=1000, cols=len(HEADER))
    if not worksheet.get_all_values():
        worksheet.append_row(HEADER)
    return worksheet


def append_weekly_report(rows: list[dict], week_ending: str) -> None:
    worksheet = _get_worksheet()
    for row in rows:
        worksheet.append_row([
            week_ending,
            row["member"],
            row["joined_server"],
            row["messages_this_week"],
            row["posted_in_wins"],
            row["voice_minutes_round_table"],
        ])
