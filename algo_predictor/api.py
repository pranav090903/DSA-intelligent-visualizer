from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np

app = FastAPI(title="DSA Algorithm Predictor")

# --- CORS (REQUIRED for React) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Load model ---
model = joblib.load("model/dsa_algorithm_model.pkl")
vectorizer = joblib.load("model/tfidf_vectorizer.pkl")

df = pd.read_csv("data/dsa_algorithm_cleaned.csv")
label_to_algo = (
    df[["label", "algorithm"]]
    .drop_duplicates()
    .set_index("label")["algorithm"]
    .to_dict()
)

class Question(BaseModel):
    text: str

# --- Hard rules ---
def hard_override(q):
    q = q.lower()
    if "sorted array" in q:
        return "Binary Search"
    if "shortest path" in q:
        return "Breadth-First Search"
    if "cycle" in q and "linked list" in q:
        return "Two Pointers"
    if "maximum subarray" in q:
        return "Dynamic Programming"
    if "substring" in q:
        return "Sliding Window"
    return None

@app.post("/predict")
def predict(question: Question):
    override = hard_override(question.text)
    if override:
        return {"algorithm": override}

    vec = vectorizer.transform([question.text.lower()])
    scores = model.decision_function(vec)[0]
    label = int(np.argmax(scores))

    return {"algorithm": label_to_algo[label]}
