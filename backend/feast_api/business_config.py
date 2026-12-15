import os
from pathlib import Path

from .public_config import load_public_config


def format_price(price):
    amount = f"{price:,.2f}".rstrip("0").rstrip(".")
    return f"{MENU['currencyPrefix']}{amount}"


backend_dir = Path(__file__).resolve().parents[1]
packaged_config = backend_dir / "config"
default_config = packaged_config if packaged_config.is_dir() else backend_dir.parent / "config"
directory = Path(os.environ.get("CATERING_CONFIG_DIR") or default_config)
PUBLIC_CONFIG = load_public_config(directory)
BUSINESS = PUBLIC_CONFIG["businessConfig"]
MENU = PUBLIC_CONFIG["menuConfig"]
CONTENT = PUBLIC_CONFIG["contentConfig"]
