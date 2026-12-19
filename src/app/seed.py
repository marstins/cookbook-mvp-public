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
                "title": "Brazilian Cheese Bread",
                "description": "Crispy chewy cassava-starch rolls",
                "category": "bread",
                "origin": "brazilian",
                "is_public": True,
                "ingredients": [
                    "500g tapioca flour",
                    "1 cup water",
                    "1 cup milk",
                    "1/2 cup vegetable oil",
                    "2 eggs",
                    "100g grated parmesan cheese",
                    "1 tsp salt",
                ],
                "instructions": (
                    "Boil the water, milk, oil and salt.\n"
                    "Scald the tapioca flour and mix well.\n"
                    "Let cool slightly, then mix in the eggs and cheese.\n"
                    "Shape into small balls and bake at 200 C until golden."
                ),
            },
            {
                "title": "Spaghetti Carbonara",
                "description": "Classic Roman egg and cheese pasta",
                "category": "pasta",
                "origin": "italian",
                "is_public": True,
                "ingredients": [
                    "400g spaghetti",
                    "150g guanciale",
                    "3 egg yolks",
                    "1 cup pecorino romano",
                    "1 tsp black pepper",
                ],
                "instructions": (
                    "Cook spaghetti in salted water until al dente.\n"
                    "Crisp the guanciale in a skillet over medium heat.\n"
                    "Toss hot pasta with guanciale, then stir in egg yolks, "
                    "cheese and pasta water off the heat until glossy."
                ),
            },
            {
                "title": "Cornmeal Cake",
                "description": "Simple Brazilian cake for coffee",
                "category": "dessert",
                "origin": "brazilian",
                "is_public": True,
                "ingredients": [
                    "2 cups cornmeal",
                    "1 cup wheat flour",
                    "2 cups sugar",
                    "3 eggs",
                    "1 cup milk",
                    "1/2 cup oil",
                    "1 tbsp baking powder",
                ],
                "instructions": (
                    "Blend the eggs, milk, oil and sugar until smooth.\n"
                    "Fold in the cornmeal, flour and baking powder.\n"
                    "Bake in a greased pan at 180 C for 40 minutes."
                ),
            },
        ],
    },
    {
        "name": "Chef Joao",
        "email": "joao@cookbook.dev",
        "recipes": [
            {
                "title": "Margherita Pizza",
                "description": "Thin crust tomato and basil pizza",
                "category": "pizza",
                "origin": "italian",
                "is_public": True,
                "ingredients": [
                    "1 pizza dough ball",
                    "1/2 cup crushed tomatoes",
                    "150g fresh mozzarella",
                    "Fresh basil leaves",
                    "1 tbsp olive oil",
                    "Salt to taste",
                ],
                "instructions": (
                    "Stretch the dough onto a floured peel.\n"
                    "Spread crushed tomatoes and top with mozzarella.\n"
                    "Bake at maximum oven heat until blistered, then add basil and olive oil."
                ),
            },
            {
                "title": "Baked Ham and Cheese Rice",
                "description": "Creamy oven-baked rice casserole",
                "category": "casserole",
                "origin": "brazilian",
                "is_public": True,
                "ingredients": [
                    "3 cups cooked rice",
                    "200g chopped ham",
                    "200g mozzarella",
                    "1 cup heavy cream",
                    "1 cup sweet corn",
                ],
                "instructions": (
                    "Mix the rice with the cream, ham and corn.\n"
                    "Transfer to a baking dish and top with mozzarella.\n"
                    "Bake at 190 C until bubbling and golden."
                ),
            },
            {
                "title": "House Marinara Pasta",
                "description": "Private family tomato pasta",
                "category": "pasta",
                "origin": "italian",
                "is_public": False,
                "ingredients": [
                    "300g penne pasta",
                    "6 ripe tomatoes",
                    "1 chopped onion",
                    "2 garlic cloves",
                    "2 tbsp olive oil",
                    "Fresh basil",
                ],
                "instructions": (
                    "Saute onion and garlic in olive oil.\n"
                    "Add chopped tomatoes and simmer for 30 minutes.\n"
                    "Toss with cooked penne and fresh basil."
                ),
            },
            {
                "title": "Classic Tiramisu",
                "description": "Espresso-soaked Italian dessert",
                "category": "dessert",
                "origin": "italian",
                "is_public": True,
                "ingredients": [
                    "250g mascarpone cheese",
                    "200g ladyfinger biscuits",
                    "1 cup brewed espresso",
                    "3 egg yolks",
                    "1/2 cup sugar",
                    "2 tbsp cocoa powder",
                ],
                "instructions": (
                    "Whisk egg yolks and sugar, then fold in mascarpone.\n"
                    "Dip ladyfingers briefly in cooled espresso and layer in a dish.\n"
                    "Spread mascarpone cream, chill 4 hours and dust with cocoa."
                ),
            },
        ],
    },
    {
        "name": "Chef Elena",
        "email": "elena@cookbook.dev",
        "recipes": [
            {
                "title": "Greek Village Salad",
                "description": "Crisp cucumber, tomato and feta",
                "category": "salad",
                "origin": "greek",
                "is_public": True,
                "ingredients": [
                    "3 ripe tomatoes",
                    "1 cucumber",
                    "1/2 red onion",
                    "100g kalamata olives",
                    "150g feta cheese",
                    "3 tbsp olive oil",
                    "1 tsp dried oregano",
                ],
                "instructions": (
                    "Cut tomatoes, cucumber and onion into chunky pieces.\n"
                    "Add olives and a block of feta on top.\n"
                    "Drizzle with olive oil and sprinkle with oregano."
                ),
            },
            {
                "title": "Street Beef Tacos",
                "description": "Warm corn tortillas with lime",
                "category": "sandwich",
                "origin": "mexican",
                "is_public": True,
                "ingredients": [
                    "8 corn tortillas",
                    "300g flank steak",
                    "1/2 cup chopped cilantro",
                    "1 diced white onion",
                    "2 limes",
                    "1 jalapeno",
                ],
                "instructions": (
                    "Sear seasoned steak and dice into small cubes.\n"
                    "Warm corn tortillas on a hot griddle.\n"
                    "Fill with beef and top with onion, cilantro, jalapeno and lime."
                ),
            },
            {
                "title": "Buttermilk Pancakes",
                "description": "Fluffy American morning pancakes",
                "category": "breakfast",
                "origin": "american",
                "is_public": True,
                "ingredients": [
                    "2 cups flour",
                    "2 cups buttermilk",
                    "2 eggs",
                    "3 tbsp melted butter",
                    "2 tbsp sugar",
                    "2 tsp baking powder",
                ],
                "instructions": (
                    "Whisk dry ingredients in a bowl.\n"
                    "Stir in buttermilk, eggs and melted butter until just combined.\n"
                    "Cook ladles of batter on a greased griddle until golden."
                ),
            },
            {
                "title": "Crispy Spanish Churros",
                "description": "Fried dough dusted with cinnamon",
                "category": "dessert",
                "origin": "spanish",
                "is_public": True,
                "ingredients": [
                    "1 cup water",
                    "2 tbsp butter",
                    "1 cup all-purpose flour",
                    "2 eggs",
                    "1/2 cup sugar",
                    "1 tsp ground cinnamon",
                ],
                "instructions": (
                    "Boil water and butter, then stir in flour until a dough forms.\n"
                    "Beat in eggs, pipe strips into hot oil and fry until golden.\n"
                    "Toss warm churros in cinnamon sugar."
                ),
            },
        ],
    },
    {
        "name": "Chef Kenji",
        "email": "kenji@cookbook.dev",
        "recipes": [
            {
                "title": "Savory Miso Ramen",
                "description": "Rich miso broth with noodles",
                "category": "soup",
                "origin": "japanese",
                "is_public": True,
                "ingredients": [
                    "2 packs ramen noodles",
                    "3 tbsp miso paste",
                    "4 cups dashi broth",
                    "2 tbsp soy sauce",
                    "1 tbsp sesame oil",
                    "2 green onions",
                    "1 tbsp fresh ginger",
                ],
                "instructions": (
                    "Saute ginger in sesame oil, then add dashi and soy sauce.\n"
                    "Whisk in miso paste over low heat without boiling.\n"
                    "Pour over cooked ramen noodles and garnish with green onions."
                ),
            },
            {
                "title": "Crispy Vegetable Samosas",
                "description": "Spiced potato pastry triangles",
                "category": "appetizer",
                "origin": "indian",
                "is_public": True,
                "ingredients": [
                    "3 potatoes",
                    "1/2 cup green peas",
                    "1 tsp garam masala",
                    "1 tsp cumin seeds",
                    "1/2 tsp turmeric",
                    "Pastry wrappers",
                ],
                "instructions": (
                    "Boil and mash potatoes, then saute with peas and spices.\n"
                    "Fill pastry wrappers and fold into triangles.\n"
                    "Fry or bake until crisp and golden brown."
                ),
            },
            {
                "title": "Classic French Onion Soup",
                "description": "Caramelized onions and gruyere",
                "category": "soup",
                "origin": "french",
                "is_public": True,
                "ingredients": [
                    "4 yellow onions",
                    "3 tbsp butter",
                    "4 cups beef broth",
                    "1/2 cup white wine",
                    "1 tsp fresh thyme",
                    "100g gruyere cheese",
                    "4 baguette slices",
                ],
                "instructions": (
                    "Slowly caramelize sliced onions in butter for 40 minutes.\n"
                    "Deglaze with white wine, add broth and thyme, and simmer.\n"
                    "Top bowls with toasted baguette and gruyere, then broil."
                ),
            },
            {
                "title": "Iced Thai Milk Tea",
                "description": "Sweet spiced black tea over ice",
                "category": "beverage",
                "origin": "thai",
                "is_public": True,
                "ingredients": [
                    "3 tbsp black tea",
                    "2 cups water",
                    "3 tbsp condensed milk",
                    "2 tbsp evaporated milk",
                    "1 star anise",
                    "Ice cubes",
                ],
                "instructions": (
                    "Steep black tea and star anise in hot water for 5 minutes.\n"
                    "Strain and stir in condensed milk until dissolved.\n"
                    "Pour over ice and float evaporated milk on top."
                ),
            },
            {
                "title": "Vanilla Creme Brulee",
                "description": "Silky custard with caramel crust",
                "category": "dessert",
                "origin": "french",
                "is_public": True,
                "ingredients": [
                    "2 cups heavy cream",
                    "5 egg yolks",
                    "1/2 cup granulated sugar",
                    "1 tsp vanilla extract",
                    "1 pinch salt",
                ],
                "instructions": (
                    "Warm cream with vanilla, then temper into whisked yolks and sugar.\n"
                    "Bake ramekins in a water bath at 160 C until set and chill.\n"
                    "Sprinkle sugar on top and torch until crisp and golden."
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
                    category=recipe["category"],
                    origin=recipe["origin"],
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
