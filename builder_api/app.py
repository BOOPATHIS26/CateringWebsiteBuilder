from io import BytesIO

import secrets
from fastapi import APIRouter, Depends, FastAPI, File, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, Field

from generate_project import BUILDER
from theme_registry import load_themes
from .store import Conflict

MAX_IMAGE = 10 * 1024 * 1024
MAX_JSON = 1024 * 1024


class ProjectInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    theme: str


class PreviewInput(BaseModel):
    theme: str
    config: dict


class SaveInput(PreviewInput):
    revision: int
    archived: bool | None = None


class ExportInput(BaseModel):
    revision: int


def compressed_image(raw):
    try:
        with Image.open(BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as image:
            if image.width * image.height > 24_000_000 or getattr(image, "is_animated", False):
                raise ValueError("Choose a still image under 24 megapixels.")
            image = ImageOps.exif_transpose(image)
            image.thumbnail((2000, 2000), Image.Resampling.LANCZOS)
            mode = "RGBA" if "A" in image.getbands() or "transparency" in image.info else "RGB"
            result = BytesIO()
            image.convert(mode).save(result, format="WEBP", quality=83, method=4)
            return result.getvalue()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
        raise ValueError("Upload a valid JPEG, PNG, or WebP image.") from error


def local_app(origin, build):
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    authority = origin.split("://", 1)[1]
    if (build / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=build / "assets"), name="bundles")

    @app.middleware("http")
    async def local_only(request: Request, next_call):
        if request.headers.get("host") != authority:
            return JSONResponse({"detail": "Use the local launcher URL."}, status_code=403)
        if request.method in {"POST", "PUT", "PATCH"}:
            size = request.headers.get("content-length", "")
            cap = MAX_IMAGE + 65536 if request.url.path.endswith("/assets") else MAX_JSON
            if not size.isdecimal() or len(size) > 10 or int(size) > cap or "transfer-encoding" in request.headers:
                return JSONResponse({"detail": "The image or form is too large."}, status_code=413)
        response = await next_call(request)
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
        response.headers["X-Content-Type-Options"] = "nosniff"
        if request.url.path.startswith(("/api/", "/preview-assets/")):
            response.headers["Cache-Control"] = "no-store"
        return response

    for error_type, status in [(Conflict, 409), (FileNotFoundError, 404), (ValueError, 422), (RuntimeError, 422)]:
        async def report(_request, error, code=status):
            return JSONResponse({"detail": str(error)}, status_code=code)
        app.add_exception_handler(error_type, report)
    return app


def create_dashboard(store, origin, preview_origin, build=BUILDER / "frontend/dist-dashboard"):
    app = local_app(origin, build)
    token = secrets.token_urlsafe(32)

    def authorize(request: Request):
        if not secrets.compare_digest(request.headers.get("x-builder-token", ""), token):
            raise HTTPException(403, "Open the dashboard from the Windows launcher.")
        if request.method != "GET" and request.headers.get("origin") != origin:
            raise HTTPException(403, "Only the local dashboard can make changes.")

    @app.get("/api/builder/session")
    def session(request: Request):
        if request.headers.get("sec-fetch-site") not in {None, "same-origin", "none"} or request.headers.get("origin") not in {None, origin}:
            raise HTTPException(403, "Use the local dashboard.")
        return {"token": token}

    router = APIRouter(prefix="/api/builder", dependencies=[Depends(authorize)])

    @router.get("/themes")
    def themes():
        return [{"id": x["id"], "label": x["label"], "appearance": x.get("appearance", [])} for x in load_themes(BUILDER).values()]

    @router.get("/projects")
    def projects():
        return store.list_projects()

    @router.post("/projects", status_code=201)
    def create(data: ProjectInput):
        if not data.name.strip():
            raise ValueError("Enter a business name.")
        return store.create(data.name.strip(), data.theme)

    @router.get("/projects/{project}")
    def get(project: str):
        return store.get(project)

    @router.put("/projects/{project}/config")
    @router.patch("/projects/{project}")
    def save(project: str, data: SaveInput):
        return store.update(project, data.revision, data.theme, data.config, data.archived)

    @router.post("/projects/{project}/assets", status_code=201)
    def upload(project: str, image: UploadFile = File(...)):
        data = image.file.read(MAX_IMAGE + 1)
        if len(data) > MAX_IMAGE:
            raise HTTPException(413, "Choose an image under 10 MB.")
        return store.add_asset(project, compressed_image(data))

    @router.get("/projects/{project}/assets/{asset}")
    def asset(project: str, asset: str):
        return FileResponse(store.asset(project, asset), media_type="image/webp")

    @router.post("/projects/{project}/preview")
    def preview(project: str, data: PreviewInput):
        key = store.preview(project, data.theme, data.config)
        return {"url": f"{preview_origin}/?snapshot={key}"}

    @router.get("/projects/{project}/generations")
    def generations(project: str):
        return store.state(store.path(project))["generations"]

    @router.post("/projects/{project}/generations", status_code=201)
    def generate(project: str, data: ExportInput):
        return store.export(project, data.revision)

    app.include_router(router)

    @app.get("/")
    def index():
        return FileResponse(build / "index.html", headers={"Cache-Control": "no-store"})

    return app


def create_preview(store, origin, build=BUILDER / "frontend/dist-dashboard"):
    app = local_app(origin, build)

    @app.get("/api/preview/{key}")
    def snapshot(key: str):
        return store.preview_config(key)

    @app.get("/preview-assets/{key}/{asset}")
    def asset(key: str, asset: str):
        project, _, _ = store.preview_record(key)
        return FileResponse(store.asset(project, asset), media_type="image/webp")

    @app.get("/img/placeholder.png")
    def placeholder():
        return FileResponse(BUILDER / "frontend/public/img/placeholder.png")

    @app.get("/{path:path}")
    def page(path: str):
        if path.startswith(("api/", "assets/", "img/")) or "." in path.rsplit("/", 1)[-1]:
            raise HTTPException(404)
        return FileResponse(build / "preview.html", headers={"Cache-Control": "no-store"})

    return app
