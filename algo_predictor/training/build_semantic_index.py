import joblib
import numpy as np
from sentence_transformers import SentenceTransformer

from algo_predictor.data_utils import load_training_data
from algo_predictor.model_utils import INDEX_PATH, MODEL_DIR
from algo_predictor.settings import SEMANTIC_MODEL_NAME


def normalize_rows(matrix: np.ndarray) -> np.ndarray:
    norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    return matrix / norms


def main():
    examples = load_training_data()[["processed_text", "algorithm"]].drop_duplicates().reset_index(drop=True)
    examples = examples.rename(columns={"processed_text": "text"})
    model = SentenceTransformer(SEMANTIC_MODEL_NAME, local_files_only=True)
    embeddings = model.encode(examples["text"].tolist(), convert_to_numpy=True, normalize_embeddings=True)

    centroid_by_algorithm = {}
    for algorithm in sorted(examples["algorithm"].unique()):
        class_embeddings = embeddings[examples["algorithm"] == algorithm]
        centroid = class_embeddings.mean(axis=0)
        centroid_by_algorithm[algorithm] = normalize_rows(centroid.reshape(1, -1))[0]

    payload = {
        "model_name": SEMANTIC_MODEL_NAME,
        "examples": examples.to_dict(orient="records"),
        "embeddings": embeddings.astype(np.float32),
        "centroids": centroid_by_algorithm,
    }

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(payload, INDEX_PATH)
    print(f"Saved semantic embedding index to: {INDEX_PATH}")
    print(f"Indexed examples: {len(examples)}")
    print(f"Algorithms: {len(centroid_by_algorithm)}")


if __name__ == "__main__":
    main()
