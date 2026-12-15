import argparse
import socket
import threading
import time
import webbrowser

import uvicorn

from generate_project import BUILDER
from .app import create_dashboard, create_preview
from .store import Store


def main():
    parser = argparse.ArgumentParser(description="Run the local CateringWebsiteBuilder dashboard.")
    parser.add_argument("--port", type=int, default=5176)
    parser.add_argument("--preview-port", type=int, default=5177)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    build = BUILDER / "frontend/dist-dashboard"
    if not all((build / file).is_file() for file in ("index.html", "preview.html")):
        parser.exit(1, "Build the dashboard first or use Start-Builder.cmd.\n")
    origin = f"http://127.0.0.1:{args.port}"
    preview_origin = f"http://127.0.0.1:{args.preview_port}"
    with socket.socket() as main_socket, socket.socket() as preview_socket:
        try:
            main_socket.bind(("127.0.0.1", args.port))
            preview_socket.bind(("127.0.0.1", args.preview_port))
        except OSError as error:
            parser.exit(1, f"Builder ports {args.port} and {args.preview_port} must be available: {error}\n")
        store = Store()
        dashboard = uvicorn.Server(uvicorn.Config(create_dashboard(store, origin, preview_origin), access_log=False))
        preview = uvicorn.Server(uvicorn.Config(create_preview(store, preview_origin), access_log=False))
        worker = threading.Thread(target=preview.run, kwargs={"sockets": [preview_socket]}, daemon=True)
        worker.start()

        def open_browser():
            for _ in range(100):
                if dashboard.started and preview.started:
                    webbrowser.open(origin)
                    return
                time.sleep(0.1)

        if not args.no_browser:
            threading.Thread(target=open_browser, daemon=True).start()
        print(f"Builder dashboard: {origin}", flush=True)
        try:
            dashboard.run(sockets=[main_socket])
        finally:
            preview.should_exit = True
            worker.join(timeout=5)


if __name__ == "__main__":
    main()
