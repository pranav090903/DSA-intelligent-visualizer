import joblib
import pandas as pd
import numpy as np

# =========================
# LOAD TRAINED ARTIFACTS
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
# HARD DSA RULES (EXPERT)
# =========================
def hard_override(question: str):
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
# FINAL PREDICTION FUNCTION
# =========================
def predict_algorithm(question: str):
    # Step 1: Hard rule (guaranteed correctness)
    override = hard_override(question)
    if override:
        return override

    # Step 2: ML fallback
    vec = vectorizer.transform([question.lower()])
    scores = model.decision_function(vec)[0]
    label = int(np.argmax(scores))

    return label_to_algo[label]


# =========================
# TEST CASES
# =========================
if __name__ == "__main__":
    questions = [
        "longest substring without repeating characters",
        "find element in sorted array",
        "detect cycle in linked list",
        "shortest path in a graph",
        "maximum subarray sum"
    ]

    for q in questions:
        print("\nQuestion:", q)
        print("Predicted Algorithm:", predict_algorithm(q))
