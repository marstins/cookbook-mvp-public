"""Cookbook API: initial data so the application does not start empty."""

import click
from flask import current_app

from app.application.dto.ingredient import CreateIngredientDTO
from app.application.dto.recipe import CreateRecipeDTO
from app.application.dto.user import CreateUserDTO
from app.infrastructure.persistence.repositories import UserRepository

SEED_PASSWORD = "cookbook123"

USERS = [
    {
        "name": "Grandma Maria",
        "email": "maria@cookbook.dev",
        "recipes": [
            {
                "title": "Grandma's Cheese Bread",
                "description": "Brazilian cassava-starch classic",
                "is_public": True,
                "ingredients": [
                    "500g sour cassava starch",
                    "1 cup water",
                    "1 cup milk",
                    "1/2 cup oil",
                    "2 free-range eggs",
                    "100g grated minas cheese",
                    "Salt to taste",
                ],
                "instructions": (
                    "Boil the water, milk and oil.\n"
                    "Scald the starch and mix well.\n"
                    "Let it cool a bit and add the eggs and cheese.\n"
                    "Knead everything by hand until smooth.\n"
                    "Shape into small balls and bake until golden."
                ),
            },
            {
                "title": "Cornmeal Cake",
                "description": "Simple cake for coffee time",
                "is_public": True,
                "ingredients": [
                    "2 cups cornmeal",
                    "1 cup wheat flour",
                    "2 cups sugar",
                    "3 eggs",
                    "1 cup milk",
                    "1/2 cup oil",
                    "1 tablespoon baking powder",
                ],
                "instructions": (
                    "Blend the eggs, milk, oil and sugar in a blender.\n"
                    "Mix in the cornmeal and flour, then the baking powder.\n"
                    "Bake in a greased pan at 180 degrees for about 40 minutes."
                ),
            },
        ],
    },
    {
        "name": "Chef Joao",
        "email": "joao@cookbook.dev",
        "recipes": [
            {
                "title": "Baked Rice",
                "description": "Uses up leftover lunch rice",
                "is_public": True,
                "ingredients": [
                    "3 cups cooked rice",
                    "200g chopped ham",
                    "200g mozzarella",
                    "1 carton cream",
                    "1 can corn",
                ],
                "instructions": (
                    "Mix the rice with the cream, ham and corn.\n"
                    "Put it in a baking dish and cover with the mozzarella.\n"
                    "Bake until the cheese melts."
                ),
            },
            {
                "title": "House Sauce",
                "description": "Homemade tomato sauce",
                "is_public": False,
                "ingredients": [
                    "6 ripe tomatoes",
                    "1 chopped onion",
                    "2 garlic cloves",
                    "Olive oil to taste",
                    "Fresh basil",
                ],
                "instructions": (
                    "Sauté the onion and garlic in olive oil.\n"
                    "Add the chopped tomatoes and simmer for 30 minutes.\n"
                    "Finish with basil."
                ),
            },
        ],
    },
]


@click.command("seed")
def seed_command() -> None:
    """Creates sample users and recipes. Safe to run more than once."""
    user_service = current_app.extensions["user_service"]
    recipe_service = current_app.extensions["recipe_service"]
    user_repository = UserRepository()

    for user_data in USERS:
        if user_repository.get_by_email(user_data["email"]):
            click.echo(f"Already exists: {user_data['email']}")
            continue

        user = user_service.create(
            CreateUserDTO(
                name=user_data["name"],
                email=user_data["email"],
                password=SEED_PASSWORD,
            )
        )
        for recipe in user_data["recipes"]:
            recipe_service.create(
                CreateRecipeDTO(
                    title=recipe["title"],
                    description=recipe["description"],
                    instructions=recipe["instructions"],
                    is_public=recipe["is_public"],
                    ingredients=[
                        CreateIngredientDTO(description=description)
                        for description in recipe["ingredients"]
                    ],
                    user_id=user.id,
                )
            )
        click.echo(f"Created: {user_data['email']} with {len(user_data['recipes'])} recipes")

    click.echo(f"Password for the sample users: {SEED_PASSWORD}")
