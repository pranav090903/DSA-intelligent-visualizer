from pathlib import Path

from algo_predictor.data_utils import load_training_data


BASE_DIR = Path(__file__).resolve().parents[1]
OUTPUT_PATH = BASE_DIR / "data" / "dsa_algorithm_prepared.csv"


def main():
    df = load_training_data()
    export_columns = ["text", "title", "processed_text", "algorithm"]
    if "label" in df.columns:
        export_columns.append("label")

    df[export_columns].to_csv(OUTPUT_PATH, index=False)
    print(f"Saved prepared dataset to: {OUTPUT_PATH}")
    print(f"Rows: {len(df)}")


if __name__ == "__main__":
    main()
