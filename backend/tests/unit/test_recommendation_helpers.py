from app.services.recommendation_service import (
    recommendation_label,
    recommendation_reasons,
)


def test_recommendation_labels():

    assert recommendation_label(80) == "Excellent Match"
    assert recommendation_label(60) == "Good Match"
    assert recommendation_label(40) == "Potential Match"
    assert recommendation_label(39.9) == "Low Match"


def test_recommendation_reasons_fallback():

    breakdown = {
        "skills": {"score": 0},
        "experience": {"score": 0},
        "preferred_role": {"score": 0},
    }

    reasons = recommendation_reasons(breakdown)

    assert len(reasons) > 0