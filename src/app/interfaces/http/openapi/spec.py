"""Cookbook API — OpenAPI 3.0 specification generated in code (no annotations in the blueprints)."""


def build_openapi_spec() -> dict:
    return {
        "openapi": "3.0.3",
        "info": {
            "title": "Cookbook API",
            "version": "1.0.0",
            "description": (
                "Cookbook API: HTTP service for users, authentication, recipes "
                "(public, private and discovery) and drafts imported from "
                "photos via OCR.space."
            ),
        },
        "servers": [{"url": "/", "description": "Same origin as the Flask application"}],
        "tags": [
            {"name": "System"},
            {"name": "Users"},
            {"name": "Authentication"},
            {"name": "Recipes"},
            {"name": "Drafts"},
        ],
        "paths": _paths(),
        "components": {
            "parameters": {
                "UserIdHeader": {
                    "name": "user-id",
                    "in": "header",
                    "required": True,
                    "schema": {"type": "string"},
                },
                "UserIdHeaderOptional": {
                    "name": "user-id",
                    "in": "header",
                    "required": False,
                    "schema": {"type": "string"},
                },
                "PageQuery": {
                    "name": "page",
                    "in": "query",
                    "schema": {"type": "integer", "minimum": 1, "default": 1},
                },
                "PerPageQuery": {
                    "name": "per_page",
                    "in": "query",
                    "schema": {"type": "integer", "minimum": 1, "default": 10},
                },
            },
            "schemas": _schemas(),
        },
    }


