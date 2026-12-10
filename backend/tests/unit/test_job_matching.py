from types import SimpleNamespace

import pytest

from app.services.job_matching_service import (
    calculate_experience_score,
    calculate_match_score,
    calculate_role_score,
    calculate_skill_score,
    extract_required_experience,
    normalize_text,
)


def test_normalize_text():
    assert normalize_text("  Python   Developer  ") == "python developer"


def test_skill_score_all_skills_match():
    score = calculate_skill_score(
        ["Python", "Django", "PostgreSQL"],
        "We need Python, Django and PostgreSQL developers.",
    )

    assert score == 100.0


def test_skill_score_partial_match():
    score = calculate_skill_score(
        ["Python", "Django", "React"],
        "Experience with Python and Django required.",
    )

    assert score == pytest.approx(66.67, abs=0.01)


def test_skill_score_no_match():
    score = calculate_skill_score(
        ["Python", "Django"],
        "Experience with Java and Spring Boot.",
    )

    assert score == 0.0


def test_skill_score_empty_resume_skills():
    score = calculate_skill_score(
        [],
        "Python Django developer required.",
    )

    assert score == 0.0


def test_skill_score_does_not_match_partial_word():
    score = calculate_skill_score(
        ["Python"],
        "Experience with Pythonic programming.",
    )

    assert score == 0.0


def test_extract_required_experience():
    assert extract_required_experience("3+ years experience") == 3.0
    assert extract_required_experience("2-5 years experience") == 2.0
    assert extract_required_experience("At least 4 years experience") == 4.0


def test_extract_required_experience_not_mentioned():
    assert extract_required_experience("Python developer required") is None


def test_experience_score_candidate_meets_requirement():
    score = calculate_experience_score(
        5.0,
        "Requires 3+ years of experience.",
    )

    assert score == 100.0


def test_experience_score_candidate_below_requirement():
    score = calculate_experience_score(
        2.0,
        "Requires 4+ years of experience.",
    )

    assert score == 50.0


def test_experience_score_requirement_not_mentioned():
    score = calculate_experience_score(
        2.0,
        "Python developer with Django knowledge.",
    )

    assert score == 100.0


def test_role_score_exact_match():
    score = calculate_role_score(
        ["Backend Developer"],
        "Backend Developer",
    )

    assert score == 100.0


def test_role_score_partial_match():
    score = calculate_role_score(
        ["Backend Developer"],
        "Python Developer",
    )

    assert score == 50.0


def test_role_score_no_match():
    score = calculate_role_score(
        ["Backend Developer"],
        "Graphic Designer",
    )

    assert score == 0.0


def test_role_score_empty_preferences():
    score = calculate_role_score(
        [],
        "Python Developer",
    )

    assert score == 0.0


def test_calculate_overall_match_score():
    resume = SimpleNamespace(
        skills=["Python", "Django"],
        experience_years=3.0,
        preferred_roles=["Backend Developer"],
    )

    job = SimpleNamespace(
        title="Python Developer",
        description="Python, Django and 3+ years experience required.",
    )

    score = calculate_match_score(resume, job)

    # Skills: 100 * 60%
    # Experience: 100 * 20%
    # Role: 50 * 20%
    assert score == 90.0


def test_match_score_is_between_zero_and_hundred():
    resume = SimpleNamespace(
        skills=["Python"],
        experience_years=2.0,
        preferred_roles=["Backend Developer"],
    )

    job = SimpleNamespace(
        title="Backend Developer",
        description="Requires 5+ years of experience.",
    )

    score = calculate_match_score(resume, job)

    assert 0.0 <= score <= 100.0
