import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.append(str(ROOT_DIR))

from algo_predictor.inference.semantic_predictor import predict_algorithm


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
