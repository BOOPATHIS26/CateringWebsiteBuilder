"""Discover trusted theme manifests shared by the builder and generator."""

import json
import re
from pathlib import PurePosixPath


def relative_path(value):
    if not isinstance(value, str) or any(
        part in {".", ".."} or not re.fullmatch(r"[\w.-]+", part)
        for part in value.split("/")
    ):
        raise ValueError(f"Invalid theme file path: {value}")
    return PurePosixPath(value)


def load_themes(builder):
    frontend = builder / "frontend"
    directory = frontend / "src/themes"
    themes = {}
    for path in sorted(directory.glob("*/theme.json")):
        if path.resolve() != path:
            raise ValueError(f"Linked theme manifest: {path}")
        manifest = json.loads(path.read_text(encoding="utf-8"))
        theme = manifest["id"]
        if theme != path.parent.name or not re.fullmatch(r"[a-z][a-z0-9-]*", theme):
            raise ValueError(f"Invalid theme ID in {path}")
        entry = relative_path(manifest["entry"])
        files = {relative_path(name) for name in manifest["files"]}
        html = relative_path(manifest["html"])
        if (
            entry != PurePosixPath("index.jsx") or entry not in files or html.suffix != ".html"
            or not (frontend / html).is_file()
            or (frontend / html).resolve() != frontend / html
            or not isinstance(manifest["label"], str) or not manifest["label"].strip()
        ):
            raise ValueError(f"Invalid entry, HTML or label in {path}")
        if any(
            any(part.startswith(".") for part in file.parts)
            or file.suffix.lower() not in {".jsx", ".js", ".css", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg", ".woff2"}
            or not (path.parent / file).is_file()
            or (path.parent / file).resolve() != path.parent / file
            for file in files
        ):
            raise ValueError(f"Invalid, linked or missing theme asset in {path}")
        controls = manifest.get("appearance", [])
        if not isinstance(controls, list) or any(
            control not in ("background", "text", "accent", "headingFont", "bodyFont") for control in controls
        ):
            raise ValueError(f"Invalid appearance controls in {path}")
        themes[theme] = manifest
    return themes
