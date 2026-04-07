from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from algo_predictor.data_utils import enrich_problem_text
from algo_predictor.model_utils import load_pipeline
from algo_predictor.settings import APP_TITLE


app = FastAPI(title=APP_TITLE)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Question(BaseModel):
    text: str


pipeline = load_pipeline()


def predict_algorithm(question: str) -> dict[str, object]:
    prepared_question = enrich_problem_text(question)
    probabilities = pipeline.predict_proba([prepared_question])[0]
    labels = pipeline.classes_
    ranked = sorted(zip(labels, probabilities), key=lambda item: float(item[1]), reverse=True)

    best_algorithm, best_probability = ranked[0]
    second_probability = ranked[1][1] if len(ranked) > 1 else 0.0
    top_candidates = ranked[:3]

    return {
        "algorithm": str(best_algorithm),
        "confidence": round(float(best_probability), 4),
        "confidence_score": round(float(best_probability) * 100, 2),
        "margin": round(float(best_probability - second_probability), 4),
        "candidates": [
            {
                "algorithm": str(algorithm),
                "score": round(float(probability), 4),
                "percentage": round(float(probability) * 100, 2),
            }
            for algorithm, probability in top_candidates
        ],
    }


@app.post("/predict")
def predict(question: Question):
    text = question.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Question text is required.")

    return predict_algorithm(text)
