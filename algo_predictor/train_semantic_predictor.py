import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.append(str(ROOT_DIR))

from algo_predictor.training.train_semantic_predictor import main


if __name__ == "__main__":
    main()
