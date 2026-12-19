from pathlib import Path

import joblib

MODEL_PATH = Path(__file__).resolve().parents[3] / "ml" / "models" / "origin_model.pkl"


class RecipeOriginClassifierService:
    def __init__(self, model_path: Path = MODEL_PATH):
        self._model = joblib.load(model_path)

    def predict_origin(self, ingredients: list[str]) -> str:
        text = " ".join(ingredients)
        return str(self._model.predict([text])[0])
