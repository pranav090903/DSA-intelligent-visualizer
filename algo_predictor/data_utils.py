import re
from pathlib import Path

import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "dsa_algorithm_cleaned.csv"


def extract_problem_title(text: str) -> str:
    match = re.match(r"^(.*?)\bgiven\b", text, flags=re.IGNORECASE)
    if not match:
        return ""

    return match.group(1).strip()


def enrich_problem_text(text: str) -> str:
    normalized = " ".join(str(text).strip().split())
    if not normalized:
        return normalized

    title = extract_problem_title(normalized)
    if not title:
        return normalized

    return f"title {title} details {normalized}"


def load_training_data() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH).dropna(subset=["text", "algorithm"]).copy()
    df["text"] = df["text"].astype(str).str.strip()
    df["algorithm"] = df["algorithm"].astype(str).str.strip()
    df = df[(df["text"] != "") & (df["algorithm"] != "")]
    df["title"] = df["text"].map(extract_problem_title)
    df["processed_text"] = df["text"].map(enrich_problem_text)
    return df.reset_index(drop=True)
