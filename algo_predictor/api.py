import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.append(str(ROOT_DIR))

from algo_predictor.service.api import app, predict_algorithm

__all__ = ["app", "predict_algorithm"]
