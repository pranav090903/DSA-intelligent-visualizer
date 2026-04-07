# Project Structure

This project has two main parts:

1. `frontend`
   The React frontend where users interact with visualizers, the predictor UI, and the DSA chat assistant.
2. `algo_predictor`
   The Python backend and ML workspace for algorithm prediction and semantic indexing.

## High-Level Flow

1. The user opens the React app.
2. The frontend calls:
   - the local retrieval logic for the DSA AI agent
   - the FastAPI predictor service for algorithm prediction
3. The DSA AI agent answers from the local DSA knowledge base and retrieval logic inside the frontend.
4. The predictor API in `algo_predictor/service/api.py` returns the algorithm prediction.
5. Training and indexing scripts prepare the model artifacts stored in `algo_predictor/model`.

## Frontend Structure

```text
frontend/
├─ public/                  # Static assets
├─ src/
│  ├─ App.tsx               # Main dashboard page
│  ├─ main.tsx              # React entry point
│  ├─ index.css             # Global styles and Tailwind layers
│  ├─ components/
│  │  ├─ ai/
│  │  │  └─ assistant.tsx   # Chatbot UI
│  │  └─ *.tsx              # Visualizers and shared UI components
│  ├─ hooks/                # Shared React hooks
│  └─ lib/
│     └─ ai-agent/
│        ├─ knowledge-base.ts # Local DSA topic knowledge
│        └─ retrieval.ts      # Retrieval logic for the chat agent
├─ index.html               # Vite HTML entry
├─ vite.config.ts           # React build config
└─ tailwind.config.ts       # Tailwind setup
```

## Predictor Structure

```text
algo_predictor/
├─ service/
│  └─ api.py                  # FastAPI service used by the frontend
├─ training/
│  ├─ train_semantic_predictor.py
│  └─ build_semantic_index.py
├─ inference/
│  ├─ semantic_predictor.py   # Semantic nearest-neighbor predictor
│  └─ hybrid_predictor.py     # Reserved for hybrid inference logic
├─ resources/
│  └─ semantic_resources.py   # Shared semantic seeds and model names
├─ apps/
│  └─ streamlit_app.py        # Local demo UI for predictor experiments
├─ tools/
│  └─ test_model.py           # Quick local predictor test script
├─ data/
│  └─ dsa_algorithm_cleaned.csv
├─ model/
│  └─ *.pkl                   # Trained artifacts and indexes
├─ api.py                     # Compatibility wrapper
├─ train_semantic_predictor.py
├─ build_semantic_index.py
├─ final_dsa_algorithm_predictor.py
├─ semantic_resources.py
├─ test_model.py
└─ ui.py
```

## How To Explain Each Folder

- `src`: the complete React application source.
- `src/components`: visual building blocks for the UI.
- `src/components/ai`: the chatbot interface only.
- `src/lib/ai-agent`: the frontend-side AI agent logic and local knowledge source.
- `service`: the Python API layer that serves predictions.
- `training`: scripts that create or update ML artifacts.
- `inference`: runtime prediction logic.
- `resources`: shared constants and semantic examples.
- `apps`: optional local apps for demos or experiments.
- `tools`: quick scripts used for testing or debugging.
- `data`: training input data.
- `model`: generated model files and embedding indexes.

## Recommended Commands

```bash
# Frontend
cd frontend
npm install
npm run dev

# Predictor API
uvicorn algo_predictor.service.api:app --reload

# Rebuild semantic index
python -m algo_predictor.training.build_semantic_index

# Retrain semantic model
python -m algo_predictor.training.train_semantic_predictor
```
