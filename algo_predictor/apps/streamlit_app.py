from pathlib import Path

import joblib
import streamlit as st

from algo_predictor.data_utils import enrich_problem_text
from algo_predictor.settings import APP_TITLE


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "model" / "semantic_algorithm_pipeline.pkl"

model = joblib.load(MODEL_PATH)


def predict_algorithm(question: str):
    return str(model.predict([enrich_problem_text(question)])[0])


st.set_page_config(page_title=APP_TITLE, page_icon="DSA")
st.title(APP_TITLE)
st.write("Enter a DSA problem statement and get the most suitable algorithm.")

question = st.text_area(
    "Enter DSA Problem:",
    height=180,
    placeholder="Example: Find the longest substring without repeating characters",
)

if st.button("Predict Algorithm"):
    if question.strip() == "":
        st.warning("Please enter a problem statement.")
    else:
        algorithm = predict_algorithm(question)
        st.success(f"Predicted Algorithm: **{algorithm}**")
