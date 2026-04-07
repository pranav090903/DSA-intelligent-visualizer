import json

import joblib
import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.svm import LinearSVC

from algo_predictor.data_utils import load_training_data
from algo_predictor.model_utils import METRICS_PATH, MODEL_DIR, PIPELINE_PATH
from algo_predictor.settings import RANDOM_SEED, TEST_SIZE


def build_pipeline() -> Pipeline:
    return Pipeline(
        [
            (
                "features",
                FeatureUnion(
                    [
                        (
                            "word",
                            TfidfVectorizer(
                                lowercase=True,
                                stop_words="english",
                                ngram_range=(1, 2),
                                min_df=1,
                                max_df=0.98,
                                sublinear_tf=True,
                            ),
                        ),
                        (
                            "char",
                            TfidfVectorizer(
                                lowercase=True,
                                analyzer="char_wb",
                                ngram_range=(3, 5),
                                min_df=1,
                                sublinear_tf=True,
                            ),
                        ),
                    ]
                ),
            ),
            (
                "classifier",
                CalibratedClassifierCV(
                    LinearSVC(
                        class_weight="balanced",
                        random_state=RANDOM_SEED,
                    ),
                    cv=3,
                ),
            ),
        ]
    )


def main():
    df = load_training_data()

    x_train, x_test, y_train, y_test = train_test_split(
        df["processed_text"].tolist(),
        df["algorithm"].tolist(),
        test_size=TEST_SIZE,
        random_state=RANDOM_SEED,
        stratify=df["algorithm"],
    )

    pipeline = build_pipeline()
    pipeline.fit(x_train, y_train)

    train_pred = pipeline.predict(x_train)
    y_pred = pipeline.predict(x_test)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_SEED)
    cv_accuracy = cross_val_score(
        build_pipeline(), df["processed_text"].tolist(), df["algorithm"].tolist(), cv=cv, scoring="accuracy"
    )
    cv_macro_f1 = cross_val_score(
        build_pipeline(), df["processed_text"].tolist(), df["algorithm"].tolist(), cv=cv, scoring="f1_macro"
    )

    train_accuracy = float(accuracy_score(y_train, train_pred))
    test_accuracy = float(accuracy_score(y_test, y_pred))
    train_macro_f1 = float(f1_score(y_train, train_pred, average="macro"))
    test_macro_f1 = float(f1_score(y_test, y_pred, average="macro"))
    labels = sorted(df["algorithm"].unique().tolist())
    matrix = confusion_matrix(y_test, y_pred, labels=labels).tolist()
    top_confusions = build_top_confusions(matrix, labels)
    report = classification_report(y_test, y_pred, digits=3, output_dict=True)
    metrics = {
        "dataset_rows": len(df),
        "algorithm_count": int(df["algorithm"].nunique()),
        "test_size": TEST_SIZE,
        "random_seed": RANDOM_SEED,
        "train_accuracy": round(train_accuracy, 4),
        "test_accuracy": round(test_accuracy, 4),
        "accuracy": round(test_accuracy, 4),
        "train_macro_f1": round(train_macro_f1, 4),
        "macro_f1": round(test_macro_f1, 4),
        "weighted_f1": round(float(f1_score(y_test, y_pred, average="weighted")), 4),
        "cv_accuracy_mean": round(float(np.mean(cv_accuracy)), 4),
        "cv_accuracy_std": round(float(np.std(cv_accuracy)), 4),
        "cv_macro_f1_mean": round(float(np.mean(cv_macro_f1)), 4),
        "cv_macro_f1_std": round(float(np.std(cv_macro_f1)), 4),
        "overfit_gap_accuracy": round(train_accuracy - test_accuracy, 4),
        "overfit_gap_macro_f1": round(train_macro_f1 - test_macro_f1, 4),
        "generalization_status": "overfitting" if (train_accuracy - test_accuracy) > 0.15 else "acceptable",
        "labels": labels,
        "confusion_matrix": matrix,
        "top_confusions": top_confusions,
        "classification_report": report,
    }

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, PIPELINE_PATH)
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    print(f"Saved semantic model to: {PIPELINE_PATH}")
    print(f"Saved evaluation metrics to: {METRICS_PATH}")
    print()
    print(f"Train Accuracy: {metrics['train_accuracy']:.4f}")
    print(f"Test Accuracy: {metrics['test_accuracy']:.4f}")
    print(f"CV Accuracy Mean: {metrics['cv_accuracy_mean']:.4f} +/- {metrics['cv_accuracy_std']:.4f}")
    print(f"Train Macro F1: {metrics['train_macro_f1']:.4f}")
    print(f"Test Macro F1: {metrics['macro_f1']:.4f}")
    print(f"CV Macro F1 Mean: {metrics['cv_macro_f1_mean']:.4f} +/- {metrics['cv_macro_f1_std']:.4f}")
    print(f"Weighted F1: {metrics['weighted_f1']:.4f}")
    print(f"Overfit Gap (Accuracy): {metrics['overfit_gap_accuracy']:.4f}")
    if top_confusions:
        print("Top confusions:")
        for item in top_confusions[:5]:
            print(f"  {item['actual']} -> {item['predicted']}: {item['count']}")


def build_top_confusions(matrix: list[list[int]], labels: list[str]) -> list[dict[str, object]]:
    confusions: list[dict[str, object]] = []
    for i, actual in enumerate(labels):
        for j, predicted in enumerate(labels):
            if i == j:
                continue
            count = int(matrix[i][j])
            if count > 0:
                confusions.append(
                    {
                        "actual": actual,
                        "predicted": predicted,
                        "count": count,
                    }
                )

    return sorted(confusions, key=lambda item: item["count"], reverse=True)


if __name__ == "__main__":
    main()
