import json

from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split

from algo_predictor.data_utils import load_training_data
from algo_predictor.model_utils import METRICS_PATH, load_pipeline
from algo_predictor.settings import RANDOM_SEED, TEST_SIZE


def main():
    df = load_training_data()
    _, x_test, _, y_test = train_test_split(
        df["processed_text"].tolist(),
        df["algorithm"].tolist(),
        test_size=TEST_SIZE,
        random_state=RANDOM_SEED,
        stratify=df["algorithm"],
    )

    pipeline = load_pipeline()
    y_pred = pipeline.predict(x_test)

    print("Evaluation on dataset-based split")
    print(classification_report(y_test, y_pred, digits=3))

    if METRICS_PATH.exists():
        metrics = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
        print("Saved metrics summary")
        print(json.dumps(
            {
                "accuracy": metrics.get("accuracy"),
                "macro_f1": metrics.get("macro_f1"),
                "weighted_f1": metrics.get("weighted_f1"),
                "dataset_rows": metrics.get("dataset_rows"),
                "algorithm_count": metrics.get("algorithm_count"),
            },
            indent=2,
        ))

    sample_questions = [
        "longest substring without repeating characters",
        "find element in sorted array",
        "detect cycle in linked list",
    ]

    print("\nSample predictions")
    probabilities = pipeline.predict_proba(sample_questions)
    for question, row in zip(sample_questions, probabilities):
        best_idx = int(row.argmax())
        print(f"{question} -> {pipeline.classes_[best_idx]} ({row[best_idx] * 100:.2f}%)")


if __name__ == "__main__":
    main()
