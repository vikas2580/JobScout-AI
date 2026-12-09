
from datetime import datetime
from html import unescape
from html.parser import HTMLParser

import httpx


BASE_URL = "https://boards-api.greenhouse.io/v1/boards"


class HTMLTextExtractor(HTMLParser):
    """Convert HTML job descriptions into readable text."""

    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        text = data.strip()

        if text:
            self.parts.append(text)

    def get_text(self):
        return " ".join(self.parts)


def clean_html(value: str | None) -> str | None:
    if not value:
        return None

    parser = HTMLTextExtractor()
    parser.feed(unescape(value))

    return " ".join(parser.get_text().split())


def parse_datetime(value: str | None) -> datetime | None:
    if not value:
        return None

    try:
        return datetime.fromisoformat(
            value.replace("Z", "+00:00")
        )
    except ValueError:
        return None


def fetch_greenhouse_board(board_token: str) -> dict:
    board_token = board_token.strip()

    if not board_token:
        raise ValueError(
            "Greenhouse board token cannot be empty."
        )

    try:
        with httpx.Client(timeout=30.0) as client:

            # Fetch company board information
            board_response = client.get(
                f"{BASE_URL}/{board_token}"
            )

            board_response.raise_for_status()
            board_data = board_response.json()

            # Fetch published jobs
            jobs_response = client.get(
                f"{BASE_URL}/{board_token}/jobs",
                params={"content": "true"},
            )

            jobs_response.raise_for_status()
            jobs_data = jobs_response.json()

    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"Greenhouse returned HTTP "
            f"{exc.response.status_code} for {board_token}."
        ) from exc

    except httpx.RequestError as exc:
        raise RuntimeError(
            f"Unable to connect to Greenhouse for {board_token}."
        ) from exc

    company_name = (
        board_data.get("name") or board_token
    )

    normalized_jobs = []

    for item in jobs_data.get("jobs", []):

        job_id = item.get("id")
        title = item.get("title")
        apply_url = item.get("absolute_url")

        if not job_id or not title or not apply_url:
            continue

        location_data = item.get("location") or {}

        normalized_jobs.append({
            "external_id": str(job_id),
            "title": title.strip(),
            "company": company_name,
            "location": location_data.get("name"),
            "description": clean_html(
                item.get("content")
            ),
            "source": f"greenhouse:{board_token}",
            "apply_url": apply_url,
            "posted_at": parse_datetime(
                item.get("updated_at")
            ),
        })

    return {
        "company": company_name,
        "jobs": normalized_jobs,
    }
