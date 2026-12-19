from pathlib import Path

import joblib

MODEL_PATH = Path(__file__).resolve().parents[3] / "ml" / "models" / "category_model.pkl"


class RecipeCategoryClassifierService:
    def __init__(self, model_path: Path = MODEL_PATH):
        self._model = joblib.load(model_path)

    def predict_category(self, ingredients: list[str]) -> str:
        text = " ".join(ingredients)
        return str(self._model.predict([text])[0])
