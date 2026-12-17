from pydantic import BaseModel, Field
from pydantic.config import ConfigDict


class CreateIngredientSchema(BaseModel):
    model_config = ConfigDict(title='CreateIngredientSchema')

    description: str = Field(min_length=1, max_length=30, title='Ingredient description')


class CreateRecipeSchema(BaseModel):
    model_config = ConfigDict(title='CreateRecipeSchema')

    title: str = Field(min_length=1, max_length=40, title='Recipe title')
    description: str = Field(min_length=1, max_length=50, title='Recipe description')
    ingredients: list[CreateIngredientSchema] = Field(min_length=1, title='Ingredient list')
    instructions: str = Field(min_length=1, max_length=1000, title='Recipe instructions')
    category: str | None = Field(default=None, max_length=50, title='Recipe category')
    origin: str | None = Field(default=None, max_length=20, title='Recipe origin')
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
    category: str | None = Field(default=None, max_length=50, title='Recipe category')
    origin: str | None = Field(default=None, max_length=20, title='Recipe origin')
    is_public: bool = Field(default=False, title='Recipe public status')
