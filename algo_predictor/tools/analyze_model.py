import json
from collections import defaultdict

from sklearn.model_selection import train_test_split

from algo_predictor.data_utils import load_training_data
from algo_predictor.model_utils import METRICS_PATH, load_pipeline
from algo_predictor.settings import RANDOM_SEED, TEST_SIZE


def main():
    df = load_training_data()
    raw_x_test = None
    _, x_test, _, y_test = train_test_split(
        df["processed_text"].tolist(),
        df["algorithm"].tolist(),
        test_size=TEST_SIZE,
        random_state=RANDOM_SEED,
        stratify=df["algorithm"],
    )
    _, raw_x_test, _, _ = train_test_split(
        df["text"].tolist(),
        df["algorithm"].tolist(),
        test_size=TEST_SIZE,
        random_state=RANDOM_SEED,
        stratify=df["algorithm"],
    )

    pipeline = load_pipeline()
    y_pred = pipeline.predict(x_test)

    print("Model diagnostics")
    if METRICS_PATH.exists():
        metrics = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
        print(
            json.dumps(
                {
                    "train_accuracy": metrics.get("train_accuracy"),
                    "test_accuracy": metrics.get("test_accuracy"),
                    "cv_accuracy_mean": metrics.get("cv_accuracy_mean"),
                    "train_macro_f1": metrics.get("train_macro_f1"),
                    "test_macro_f1": metrics.get("macro_f1"),
                    "cv_macro_f1_mean": metrics.get("cv_macro_f1_mean"),
                    "overfit_gap_accuracy": metrics.get("overfit_gap_accuracy"),
                    "generalization_status": metrics.get("generalization_status"),
                    "top_confusions": metrics.get("top_confusions", [])[:8],
                },
                indent=2,
            )
        )

    wrong = defaultdict(list)
    for text, actual, pred in zip(raw_x_test, y_test, y_pred):
        if actual != pred:
            wrong[(actual, pred)].append(text)

    print("\nSample misclassifications")
    for (actual, pred), texts in sorted(wrong.items(), key=lambda item: len(item[1]), reverse=True)[:8]:
        print(f"{actual} -> {pred}: {len(texts)}")
        for text in texts[:2]:
            print(f"  - {text[:180]}")


if __name__ == "__main__":
    main()
