from pathlib import Path

import joblib


BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"
PIPELINE_PATH = MODEL_DIR / "semantic_algorithm_pipeline.pkl"
METRICS_PATH = MODEL_DIR / "semantic_training_metrics.json"
INDEX_PATH = MODEL_DIR / "semantic_embedding_index.pkl"


def load_pipeline():
    if not PIPELINE_PATH.exists():
        raise FileNotFoundError(
            "Trained semantic pipeline not found. Run `python -m algo_predictor.training.train_semantic_predictor` first."
        )

    return joblib.load(PIPELINE_PATH)
