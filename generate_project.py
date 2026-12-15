"""Package a standalone catering project from the builder's public templates."""

import argparse
import json
import os
import re
import shutil
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlsplit

from backend.feast_api.public_config import CONFIG_NAMES, load_public_config
from theme_registry import load_themes


BUILDER = Path(__file__).resolve().parent
SHARED_FILES = (
    "frontend/.env.example",
    "frontend/.oxlintrc.json",
    "frontend/vite.config.js",
    "frontend/src/main.jsx",
    "frontend/src/businessConfig.js",
    "frontend/src/shared/api.js",
    "frontend/src/shared/routes.js",
    "frontend/src/shared/useChat.js",
    "frontend/src/shared/usePageMetadata.js",
    "frontend/src/shared/useQuoteForm.js",
    "backend/.env.example",
    "backend/server.py",
    "backend/requirements.txt",
    "backend/feast_api/__init__.py",
    "backend/feast_api/business_config.py",
    "backend/feast_api/chat_agent.py",
    "backend/feast_api/config.py",
    "backend/feast_api/database.py",
    "backend/feast_api/main.py",
    "backend/feast_api/middleware.py",
    "backend/feast_api/public_config.py",
    "backend/feast_api/router.py",
    "backend/feast_api/schemas.py",
    "backend/feast_api/services.py",
    "config/publicConfig.schema.json",
)
IMAGE_TYPES = {".avif", ".gif", ".jpeg", ".jpg", ".png", ".svg", ".webp"}
DEFAULT_IMAGE = PurePosixPath("img/placeholder.png")


def within(path, directory, label):
    resolved = path.resolve()
    if not resolved.is_relative_to(directory):
        raise ValueError(f"{label} must stay inside {directory}.")
    return resolved


def source_file(path, directory):
    source = within(path, directory, "Source file")
    if source != path.absolute():
        raise ValueError(f"Linked source files are not supported: {path}")
    if not source.is_file():
        raise ValueError(f"Missing file: {path}")
    return source


def image_urls(config):
    business = config["businessConfig"]
    menu = config["menuConfig"]
    content = config["contentConfig"]
    yield business["logo"]
    yield from content["images"].values()
    yield from (dish["image"] for dish in menu["dishes"])
    yield from (service["image"] for service in content["services"]["items"])


def local_images(config, assets):
    found = {}
    for image in image_urls(config):
        if not image:
            continue
        url = urlsplit(image)
        if url.scheme in {"http", "https"} and url.netloc:
            continue
        decoded = unquote(url.path)
        parts = decoded.lstrip("/").split("/")
        relative = PurePosixPath(*parts)
        if (
            not image.startswith("/img/") or parts[0] != "img"
            or any(not re.fullmatch(r"[a-zA-Z0-9._-]+", part) or part in {".", ".."} for part in parts)
            or relative.suffix.lower() not in IMAGE_TYPES
        ):
            raise ValueError(f"Local image must be an image URL under /img/: {image}")
        if relative == DEFAULT_IMAGE:
            found[relative] = source_file(BUILDER / "frontend/public" / relative, BUILDER)
        elif assets is None:
            raise ValueError(f"Use --assets to supply the public image {image}.")
        else:
            found[relative] = source_file(assets / relative, assets)
    return found


def write_text(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def write_json(path, data):
    write_text(path, json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False) + "\n")


def copy_file(source, destination):
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, destination)


def write_frontend(destination, theme):
    source = BUILDER / "frontend"
    frontend = destination / "frontend"
    entry = source / theme["html"]
    html = entry.read_text(encoding="utf-8").replace('src="./main.jsx"', 'src="/src/main.jsx"')
    write_text(frontend / "index.html", html)
    write_text(frontend / "src/App.jsx", f"""import Theme from './themes/{theme['id']}/{theme['entry']}'

export default function App() {{
  return <Theme />
}}
""")
    package = json.loads((source / "package.json").read_text(encoding="utf-8"))
    lock = json.loads((source / "package-lock.json").read_text(encoding="utf-8"))
    name = "catering-customer-frontend"
    package["name"] = lock["name"] = lock["packages"][""]["name"] = name
    package["scripts"] = {key: package["scripts"][key] for key in ("dev", "build", "lint", "preview")}
    write_json(frontend / "package.json", package)
    write_json(frontend / "package-lock.json", lock)
    write_json(frontend / "vercel.json", {
        "$schema": "https://openapi.vercel.sh/vercel.json",
        "rewrites": [{"source": "/(.*)", "destination": "/index.html"}],
    })


def publish(staged, output):
    if os.name == "nt":
        # Windows rename fails if the destination exists, including empty directories.
        staged.rename(output)
        return

    # Reserve the name without overwriting an existing path. POSIX rename can
    # then replace our empty reservation atomically on this same filesystem.
    output.mkdir()
    try:
        staged.rename(output)
    except OSError:
        output.rmdir()
        raise


