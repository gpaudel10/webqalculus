"""Run focused security checks for the static Qalculus Labs website."""

from __future__ import annotations

from html.parser import HTMLParser
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
HTML_FILES = (ROOT / "index.html", ROOT / "404.html", *(ROOT / "documents").glob("*.html"))
JS_FILES = tuple((ROOT / "assets" / "js").glob("*.js"))

REQUIRED_HEADER_MARKERS = (
    "Content-Security-Policy",
    "Strict-Transport-Security",
    "Referrer-Policy",
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Permissions-Policy",
    "Cross-Origin-Opener-Policy",
    "Cross-Origin-Embedder-Policy",
    "Cross-Origin-Resource-Policy",
)

REQUIRED_CSP_MARKERS = (
    "default-src 'self'",
    "base-uri 'none'",
    "script-src 'self'",
    "script-src-attr 'none'",
    "style-src 'self'",
    "style-src-attr 'none'",
    "font-src 'self'",
    "connect-src 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "trusted-types 'none'",
    "require-trusted-types-for 'script'",
)

FORBIDDEN_JS_PATTERNS = (
    r"\.innerHTML\b",
    r"\.outerHTML\b",
    r"insertAdjacentHTML\s*\(",
    r"\beval\s*\(",
    r"\bnew\s+Function\b",
    r"document\.write\s*\(",
)


class SecurityHTMLParser(HTMLParser):
    def __init__(self, path: Path) -> None:
        super().__init__()
        self.path = path
        self.errors: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {name.lower(): value or "" for name, value in attrs}

        if any(name.startswith("on") for name in values):
            self.errors.append(f"{self.path}: inline event handler on <{tag}>")
        if "style" in values:
            self.errors.append(f"{self.path}: inline style on <{tag}>")
        if tag == "script" and not values.get("src"):
            self.errors.append(f"{self.path}: inline script")
        if tag == "script" and values.get("src", "").startswith(("http://", "https://")):
            self.errors.append(f"{self.path}: remote script {values['src']}")
        if tag == "link" and "stylesheet" in values.get("rel", "").split() and values.get("href", "").startswith(("http://", "https://")):
            self.errors.append(f"{self.path}: remote stylesheet {values['href']}")
        if tag in {"img", "audio", "video", "source", "iframe"} and values.get("src", "").startswith(("http://", "https://")):
            self.errors.append(f"{self.path}: remote embedded resource {values['src']}")
        if tag == "a" and values.get("target") == "_blank":
            rel = set(values.get("rel", "").split())
            if not ({"noreferrer", "noopener"} & rel):
                self.errors.append(f"{self.path}: target=_blank link without noreferrer or noopener")


def check_html() -> list[str]:
    errors: list[str] = []
    for path in HTML_FILES:
        parser = SecurityHTMLParser(path)
        parser.feed(path.read_text(encoding="utf-8"))
        errors.extend(parser.errors)
    return errors


def check_javascript() -> list[str]:
    errors: list[str] = []
    for path in JS_FILES:
        source = path.read_text(encoding="utf-8")
        for pattern in FORBIDDEN_JS_PATTERNS:
            if re.search(pattern, source):
                errors.append(f"{path}: forbidden JavaScript pattern {pattern}")
    return errors


def check_headers() -> list[str]:
    errors: list[str] = []
    sources = {
        "_headers": (ROOT / "_headers").read_text(encoding="utf-8"),
        "nginx.conf": (ROOT / "nginx.conf").read_text(encoding="utf-8"),
    }
    for name, source in sources.items():
        for marker in (*REQUIRED_HEADER_MARKERS, *REQUIRED_CSP_MARKERS):
            if marker not in source:
                errors.append(f"{name}: missing {marker}")
        if "fonts.googleapis.com" in source or "fonts.gstatic.com" in source:
            errors.append(f"{name}: remote Google Fonts source remains")
    if "add_header_inherit merge;" not in sources["nginx.conf"]:
        errors.append("nginx.conf: asset locations would drop the security headers")
    return errors


def read_headers_file() -> dict[str, dict[str, str]]:
    rules: dict[str, dict[str, str]] = {}
    current: dict[str, str] = {}
    for line in (ROOT / "_headers").read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        if line.startswith(" "):
            key, value = line.strip().split(": ", 1)
            current[key] = value
        else:
            current = rules.setdefault(line.strip().replace("/*", "/(.*)"), {})
    return rules


def check_vercel() -> list[str]:
    config = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    rules = {
        rule["source"]: {item["key"]: item["value"] for item in rule["headers"]}
        for rule in config["headers"]
    }
    if rules != read_headers_file():
        return ["vercel.json: headers differ from _headers"]
    return []


def check_security_metadata() -> list[str]:
    errors: list[str] = []
    security_txt = (ROOT / ".well-known" / "security.txt").read_text(encoding="utf-8")
    for field in ("Contact:", "Canonical:", "Policy:", "Expires:"):
        if field not in security_txt:
            errors.append(f"security.txt: missing {field}")

    font = ROOT / "assets" / "fonts" / "inter-latin-variable.woff2"
    if not font.exists() or font.stat().st_size < 10_000:
        errors.append("self-hosted Inter font is missing or unexpectedly small")

    dockerfile = (ROOT / "Dockerfile").read_text(encoding="utf-8")
    if "FROM nginx:1.30.9-alpine" not in dockerfile:
        errors.append("Dockerfile must use the reviewed Nginx 1.30.9 Alpine tag")
    return errors


def main() -> None:
    errors = [
        *check_html(),
        *check_javascript(),
        *check_headers(),
        *check_vercel(),
        *check_security_metadata(),
    ]
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"security-check-ok html={len(HTML_FILES)} js={len(JS_FILES)}")


if __name__ == "__main__":
    main()