def _schemas() -> dict:
    return {
        "UserPublic": {
            "type": "object",
            "properties": {
                "id": {"type": "string"},
                "name": {"type": "string"},
                "email": {"type": "string", "format": "email"},
                "created_at": {"type": "string", "format": "date-time"},
            },
            "required": ["id", "name", "email", "created_at"],
        },
        "CreateUserBody": {
            "type": "object",
            "properties": {
                "name": {"type": "string", "minLength": 5, "maxLength": 20},
                "email": {"type": "string", "format": "email"},
                "password": {"type": "string", "minLength": 8, "maxLength": 30},
            },
            "required": ["name", "email", "password"],
        },
        "UpdateUserPasswordBody": {
            "type": "object",
            "properties": {
                "email": {"type": "string", "format": "email"},
                "old_password": {"type": "string"},
                "new_password": {"type": "string"},
            },
            "required": ["email", "old_password", "new_password"],
        },
        "UpdateUserNameBody": {
            "type": "object",
            "properties": {
                "email": {"type": "string", "format": "email"},
                "new_name": {"type": "string", "minLength": 5, "maxLength": 20},
            },
            "required": ["email", "new_name"],
        },
        "LoginBody": {
            "type": "object",
            "properties": {
                "email": {"type": "string", "format": "email"},
                "password": {"type": "string", "minLength": 8},
            },
            "required": ["email", "password"],
        },
        "Ingredient": {
            "type": "object",
            "properties": {
                "id": {"type": "string"},
                "description": {"type": "string"},
                "recipe_id": {"type": "string"},
                "created_at": {"type": "string", "format": "date-time"},
            },
        },
        "RecipePublic": {
            "type": "object",
            "properties": {
                "title": {"type": "string"},
                "id": {"type": "string"},
                "description": {"type": "string"},
                "instructions": {"type": "string"},
                "category": {"type": "string", "nullable": True, "maxLength": 50},
                "origin": {"type": "string", "nullable": True, "maxLength": 20},
                "is_public": {"type": "boolean"},
                "ingredients": {
                    "type": "array",
                    "items": {"$ref": "#/components/schemas/Ingredient"},
                },
                "author_id": {"type": "string"},
                "author_name": {"type": "string"},
                "original_recipe_id": {"type": "string", "nullable": True},
                "original_author_id": {"type": "string", "nullable": True},
                "original_author_name": {"type": "string", "nullable": True},
                "created_at": {"type": "string", "format": "date-time"},
            },
        },
        "CreateIngredientBody": {
            "type": "object",
            "properties": {
                "description": {"type": "string", "minLength": 1, "maxLength": 30},
            },
            "required": ["description"],
        },
        "CreateRecipeBody": {
            "type": "object",
            "properties": {
                "title": {"type": "string", "minLength": 1, "maxLength": 40},
                "description": {"type": "string", "minLength": 1, "maxLength": 50},
                "instructions": {"type": "string", "minLength": 1, "maxLength": 1000},
                "category": {"type": "string", "nullable": True, "maxLength": 50},
                "origin": {"type": "string", "nullable": True, "maxLength": 20},
                "is_public": {"type": "boolean", "default": False},
                "ingredients": {
                    "type": "array",
                    "minItems": 1,
                    "items": {"$ref": "#/components/schemas/CreateIngredientBody"},
                },
            },
            "required": ["title", "description", "instructions", "ingredients"],
        },
        "SaveRecipeBody": {
            "type": "object",
            "properties": {"recipe_id": {"type": "string"}},
            "required": ["recipe_id"],
        },
        "PaginationMeta": {
            "type": "object",
            "properties": {
                "page": {"type": "integer"},
                "per_page": {"type": "integer"},
                "total_items": {"type": "integer", "minimum": 0},
                "total_pages": {"type": "integer", "minimum": 0},
            },
            "required": ["page", "per_page", "total_items", "total_pages"],
        },
        "PaginatedRecipes": {
            "type": "object",
            "properties": {
                "items": {
                    "type": "array",
                    "items": {"$ref": "#/components/schemas/RecipePublic"},
                },
                "pagination": {"$ref": "#/components/schemas/PaginationMeta"},
            },
            "required": ["items", "pagination"],
        },
        "DraftIngredient": {
            "type": "object",
            "properties": {"description": {"type": "string"}},
            "required": ["description"],
        },
        "DraftPublic": {
            "type": "object",
            "properties": {
                "id": {"type": "string"},
                "author_id": {"type": "string"},
                "title": {"type": "string", "nullable": True},
                "description": {"type": "string", "nullable": True},
                "instructions": {"type": "string", "nullable": True},
                "category": {"type": "string", "nullable": True, "maxLength": 50},
                "origin": {"type": "string", "nullable": True, "maxLength": 20},
                "ingredients": {
                    "type": "array",
                    "items": {"$ref": "#/components/schemas/DraftIngredient"},
                },
                "is_draft": {"type": "boolean", "enum": [True]},
                "created_at": {"type": "string", "format": "date-time"},
            },
            "required": ["id", "author_id", "ingredients", "is_draft", "created_at"],
        },
        "CreateDraftBody": {
            "type": "object",
            "properties": {
                "source_data": {
                    "type": "string",
                    "description": (
                        "Recipe file as a base64 data URI. Accepted types: "
                        "image/jpeg, image/png and application/pdf. File up to 1 MiB."
                    ),
                    "pattern": r"^data:(image/jpeg|image/png|application/pdf);base64,[A-Za-z0-9+/]+=*$",
                    "example": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ...",
                },
            },
            "required": ["source_data"],
        },
        "UpdateDraftBody": {
            "type": "object",
            "description": (
                "Without the recipe limits, because OCR text usually exceeds "
                "them. The recipe limits apply when creating the recipe from the draft."
            ),
            "properties": {
                "title": {"type": "string", "nullable": True, "maxLength": 255},
                "description": {"type": "string", "nullable": True, "maxLength": 255},
                "instructions": {"type": "string", "nullable": True},
                "category": {"type": "string", "nullable": True, "maxLength": 50},
                "origin": {"type": "string", "nullable": True, "maxLength": 20},
                "ingredients": {
                    "type": "array",
                    "items": {"$ref": "#/components/schemas/DraftIngredient"},
                },
            },
            "required": ["ingredients"],
        },
        "PaginatedDrafts": {
            "type": "object",
            "properties": {
                "items": {
                    "type": "array",
                    "items": {"$ref": "#/components/schemas/DraftPublic"},
                },
                "pagination": {"$ref": "#/components/schemas/PaginationMeta"},
            },
            "required": ["items", "pagination"],
        },
        "HttpError": {
            "type": "object",
            "properties": {
                "error": {"type": "string"},
                "message": {"type": "string"},
                "code": {"type": "string"},
            },
        },
        "ValidationErrorBody": {
            "type": "object",
            "properties": {
                "error": {"type": "string", "example": "validation_error"},
                "message": {
                    "type": "string",
                    "description": "All `errors` messages, joined.",
                    "example": "Title: maximum of 40 characters. Ingredient 3: required.",
                },
                "code": {"type": "string", "example": "VALIDATION_ERROR"},
                "errors": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "field": {"type": "string", "example": "ingredients.2.description"},
                            "message": {"type": "string", "example": "Ingredient 3: required."},
                        },
                    },
                },
            },
        },
    }


