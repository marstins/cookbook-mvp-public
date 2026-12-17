import ast
from pathlib import Path

import pandas as pd

from mappings import CATEGORY_MAP, ORIGIN_MAP

def safe_parse(text):
    try:
        return isinstance(ast.literal_eval(text), list)
    except (SyntaxError, ValueError):
        return False

df = pd.read_csv(Path(__file__).resolve().parent / "raw_data" / "raw_data.csv", usecols=['name', 'ingredients', 'tags'])
df = df.dropna(subset=['name', 'ingredients', 'tags'])
df = df[df['ingredients'].apply(safe_parse)]

df_with_origin_and_category = df.assign(
    origin=lambda x: x['tags'].dropna().apply(ast.literal_eval).explode().map(ORIGIN_MAP).dropna().groupby(level=0).agg(set),
    category=lambda x: x['tags'].apply(ast.literal_eval).explode().map(CATEGORY_MAP).dropna().groupby(level=0).agg(set)
)

origin_df = df_with_origin_and_category.loc[df_with_origin_and_category['origin'].str.len() == 1, ['name', 'ingredients', 'origin']
    ].dropna(subset='origin').explode('origin').sample(frac=1, random_state=42).groupby('origin').head(400).copy().to_csv(Path(__file__).resolve().parent / "data" / "recipes_origin_sample.csv", index=False)

category_df = df_with_origin_and_category.loc[df_with_origin_and_category['category'].str.len() == 1, ['name', 'ingredients', 'category']
    ].dropna(subset='category').explode('category').groupby('category').head(400).copy().to_csv(Path(__file__).resolve().parent / "data" / "recipes_category_sample.csv", index=False)

