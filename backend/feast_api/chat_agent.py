import asyncio
import json
import re
from urllib.error import HTTPError, URLError
from urllib.parse import quote as url_quote
from urllib.request import Request, urlopen

from . import config
from .business_config import BUSINESS, CONTENT, MENU, format_price

CONTACT = BUSINESS["contact"]
DISHES = {dish["id"]: dish for dish in MENU["dishes"]}
DAILY_DISHES = [DISHES[dish_id] for dish_id in MENU["dailyMenu"]]
MEAL_OPTIONS = ", ".join(MENU["mealOptions"])
EVENT_OPTIONS = ", ".join(event["label"] for event in MENU["eventTypes"])
DIETARY_OPTIONS = "\n".join(f"- {title}: {text}" for title, text in CONTENT["dietary"]["items"])
TASTING = f"Confirmed bookings over {CONTENT['booking']['complimentaryTastingOverGuests']} guests include a private menu tasting."
DAILY_MENU_SUMMARY = "\n".join([
    f"Daily Menu at {BUSINESS['name']}:",
    *(f"• {dish['name']} — {format_price(dish['dailyPrice'])}" for dish in DAILY_DISHES),
    *(f"• {package['name']} — {format_price(package['price'])}" for package in MENU["packages"]),
    "",
    f"Meal options: {MEAL_OPTIONS}.",
])
SYSTEM_PROMPT = f"""You are the friendly catering assistant for {BUSINESS['name']}.
Business information:
- About: {CONTENT['about']}
- Address: {CONTACT['address']}
- Contact: {CONTACT['name']}, {CONTACT['phone']}
- Public email: {CONTACT['email'] or 'not listed'}
- WhatsApp: {CONTACT['whatsapp'] or 'not listed'}
- Events: {EVENT_OPTIONS}
- Services: {', '.join(service['title'] for service in CONTENT['services']['items'])}
- Featured dishes: {', '.join(DISHES[dish_id]['name'] for dish_id in MENU['featuredDishes'])}
- Dietary options:
{DIETARY_OPTIONS}
- Booking: {CONTENT['booking']['reply']} {CONTENT['booking']['pricing']} {TASTING}

{DAILY_MENU_SUMMARY}

Use these details for questions about the business. Keep replies brief and accurate.
For custom prices or bookings, direct visitors to the quote form (/quote).
Request the event type, date, guest count, name, email and optional notes through that form.
"""


def _matching_dish(message):
    normalized = message.replace("briyani", "biryani")
    for dish in sorted(DAILY_DISHES, key=lambda item: len(item["name"]), reverse=True):
        if re.search(r"\b" + re.escape(dish["name"].lower()) + r"\b", normalized):
            return dish
    if "biryani" in normalized or "egg" in normalized.split():
        return next(
            (dish for dish in DAILY_DISHES if any(
                word in dish["name"].lower() and word in normalized for word in ("biryani", "egg")
            )),
            None,
        )
    return None


def _suggest_actions(message: str) -> list[dict[str, str]]:
    text = message.lower()
    actions = []
    if _matching_dish(text) or any(word in text for word in ("menu", "price", "rate", "cost", "meal", "food", "dish", "package")):
        actions.append({"label": "View full menu", "href": "/menus"})
    if any(word in text for word in ("quote", "book", "order", "event", "wedding", "corporate", "party", "bulk", "tasting", "price", "cost", "rate")):
        actions.append({"label": "Request a quote", "href": "/quote"})
    if any(word in text for word in ("owner", "contact", "phone", "call", "number", "address", "location", "where", "email", "whatsapp")):
        actions.append({"label": f"Call {CONTACT['phone']}", "href": f"tel:{CONTACT['phone']}"})
    if not actions:
        actions.append({"label": "Request a quote", "href": "/quote"})
    return actions[:2]