def generate(theme, config_dir, output, assets=None):
    manifest = load_themes(BUILDER).get(theme)
    if manifest is None:
        raise ValueError(f"Unknown theme: {theme}")
    config_dir = within(config_dir, BUILDER, "Configuration directory")
    if assets is not None:
        assets = within(assets, BUILDER, "Public assets directory")
        if not assets.is_dir():
            raise ValueError(f"Public assets directory does not exist: {assets}")
    if output.is_symlink():
        raise ValueError("Output must not be a symbolic link.")
    output = within(output, BUILDER, "Output path")
    if output.exists():
        raise ValueError(f"Output already exists: {output}")

    for name in CONFIG_NAMES:
        source_file(config_dir / f"{name}.json", config_dir)
    config = load_public_config(config_dir, schema_path=BUILDER / "config/publicConfig.schema.json")
    images = local_images(config, assets)

    # Serialize before creating output paths so invalid JSON numbers and paths
    # fail without leaving a generated project behind.
    for document in config.values():
        json.dumps(document, allow_nan=False)

    theme_dir = f"frontend/src/themes/{theme}"
    selected_files = tuple(f"{theme_dir}/{name}" for name in manifest["files"])
    sources = {name: source_file(BUILDER / name, BUILDER) for name in (*SHARED_FILES, *selected_files)}
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".catering-stage-", dir=output.parent) as scratch:
        project = Path(scratch) / "project"
        for name, source in sources.items():
            copy_file(source, project / name)
        for name, document in config.items():
            write_json(project / "config" / f"{name}.json", document)
        for name, source in images.items():
            copy_file(source, project / "frontend/public" / name)
        write_frontend(project, manifest)
        write_text(project / "backend/.python-version", "3.13\n")
        write_text(project / ".gitignore", CUSTOMER_GITIGNORE)
        write_text(project / "README.md", CUSTOMER_README.replace("SELECTED_THEME", manifest["label"]))
        publish(project, output)
    return output


CUSTOMER_GITIGNORE = """node_modules/
dist/
.venv/
__pycache__/
*.py[cod]
.env
.env.*
!.env.example
backend/data/
*.db*
*.sqlite*
*.log
.vercel/
"""

CUSTOMER_README = r"""# Catering website

This project uses the SELECTED_THEME theme. It has its own React frontend, FastAPI backend, and public business configuration.

## Start the backend

From this project's root, run these PowerShell commands. Copy the example once, before you add local settings.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe server.py
```

The API runs at http://127.0.0.1:8000. Check /health to confirm that the API and database are ready. With database URL settings empty, the backend creates this project's own backend/data/quotes.db on first startup. Quote notifications and external chat providers are disabled with the example settings.

## Start the frontend

Open a second PowerShell window in the project root and run:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --strictPort
```

Open http://127.0.0.1:5173. The local Vite proxy forwards API requests to port 8000. Run npm.cmd run lint and npm.cmd run build from frontend to check and compile the site.

## Customize and prepare for deployment

Edit the public JSON in config/. Place approved images in frontend/public/img/. Refresh the frontend and restart FastAPI after configuration changes.

Keep event IDs from the supplied list. You can edit their labels or remove options you do not offer.

### Separate Vercel frontend and backend projects

1. For the backend deployment directory, put server.py, requirements.txt, .python-version, feast_api/, and a copy of this customer's config/ together at the deployment root. The loader finds config/ alongside server.py in that layout. Give this customer a separate PostgreSQL database and credentials scoped to that database, then set DATABASE_URL on the backend. Keep database credentials, SMTP settings and provider keys in backend environment variables. Set FEAST_CORS_ORIGINS to this customer's frontend origin.
2. For the frontend, use frontend/ as the Vercel project root and allow build-time access to the sibling config/ folder. Set the public VITE_API_BASE_URL to this customer's backend URL before building. The generated frontend/vercel.json serves index.html for direct links such as /menus.
3. If you change public configuration, take both the backend copy and frontend build from the same customer files. After an authorized preview deployment, check /health, a direct /menus link, chat, and a test quote using the customer's own database.

See the [Vercel FastAPI guide](https://vercel.com/docs/frameworks/backend/fastapi), [Vite guide](https://vercel.com/docs/frameworks/frontend/vite), and [monorepo build guidance](https://vercel.com/docs/monorepos/monorepo-faq).
"""


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--theme", required=True, choices=load_themes(BUILDER))
    parser.add_argument("--config-dir", required=True, type=Path, help="Folder with the three public configuration files.")
    parser.add_argument("--output", required=True, type=Path, help="A new destination inside CateringWebsiteBuilder.")
    parser.add_argument("--assets", type=Path, help="Optional public asset directory containing img/ for local image URLs.")
    args = parser.parse_args(argv)
    try:
        output = generate(args.theme, args.config_dir, args.output, args.assets)
    except (OSError, RuntimeError, ValueError) as error:
        parser.exit(1, f"Cannot generate project: {error}\n")
    print(f"Generated {args.theme} project at {output}")


if __name__ == "__main__":
    main()
