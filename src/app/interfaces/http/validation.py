from flask import jsonify
from pydantic import ValidationError

FIELD_LABELS = {
    "title": "Title",
    "description": "Description",
    "instructions": "Instructions",
    "ingredients": "Ingredients",
    "is_public": "Public recipe",
    "recipe_id": "Recipe",
    "source_data": "File",
    "name": "Name",
    "new_name": "New name",
    "email": "Email",
    "password": "Password",
    "old_password": "Current password",
    "new_password": "New password",
    "page": "Page",
    "per_page": "Items per page",
}

TYPE_ERRORS = {
    "string_type": "must be text",
    "bool_type": "must be true or false",
    "bool_parsing": "must be true or false",
    "int_type": "must be an integer",
    "int_parsing": "must be an integer",
    "list_type": "must be a list",
    "dict_type": "invalid format",
    "model_type": "invalid format",
}


def _field_label(loc: tuple) -> str:
    if len(loc) >= 2 and loc[0] == "ingredients" and isinstance(loc[1], int):
        return f"Ingredient {loc[1] + 1}"
    for part in reversed(loc):
        if isinstance(part, str):
            return FIELD_LABELS.get(part, part)
    return "Request"


def _describe(error: dict) -> str:
    kind = error["type"]
    ctx = error.get("ctx") or {}

    if kind == "missing":
        return "required"
    if kind == "string_too_short":
        minimum = ctx.get("min_length", 1)
        if minimum <= 1:
            return "required"
        return f"minimum of {minimum} characters"
    if kind == "string_too_long":
        return f"maximum of {ctx.get('max_length')} characters"
    if kind == "too_short":
        minimum = ctx.get("min_length", 1)
        noun = "ingredient" if error["loc"] and error["loc"][-1] == "ingredients" else "item"
        return f"add at least {minimum} {noun}" + ("" if minimum == 1 else "s")
    if kind == "too_long":
        return f"at most {ctx.get('max_length')} items"
    if kind == "string_pattern_mismatch":
        if error["loc"] and error["loc"][-1] == "source_data":
            return "upload a PNG, JPG or PDF file"
        return "invalid format"
    if kind == "value_error" and "email" in error.get("msg", "").lower():
        return "invalid email"
    if kind == "greater_than_equal":
        return f"must be at least {ctx.get('ge')}"
    if kind == "greater_than":
        return f"must be greater than {ctx.get('gt')}"
    if kind == "less_than_equal":
        return f"must be at most {ctx.get('le')}"
    if kind == "less_than":
        return f"must be less than {ctx.get('lt')}"
    return TYPE_ERRORS.get(kind, "invalid value")


def translate_errors(exc: ValidationError) -> list[dict]:
    translated = []
    for error in exc.errors():
        loc = tuple(error.get("loc", ()))
        translated.append({
            "field": ".".join(str(part) for part in loc),
            "message": f"{_field_label(loc)}: {_describe(error)}.",
        })
    return translated


def validation_error_response(exc: ValidationError):
    errors = translate_errors(exc)
    return (
        jsonify(
            {
                "error": "validation_error",
                "message": " ".join(error["message"] for error in errors),
                "code": "VALIDATION_ERROR",
                "errors": errors,
            }
        ),
        422,
    )
