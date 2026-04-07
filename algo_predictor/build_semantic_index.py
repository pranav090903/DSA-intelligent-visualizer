import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.append(str(ROOT_DIR))

from algo_predictor.training.build_semantic_index import main


if __name__ == "__main__":
    main()
