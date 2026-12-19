from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints
from pydantic.config import ConfigDict

RecipeCategory = Literal[
    "pasta",
    "pizza",
    "soup",
    "sandwich",
    "casserole",
    "salad",
    "dessert",
    "bread",
    "appetizer",
    "breakfast",
    "beverage",
]

RecipeOrigin = Literal[
    "american",
    "italian",
    "mexican",
    "indian",
    "canadian",
    "australian",
    "french",
    "chinese",
    "greek",
    "english",
    "thai",
    "german",
    "spanish",
    "japanese",
    "moroccan",
    "irish",
    "new_zealand",
    "scottish",
    "russian",
    "vietnamese",
    "swedish",
    "portuguese",
    "korean",
    "brazilian",
    "lebanese",
    "welsh",
    "puerto_rican",
]


class CreateIngredientSchema(BaseModel):
    model_config = ConfigDict(title='CreateIngredientSchema')

    description: str = Field(min_length=1, max_length=30, title='Ingredient description')


class CreateRecipeSchema(BaseModel):
    model_config = ConfigDict(title='CreateRecipeSchema')

    title: str = Field(min_length=1, max_length=40, title='Recipe title')
    description: str = Field(min_length=1, max_length=50, title='Recipe description')
    ingredients: list[CreateIngredientSchema] = Field(min_length=1, title='Ingredient list')
    instructions: str = Field(min_length=1, max_length=1000, title='Recipe instructions')
    category: RecipeCategory | None = Field(default=None, title='Recipe category')
    origin: RecipeOrigin | None = Field(default=None, title='Recipe origin')
    is_public: bool = Field(default=False, title='Recipe public status')


class SaveRecipeSchema(BaseModel):
    model_config = ConfigDict(title='SaveRecipeSchema')

    recipe_id: str = Field(max_length=36, title='Id of the recipe to save')


class UpdateIngredientSchema(BaseModel):
    model_config = ConfigDict(title='UpdateIngredientSchema')

    description: str = Field(min_length=1, max_length=30, title='Ingredient description')


class UpdateRecipeSchema(BaseModel):
    model_config = ConfigDict(title='UpdateRecipeSchema')

    title: str = Field(min_length=1, max_length=40, title='Recipe title')
    description: str = Field(min_length=1, max_length=50, title='Recipe description')
    ingredients: list[UpdateIngredientSchema] = Field(min_length=1, title='Ingredient list')
    instructions: str = Field(min_length=1, max_length=1000, title='Recipe instructions')
    category: RecipeCategory | None = Field(default=None, title='Recipe category')
    origin: RecipeOrigin | None = Field(default=None, title='Recipe origin')
    is_public: bool = Field(default=False, title='Recipe public status')


class PredictSchema(BaseModel):
    model_config = ConfigDict(title='PredictSchema')

    ingredients: list[
        Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
    ] = Field(min_length=1, title='Ingredient list')
