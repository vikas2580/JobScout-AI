
import re


SKILLS_DATABASE = {
    "Python": ["python"],
    "Ruby": ["ruby"],
    "Ruby on Rails": ["ruby on rails", "rails"],
    "Django": ["django"],
    "Django REST Framework": ["django rest framework", "drf"],
    "FastAPI": ["fastapi"],
    "JavaScript": ["javascript"],
    "TypeScript": ["typescript"],
    "React": ["react", "react.js"],
    "Next.js": ["next.js", "nextjs"],
    "Node.js": ["node.js", "nodejs"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MySQL": ["mysql"],
    "MongoDB": ["mongodb"],
    "Redis": ["redis"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes"],
    "Git": ["git"],
    "REST API": ["rest api", "restful api"],
    "GraphQL": ["graphql"],
    "Machine Learning": ["machine learning"],
    "Deep Learning": ["deep learning"],
    "Generative AI": ["generative ai", "genai"],
    "LangChain": ["langchain"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "HTML": ["html"],
    "CSS": ["css"],
    "Tailwind CSS": ["tailwind css"],
    "Bootstrap": ["bootstrap"],
    "RSpec": ["rspec"],
    "Pytest": ["pytest"],
}


ROLE_KEYWORDS = {
    "Python Developer": ["python developer", "python engineer"],
    "Backend Developer": ["backend developer", "backend engineer"],
    "Frontend Developer": ["frontend developer", "frontend engineer"],
    "Full Stack Developer": ["full stack developer", "fullstack developer"],
    "Ruby on Rails Developer": ["ruby on rails developer", "rails developer"],
    "React Developer": ["react developer", "react.js developer"],
    "AI Engineer": ["ai engineer", "artificial intelligence engineer"],
    "Machine Learning Engineer": ["machine learning engineer", "ml engineer"],
    "Data Scientist": ["data scientist"],
    "Software Engineer": ["software engineer", "software developer"],
}


def _contains_keyword(text: str, keyword: str) -> bool:
    pattern = (
        r"(?<![a-zA-Z0-9_])"
        + re.escape(keyword)
        + r"(?![a-zA-Z0-9_])"
    )
    return re.search(
        pattern, 
        text, 
        flags=re.IGNORECASE
    ) is not None


def extract_skills(text: str) -> list[str]:
    """Identify known technical skills in resume text."""

    skills = []

    for skill, aliases in SKILLS_DATABASE.items():
        if any(_contains_keyword(text, alias) for alias in aliases):
            skills.append(skill)

    return skills


def extract_experience(text: str) -> float:
    """
    Extract an explicitly stated experience duration.

    This is a baseline heuristic, not a calculation from
    employment dates.
    """

    patterns = [
        r"(\d+(?:\.\d+)?)\s*\+?\s*years?\s+(?:of\s+)?experience",
        r"experience\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*\+?\s*years?",
    ]

    matches = []

    for pattern in patterns:
        for match in re.finditer(pattern, text, flags=re.IGNORECASE):
            value = float(match.group(1))

            if 0 <= value <= 50:
                matches.append(value)

    return max(matches, default=0.0)


def extract_preferred_roles(text: str) -> list[str]:
    """Identify possible professional roles from resume text."""

    roles = []

    for role, keywords in ROLE_KEYWORDS.items():
        if any(_contains_keyword(text, keyword) for keyword in keywords):
            roles.append(role)

    return roles


def analyze_resume(text: str) -> dict:
    """Run all baseline resume analysis functions."""

    if not text or not text.strip():
        return {
            "skills": [],
            "experience_years": 0.0,
            "preferred_roles": [],
        }

    return {
        "skills": extract_skills(text),
        "experience_years": extract_experience(text),
        "preferred_roles": extract_preferred_roles(text),
    }
