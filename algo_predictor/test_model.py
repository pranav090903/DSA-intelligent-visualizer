import joblib
import pandas as pd
import numpy as np

# Load artifacts
model = joblib.load("model/dsa_algorithm_model.pkl")
vectorizer = joblib.load("model/tfidf_vectorizer.pkl")

df = pd.read_csv("data/dsa_algorithm_cleaned.csv")

label_to_algo = (
    df[["label", "algorithm"]]
    .drop_duplicates()
    .set_index("label")["algorithm"]
    .to_dict()
)

def predict(question):
    vec = vectorizer.transform([question.lower()])
    scores = model.decision_function(vec)[0]
    label = np.argmax(scores)
    return label_to_algo[label]

# Test
questions = [
    "longest substring without repeating characters",
    "find element in sorted array",
    "detect cycle in linked list"
]

for q in questions:
    print(q, "→", predict(q))
