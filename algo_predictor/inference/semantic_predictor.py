from algo_predictor.data_utils import enrich_problem_text
from algo_predictor.model_utils import load_pipeline


pipeline = load_pipeline()


def predict_algorithm(question: str) -> str:
    return str(pipeline.predict([enrich_problem_text(question)])[0])


if __name__ == "__main__":
    questions = [
        "How do I find a target quickly in a sorted collection?",
        "What approach is best for longest substring without repeated characters?",
        "How can I remove the nth node from the end in one pass?",
        "I need to explore neighbors level by level to find the shortest path in an unweighted graph",
        "I want the maximum sum of a contiguous subarray",
    ]

    for q in questions:
        print("\nQuestion:", q)
        print("Predicted Algorithm:", predict_algorithm(q))