def _paths() -> dict:
    return {
        "/": {
            "get": {
                "tags": ["Sistema"],
                "summary": "Health check",
                "responses": {"200": {"description": "API is up", "content": {"text/plain": {"schema": {"type": "string"}}}}},
            }
        },
        "/auth/": {
            "post": {
                "tags": ["Authentication"],
                "summary": "Login",
                "requestBody": {
                    "required": True,
                    "content": {"application/json": {"schema": {"$ref": "#/components/schemas/LoginBody"}}},
                },
                "responses": {
                    "200": {
                        "description": "Authenticated user",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/UserPublic"}}},
                    },
                    "401": {
                        "description": "Invalid credentials",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Invalid payload",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            }
        },
        "/users/": {
            "get": {
                "tags": ["Users"],
                "summary": "List users",
                "responses": {
                    "200": {
                        "description": "List",
                        "content": {
                            "application/json": {
                                "schema": {
                                    "type": "array",
                                    "items": {"$ref": "#/components/schemas/UserPublic"},
                                }
                            }
                        },
                    }
                },
            },
            "post": {
                "tags": ["Users"],
                "summary": "Create user",
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/CreateUserBody"}},
                    },
                },
                "responses": {
                    "201": {
                        "description": "Created",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/UserPublic"}}},
                    },
                    "409": {
                        "description": "Conflict (email or name)",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Validation",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/users/{user_id}": {
            "parameters": [{"name": "user_id", "in": "path", "required": True, "schema": {"type": "string"}}],
            "get": {
                "tags": ["Users"],
                "summary": "Get user",
                "responses": {
                    "200": {
                        "description": "OK",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/UserPublic"}}},
                    },
                    "404": {
                        "description": "Not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                },
            },
            "delete": {
                "tags": ["Users"],
                "summary": "Delete user",
                "responses": {
                    "204": {"description": "No body"},
                    "404": {
                        "description": "Not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                },
            },
        },
        "/users/{user_id}/change-name": {
            "parameters": [{"name": "user_id", "in": "path", "required": True, "schema": {"type": "string"}}],
            "patch": {
                "tags": ["Users"],
                "summary": "Change name",
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/UpdateUserNameBody"}},
                    },
                },
                "responses": {
                    "200": {
                        "description": "OK",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/UserPublic"}}},
                    },
                    "404": {
                        "description": "Not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "409": {
                        "description": "Conflict",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Validation",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/users/{user_id}/change-password": {
            "parameters": [{"name": "user_id", "in": "path", "required": True, "schema": {"type": "string"}}],
            "patch": {
                "tags": ["Users"],
                "summary": "Change password",
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/UpdateUserPasswordBody"}},
                    },
                },
                "responses": {
                    "200": {
                        "description": "OK",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/UserPublic"}}},
                    },
                    "404": {
                        "description": "Not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "409": {
                        "description": "Incorrect password or business rule",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Validation",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/recipes/": {
            "get": {
                "tags": ["Recipes"],
                "summary": "List all recipes",
                "responses": {
                    "200": {
                        "description": "List",
                        "content": {
                            "application/json": {
                                "schema": {"type": "array", "items": {"$ref": "#/components/schemas/RecipePublic"}},
                            }
                        },
                    },
                },
            },
            "post": {
                "tags": ["Recipes"],
                "summary": "Create recipe",
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/CreateRecipeBody"}},
                    },
                },
                "parameters": [{"$ref": "#/components/parameters/UserIdHeader"}],
                "responses": {
                    "201": {
                        "description": "Created",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/RecipePublic"}}},
                    },
                    "404": {
                        "description": "Author not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "409": {
                        "description": "Integrity conflict",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Validation",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/recipes/discover": {
            "parameters": [
                {"$ref": "#/components/parameters/UserIdHeaderOptional"},
                {"$ref": "#/components/parameters/PageQuery"},
                {"$ref": "#/components/parameters/PerPageQuery"},
            ],
            "get": {
                "tags": ["Recipes"],
                "summary": "Discover public recipes (paginated)",
                "responses": {
                    "200": {
                        "description": "Page",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/PaginatedRecipes"}}},
                    },
                    "422": {
                        "description": "Invalid query",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/recipes/for-you": {
            "parameters": [
                {"$ref": "#/components/parameters/UserIdHeaderOptional"},
                {"$ref": "#/components/parameters/PageQuery"},
                {"$ref": "#/components/parameters/PerPageQuery"},
            ],
            "get": {
                "tags": ["Recipes"],
                "summary": "Recipes picked for the user (paginated)",
                "responses": {
                    "200": {
                        "description": "Page",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/PaginatedRecipes"}}},
                    },
                    "422": {
                        "description": "Invalid query",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/recipes/author/{author_id}": {
            "parameters": [
                {"name": "author_id", "in": "path", "required": True, "schema": {"type": "string"}},
                {"$ref": "#/components/parameters/PageQuery"},
                {"$ref": "#/components/parameters/PerPageQuery"},
            ],
            "get": {
                "tags": ["Recipes"],
                "summary": "Author's recipes (paginated)",
                "responses": {
                    "200": {
                        "description": "Page",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/PaginatedRecipes"}}},
                    },
                    "404": {
                        "description": "User not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Invalid query",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/recipes/save": {
            "post": {
                "tags": ["Recipes"],
                "summary": "Save a copy of a recipe",
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/SaveRecipeBody"}},
                    },
                },
                "parameters": [{"$ref": "#/components/parameters/UserIdHeader"}],
                "responses": {
                    "201": {
                        "description": "Copy created",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/RecipePublic"}}},
                    },
                    "404": {
                        "description": "Recipe or user not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "409": {
                        "description": "Duplicate copy (the user already saved this recipe) or integrity",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Validation",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
        },
        "/recipes/{recipe_id}": {
            "parameters": [{"name": "recipe_id", "in": "path", "required": True, "schema": {"type": "string"}}],
            "get": {
                "tags": ["Recipes"],
                "summary": "Get recipe",
                "responses": {
                    "200": {
                        "description": "OK",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/RecipePublic"}}},
                    },
                    "404": {
                        "description": "Not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                },
            },
            "put": {
                "tags": ["Recipes"],
                "summary": "Update recipe",
                "parameters": [{"$ref": "#/components/parameters/UserIdHeader"}],
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/CreateRecipeBody"}},
                    },
                },
                "responses": {
                    "200": {
                        "description": "OK",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/RecipePublic"}}},
                    },
                    "401": {
                        "description": "The user is not the recipe author",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "404": {
                        "description": "Not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "409": {
                        "description": "Integrity",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "422": {
                        "description": "Validation",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
                    },
                },
            },
            "delete": {
                "tags": ["Recipes"],
                "summary": "Delete recipe",
                "parameters": [{"$ref": "#/components/parameters/UserIdHeader"}],
                "responses": {
                    "204": {"description": "No body"},
                    "401": {
                        "description": "The user is not the recipe author",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                    "404": {
                        "description": "Not found",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
                    },
                },
            },
        },
        **_draft_paths(),
    }


def _error(description: str) -> dict:
    return {
        "description": description,
        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/HttpError"}}},
    }


def _validation_error(description: str = "Validation") -> dict:
    return {
        "description": description,
        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ValidationErrorBody"}}},
    }


def _draft_body(description: str) -> dict:
    return {
        "description": description,
        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/DraftPublic"}}},
    }


def _draft_paths() -> dict:
    return {
        "/drafts/": {
            "get": {
                "tags": ["Drafts"],
                "summary": "List all drafts",
                "responses": {
                    "200": {
                        "description": "List",
                        "content": {
                            "application/json": {
                                "schema": {"type": "array", "items": {"$ref": "#/components/schemas/DraftPublic"}},
                            }
                        },
                    },
                },
            },
            "post": {
                "tags": ["Drafts"],
                "summary": "Import a recipe from a photo or PDF",
                "description": (
                    "Sends the file to OCR.space and creates a draft with the extracted text. "
                    "If the text has the headings \"Ingredients\" and \"Instructions\" (or \"Directions\"), "
                    "title, ingredients and instructions are split; otherwise the "
                    "whole text goes to instructions."
                ),
                "parameters": [{"$ref": "#/components/parameters/UserIdHeader"}],
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/CreateDraftBody"}},
                    },
                },
                "responses": {
                    "201": _draft_body("Draft created"),
                    "404": _error("User not found"),
                    "409": _error("Integrity conflict"),
                    "413": _error("Request body above the limit (MAX_CONTENT_LENGTH)"),
                    "422": {
                        "description": (
                            "Invalid payload (data URI type or format) or file "
                            "without readable text (code UNREADABLE_FILE)"
                        ),
                        "content": {
                            "application/json": {
                                "schema": {
                                    "oneOf": [
                                        {"$ref": "#/components/schemas/ValidationErrorBody"},
                                        {"$ref": "#/components/schemas/HttpError"},
                                    ]
                                }
                            }
                        },
                    },
                    "502": _error("OCR.space failure or unavailability"),
                },
            },
        },
        "/drafts/author/{author_id}": {
            "parameters": [
                {"name": "author_id", "in": "path", "required": True, "schema": {"type": "string"}},
                {"$ref": "#/components/parameters/PageQuery"},
                {"$ref": "#/components/parameters/PerPageQuery"},
            ],
            "get": {
                "tags": ["Drafts"],
                "summary": "Author's drafts (paginated)",
                "responses": {
                    "200": {
                        "description": "Page",
                        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/PaginatedDrafts"}}},
                    },
                    "404": _error("User not found"),
                    "422": _validation_error("Invalid query"),
                },
            },
        },
        "/drafts/{draft_id}": {
            "parameters": [{"name": "draft_id", "in": "path", "required": True, "schema": {"type": "string"}}],
            "get": {
                "tags": ["Drafts"],
                "summary": "Get draft",
                "responses": {
                    "200": _draft_body("OK"),
                    "404": _error("Not found"),
                },
            },
            "put": {
                "tags": ["Drafts"],
                "summary": "Update draft",
                "parameters": [{"$ref": "#/components/parameters/UserIdHeader"}],
                "requestBody": {
                    "required": True,
                    "content": {
                        "application/json": {"schema": {"$ref": "#/components/schemas/UpdateDraftBody"}},
                    },
                },
                "responses": {
                    "200": _draft_body("OK"),
                    "401": _error("The user is not the draft author"),
                    "404": _error("Not found"),
                    "409": _error("Integrity"),
                    "422": _validation_error(),
                },
            },
            "delete": {
                "tags": ["Drafts"],
                "summary": "Delete draft",
                "description": (
                    "Also used by the front end right after POST /recipes/ when the "
                    "draft becomes a recipe."
                ),
                "parameters": [{"$ref": "#/components/parameters/UserIdHeader"}],
                "responses": {
                    "204": {"description": "No body"},
                    "401": _error("The user is not the draft author"),
                    "404": _error("Not found"),
                    "409": _error("Integrity"),
                },
            },
        },
    }
