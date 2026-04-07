import os


APP_TITLE = os.getenv("AI_ML_PROJECT_TITLE", "DSA Algorithm Predictor")
SEMANTIC_MODEL_NAME = os.getenv("SEMANTIC_MODEL_NAME", "all-MiniLM-L6-v2")
RANDOM_SEED = int(os.getenv("MODEL_RANDOM_SEED", "42"))
TEST_SIZE = float(os.getenv("MODEL_TEST_SIZE", "0.2"))
MAX_SVD_COMPONENTS = int(os.getenv("MAX_SVD_COMPONENTS", "120"))
