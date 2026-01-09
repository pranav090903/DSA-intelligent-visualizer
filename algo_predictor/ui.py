import streamlit as st
import joblib
import pandas as pd
import numpy as np

# =========================
# LOAD MODEL & DATA
# =========================
model = joblib.load("model/dsa_algorithm_model.pkl")
vectorizer = joblib.load("model/tfidf_vectorizer.pkl")

df = pd.read_csv("data/dsa_algorithm_cleaned.csv")

label_to_algo = (
    df[["label", "algorithm"]]
    .drop_duplicates()
    .set_index("label")["algorithm"]
    .to_dict()
)

# =========================
# HARD RULES
# =========================
def hard_override(question):
    q = question.lower()

    if "sorted array" in q or "sorted list" in q:
        return "Binary Search"
    if "shortest path" in q:
        return "Breadth-First Search"
    if "cycle" in q and "linked list" in q:
        return "Two Pointers"
    if "maximum subarray" in q:
        return "Dynamic Programming"
    if "substring" in q or "subarray" in q:
        return "Sliding Window"

    return None

# =========================
# PREDICTION FUNCTION
# =========================
def predict_algorithm(question):
    override = hard_override(question)
    if override:
        return override

    vec = vectorizer.transform([question.lower()])
    scores = model.decision_function(vec)[0]
    label = int(np.argmax(scores))
    return label_to_algo[label]

# =========================
# STREAMLIT UI
# =========================
st.set_page_config(page_title="DSA Algorithm Predictor", page_icon="🧠")

st.title("🧠 DSA Algorithm Predictor")
st.write("Enter a DSA problem statement and get the most suitable algorithm.")

question = st.text_area(
    "Enter DSA Problem:",
    height=180,
    placeholder="Example: Find the longest substring without repeating characters"
)

if st.button("Predict Algorithm"):
    if question.strip() == "":
        st.warning("Please enter a problem statement.")
    else:
        algorithm = predict_algorithm(question)
        st.success(f"Predicted Algorithm: **{algorithm}**")
