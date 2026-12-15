import json

from jsonschema import Draft7Validator


CONFIG_NAMES = ("businessConfig", "menuConfig", "contentConfig")


def load_public_config(directory, *, schema_path=None):
    def read_json(path):
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as error:
            raise RuntimeError(f"Cannot read catering configuration {path}: {error}") from error

    files = {name: read_json(directory / f"{name}.json") for name in CONFIG_NAMES}
    validator = Draft7Validator(read_json(schema_path or directory / "publicConfig.schema.json"))
    errors = [
        f"{error.json_path}: {error.message}" for error in validator.iter_errors(files)
    ]
    if errors:
        raise RuntimeError("Invalid catering configuration: " + "\n".join(errors))

    menu = files["menuConfig"]
    by_id = {dish["id"]: dish for dish in menu["dishes"]}
    if len(by_id) != len(menu["dishes"]) or len({item["id"] for item in menu["eventTypes"]}) != len(menu["eventTypes"]):
        raise RuntimeError("Invalid menuConfig.json: dish IDs and event IDs must be unique.")
    for dish_id in menu["featuredDishes"]:
        if dish_id not in by_id:
            raise RuntimeError(f"Invalid menuConfig.json: unknown featured dish {dish_id}")
    for dish_id in menu["dailyMenu"]:
        if by_id.get(dish_id, {}).get("dailyPrice") is None:
            raise RuntimeError(f"Invalid menuConfig.json: daily item requires a dish and price: {dish_id}")
    return files
