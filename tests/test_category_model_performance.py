# pylint: disable=redefined-outer-name
import ast
import time
from pathlib import Path
from typing import get_args

import joblib
import pandas as pd
import pytest
from sklearn.metrics import accuracy_score, f1_score

from app.interfaces.http.schemas.recipes import RecipeCategory

REPO_ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = REPO_ROOT / "ml" / "models" / "category_model.pkl"
HOLDOUT_PATH = Path(__file__).resolve().parent / "fixtures" / "category_holdout.csv"
VALID_CATEGORIES = set(get_args(RecipeCategory))


@pytest.fixture(scope="module")
def model():
    return joblib.load(MODEL_PATH)


@pytest.fixture(scope="module")
def holdout_data():
    df = pd.read_csv(HOLDOUT_PATH)
    features = df["ingredients"].apply(ast.literal_eval).apply(" ".join)
    labels = df["category"]
    return features, labels


def test_prediction_format(model, holdout_data):
    features, _ = holdout_data
    preds = model.predict(features)
    assert len(preds) == len(features), "Prediction count does not match input row count"
    assert not pd.isna(preds).any(), "Model produced NaN predictions"
    assert set(preds).issubset(VALID_CATEGORIES), "Model produced unknown category labels"


def test_model_performance_threshold(model, holdout_data):
    features, labels = holdout_data
    preds = model.predict(features)

    acc = accuracy_score(labels, preds)
    f1 = f1_score(labels, preds, average="macro")

    assert acc >= 0.60, f"Accuracy {acc:.3f} fell below 0.60 threshold"
    assert f1 >= 0.60, f"Macro F1 {f1:.3f} fell below 0.60 threshold"


def test_inference_latency(model, holdout_data):
    features, _ = holdout_data
    sample = features.iloc[:100]

    start = time.perf_counter()
    model.predict(sample)
    elapsed = time.perf_counter() - start

    assert elapsed < 0.5, f"Batch inference too slow: {elapsed:.3f}s for 100 rows"
