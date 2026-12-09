
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models.job import Job
from app.integrations.greenhouse import (
    fetch_greenhouse_board,
)


def get_greenhouse_tokens() -> list[str]:
    """Read configured Greenhouse board tokens."""

    return [
        token.strip()
        for token in settings.GREENHOUSE_BOARD_TOKENS.split(",")
        if token.strip()
    ]


def sync_greenhouse_jobs(db: Session) -> dict:
    """Fetch jobs from Greenhouse and save them in PostgreSQL."""

    tokens = get_greenhouse_tokens()

    if not tokens:
        raise ValueError(
            "No Greenhouse board tokens configured. "
            "Set GREENHOUSE_BOARD_TOKENS in .env."
        )

    result = {
        "boards_processed": 0,
        "jobs_fetched": 0,
        "jobs_inserted": 0,
        "jobs_updated": 0,
        "errors": [],
    }

    for token in tokens:

        try:
            # Fetch jobs from external API
            board_data = fetch_greenhouse_board(token)

            jobs = board_data["jobs"]

            result["jobs_fetched"] += len(jobs)

            for job_data in jobs:

                # Check whether job already exists
                existing_job = db.scalar(
                    select(Job).where(
                        Job.source == job_data["source"],
                        Job.external_id == job_data["external_id"],
                    )
                )

                if existing_job:

                    # Update existing job
                    for key, value in job_data.items():

                        if key not in {
                            "source",
                            "external_id",
                        }:
                            setattr(
                                existing_job,
                                key,
                                value,
                            )

                    existing_job.is_active = True

                    result["jobs_updated"] += 1

                else:

                    # Insert new job
                    new_job = Job(**job_data)

                    db.add(new_job)

                    result["jobs_inserted"] += 1

            # Commit each company separately
            db.commit()

            result["boards_processed"] += 1

        except Exception as exc:

            db.rollback()

            result["errors"].append(
                f"{token}: {str(exc)}"
            )

    if result["boards_processed"] == 0:
        raise RuntimeError(
            "Unable to sync jobs from any configured "
            "Greenhouse board. "
            + "; ".join(result["errors"])
        )

    return result
