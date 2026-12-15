import json
import re
import secrets
import threading
import time
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from uuid import uuid4

from backend.feast_api.public_config import CONFIG_NAMES, load_public_config
from generate_project import BUILDER, generate, local_images, publish, write_json
from theme_registry import load_themes


class Conflict(ValueError):
    pass


def confined(path, root):
    if path.resolve() != path or not path.is_relative_to(root):
        raise ValueError("Linked and outside project paths are not supported.")
    return path


class Store:
    def __init__(self, root=BUILDER / "builder_data", outputs=BUILDER / "generated"):
        self.projects = confined(root / "projects", BUILDER)
        self.outputs = confined(outputs, BUILDER)
        self.schema = BUILDER / "config/publicConfig.schema.json"
        self.lock = threading.RLock()
        self.previews = {}

    def theme(self, theme):
        if theme not in load_themes(BUILDER):
            raise ValueError("Choose a registered theme.")

    def path(self, project):
        if not re.fullmatch(r"[0-9a-f]{32}", project):
            raise FileNotFoundError("Project not found.")
        path = confined(self.projects / project, self.projects)
        if not path.is_dir():
            raise FileNotFoundError("Project not found.")
        return path

    def state(self, directory):
        return json.loads(confined(directory / "project.json", directory).read_text(encoding="utf-8"))

    def write_state(self, directory, state):
        with TemporaryDirectory(dir=directory) as scratch:
            staged = Path(scratch) / "project.json"
            write_json(staged, state)
            staged.replace(directory / "project.json")

    def list_projects(self):
        with self.lock:
            return [self.state(self.path(item.name)) for item in sorted(self.projects.glob("*"))
                    if re.fullmatch(r"[0-9a-f]{32}", item.name)]

    def validate(self, destination, config, directory):
        if set(config) != set(CONFIG_NAMES):
            raise ValueError("Expected business, menu and content settings.")
        for key in CONFIG_NAMES:
            write_json(destination / (key + ".json"), config[key])
        validated = load_public_config(destination, schema_path=self.schema)
        local_images(validated, confined(directory / "assets", directory))
        return validated

    def create(self, name, theme):
        self.theme(theme)
        with self.lock:
            self.projects.mkdir(parents=True, exist_ok=True)
            project = uuid4().hex
            with TemporaryDirectory(dir=self.projects) as scratch:
                staged = Path(scratch) / project
                (staged / "assets/img").mkdir(parents=True)
                config = load_public_config(BUILDER / "config")
                config["businessConfig"]["name"] = name
                self.validate(staged / "config/1", config, staged)
                write_json(staged / "project.json", {
                    "id": project, "name": name, "theme": theme, "revision": 1,
                    "archived": False, "generations": [],
                })
                publish(staged, self.projects / project)
            return self.get(project)

    def revision(self, directory, revision):
        return confined(directory / "config" / str(revision), directory)

    def get(self, project):
        with self.lock:
            directory = self.path(project)
            state = self.state(directory)
            state["config"] = load_public_config(self.revision(directory, state["revision"]), schema_path=self.schema)
            assets = confined(directory / "assets/img", directory)
            state["assets"] = [{"id": p.name, "path": "/img/" + p.name, "bytes": p.stat().st_size}
                               for p in sorted(assets.glob("*.webp"))
                               if re.fullmatch(r"[0-9a-f]{32}\.webp", p.name) and p.is_file() and not p.is_symlink()]
            return state

    def asset(self, project, asset):
        if not re.fullmatch(r"[0-9a-f]{32}\.webp", asset):
            raise FileNotFoundError("Image not found.")
        directory = self.path(project)
        path = confined(directory / "assets/img" / asset, directory)
        if not path.is_file():
            raise FileNotFoundError("Image not found.")
        return path

    def add_asset(self, project, encoded):
        with self.lock:
            directory = self.path(project)
            assets = confined(directory / "assets/img", directory)
            name = uuid4().hex + ".webp"
            with TemporaryDirectory(dir=assets) as scratch:
                staged = Path(scratch) / name
                staged.write_bytes(encoded)
                staged.rename(assets / name)
            return {"id": name, "path": "/img/" + name, "bytes": len(encoded)}

    def current(self, directory, revision):
        state = self.state(directory)
        if state["revision"] != revision:
            raise Conflict("This project changed. Reopen it before saving or generating.")
        return state

    def update(self, project, revision, theme, config, archived=None):
        self.theme(theme)
        with self.lock:
            directory = self.path(project)
            state = self.current(directory, revision)
            config_dir = confined(directory / "config", directory)
            next_revision = 1 + max(int(p.name) for p in config_dir.iterdir() if p.name.isdecimal())
            with TemporaryDirectory(dir=config_dir) as scratch:
                staged = Path(scratch) / "revision"
                validated = self.validate(staged, config, directory)
                publish(staged, self.revision(directory, next_revision))
            state.update(revision=next_revision, theme=theme, name=validated["businessConfig"]["name"])
            if archived is not None:
                state["archived"] = archived
            self.write_state(directory, state)
            return self.get(project)

    def export(self, project, revision):
        with self.lock:
            directory = self.path(project)
            theme = self.current(directory, revision)["theme"]
        output = self.outputs / f"{project[:10]}-r{revision}-{uuid4().hex[:8]}"
        generate(theme, self.revision(directory, revision), output, confined(directory / "assets", directory))
        result = {"revision": revision, "theme": theme, "output": output.relative_to(BUILDER).as_posix()}
        with self.lock:
            state = self.state(directory)
            state["generations"].append(result)
            self.write_state(directory, state)
        return result

    def preview(self, project, theme, config):
        self.theme(theme)
        with self.lock:
            directory = self.path(project)
            with TemporaryDirectory(dir=directory) as scratch:
                validated = self.validate(Path(scratch), config, directory)
            key = secrets.token_urlsafe(24)
            now = time.monotonic()
            self.previews = {k: v for k, v in self.previews.items() if v[0] > now}
            if len(self.previews) >= 64:
                self.previews.pop(next(iter(self.previews)))
            self.previews[key] = (now + 1800, project, theme, validated)
            return key

    def preview_record(self, key):
        with self.lock:
            record = self.previews.get(key)
            if not record or record[0] < time.monotonic():
                raise FileNotFoundError("Preview expired. Refresh it from the dashboard.")
            return record[1:]

    def preview_config(self, key):
        _, theme, snapshot = self.preview_record(key)
        config = deepcopy(snapshot)
        def image(value):
            path = urlsplit(value).path
            if value.startswith("/img/") and path != "/img/placeholder.png":
                return f"/preview-assets/{key}/{Path(path).name}"
            return value
        business, menu, content = (config[name] for name in CONFIG_NAMES)
        business["logo"] = image(business["logo"])
        content["images"] = {name: image(value) for name, value in content["images"].items()}
        for item in [*menu["dishes"], *content["services"]["items"]]:
            item["image"] = image(item["image"])
        return {"theme": theme, "config": config}
