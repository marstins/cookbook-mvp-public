from pydantic import BaseModel, Field
from pydantic.config import ConfigDict

from app.core.config import Config
from app.domain.models.aggregates.recipe.recipe import RecipePublic


class PaginationSchema(BaseModel):
    model_config = ConfigDict(title="PaginationSchema")

    page: int = Field(gt=0, default=1, title="Page")
    per_page: int = Field(
        gt=0,
        default=Config.PAGINATION_DEFAULT_PER_PAGE,
        le=Config.PAGINATION_MAX_PER_PAGE,
        title="Records per page",
    )


class PaginationResponseSchema(BaseModel):
    model_config = ConfigDict(title="PaginationResponseSchema")

    page: int = Field(title="Current page")
    per_page: int = Field(title="Records per page")
    total_items: int = Field(ge=0, title="Total records matching the filter")
    total_pages: int = Field(ge=0, title="Total pages")


class PaginatedRecipeListResponseSchema(BaseModel):
    model_config = ConfigDict(title="PaginatedRecipeListResponseSchema")

    items: list[RecipePublic] = Field(title="Recipes on the page")
    pagination: PaginationResponseSchema = Field(title="Pagination metadata")