def _local_catering_reply(message: str) -> str:
    text = message.lower()
    contact_line = f"Contact {CONTACT['name']} at {CONTACT['phone']} or use the quote form."
    if any(word in text for word in ("owner", "phone", "call", "contact", "number", "reach", "mobile", "email", "whatsapp")):
        extra = " ".join(
            f"{label}: {CONTACT[key]}." for key, label in (("email", "Email"), ("whatsapp", "WhatsApp")) if CONTACT[key]
        )
        return f"{BUSINESS['name']}. {contact_line} {extra}".strip()
    if any(word in text for word in ("location", "where", "address", "area")):
        return f"{BUSINESS['name']} is located in {CONTACT['address']}. {contact_line}"

    dish = _matching_dish(text)
    if dish:
        description = f" {dish['description']}" if dish["description"] else ""
        return f"{dish['name']} is {format_price(dish['dailyPrice'])} on our daily menu.{description} {contact_line}"
    if any(word in text for word in ("menu", "price", "rate", "cost", "rice", "package")):
        return DAILY_MENU_SUMMARY
    if any(word in text for word in ("veg", "allergen", "gluten", "nut", "dairy", "diet", "banana leaf", "full meal")):
        return f"Meal options: {MEAL_OPTIONS}.\n{DIETARY_OPTIONS}\n{contact_line}"
    if any(word in text for word in ("wedding", "corporate", "party", "cocktail", "buffet", "plated", "event", "guest", "tasting")):
        return f"We cater these events: {EVENT_OPTIONS}. {TASTING} {contact_line}"
    if any(word in text for word in ("quote", "book", "order", "enquir", "bulk")):
        return f"Use the quote form to share your event type, date, guest count, name and email. {contact_line}"
    return f"Welcome to {BUSINESS['name']}. I can help with menus, meal orders and event catering. {contact_line}"


def _post_json(url: str, payload: dict, headers: dict[str, str]) -> dict:
    body = json.dumps(payload).encode("utf-8")
    request = Request(url, data=body, headers={"Content-Type": "application/json", **headers}, method="POST")
    with urlopen(request, timeout=15) as response:
        return json.loads(response.read().decode("utf-8"))


def _call_gemini(message: str, history: list[dict[str, str]]) -> str | None:
    contents = [
        {
            "role": "model" if item["role"] == "assistant" else "user",
            "parts": [{"text": item["content"]}],
        }
        for item in history[-10:]
    ]
    contents.append({"role": "user", "parts": [{"text": message}]})

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{url_quote(config.GEMINI_MODEL, safe='')}:generateContent"
    )
    data = _post_json(
        url,
        {
            "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.4, "maxOutputTokens": 350},
        },
        headers={"x-goog-api-key": config.GEMINI_API_KEY},
    )
    candidates = data.get("candidates") or []
    if not candidates:
        return None
    parts = (candidates[0].get("content") or {}).get("parts") or []
    reply = "".join(part.get("text", "") for part in parts).strip()
    return reply or None


def _call_openai(message: str, history: list[dict[str, str]]) -> str | None:
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend({"role": item["role"], "content": item["content"]} for item in history[-10:])
    messages.append({"role": "user", "content": message})

    data = _post_json(
        "https://api.openai.com/v1/chat/completions",
        {
            "model": config.OPENAI_MODEL,
            "messages": messages,
            "temperature": 0.4,
            "max_tokens": 350,
        },
        headers={"Authorization": f"Bearer {config.OPENAI_API_KEY}"},
    )
    choices = data.get("choices") or []
    if not choices:
        return None
    reply = ((choices[0].get("message") or {}).get("content") or "").strip()
    return reply or None


class ChatAgent:
    """Customer support AI agent with optional LLM backing and grounded fallback."""

    async def reply(self, message: str, history: list[dict[str, str]]) -> dict:
        actions = _suggest_actions(message)

        if config.GEMINI_API_KEY:
            try:
                text = await asyncio.to_thread(_call_gemini, message, history)
                if text:
                    return {"reply": text, "source": "gemini", "actions": actions}
            except (HTTPError, URLError, TimeoutError, ValueError, KeyError):
                config.logger.exception("Gemini chat request failed; falling back to local assistant")

        if config.OPENAI_API_KEY:
            try:
                text = await asyncio.to_thread(_call_openai, message, history)
                if text:
                    return {"reply": text, "source": "openai", "actions": actions}
            except (HTTPError, URLError, TimeoutError, ValueError, KeyError):
                config.logger.exception("OpenAI chat request failed; falling back to local assistant")

        return {"reply": _local_catering_reply(message), "source": "assistant", "actions": actions}
