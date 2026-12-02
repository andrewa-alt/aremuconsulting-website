#!/usr/bin/env python3
"""Assemble the Aremu Consulting static site.

Reads parts/ (tokens.json, styles.css, partials, pages) plus generated
build/assets/*.svg and self-hosted woff2 in build/assets/fonts/, and writes
fully self-contained pages to the project root with zero external requests:
every page inlines the full shared CSS (including @font-face) in a <style>
tag and generated SVGs as inline markup.

Usage: python3 build.py
"""

import json
import os

from gen.seo import SITE_META, head_substitutions

ROOT = os.path.dirname(os.path.abspath(__file__))
PARTS = os.path.join(ROOT, "parts")
PAGE_DIR = os.path.join(PARTS, "pages")
PARTIAL_DIR = os.path.join(PARTS, "partials")
ASSETS = os.path.join(ROOT, "build", "assets")
FONTS = os.path.join(ASSETS, "fonts")

PAGES = [
    "index",
    "how-it-works",
    "niches",
    "bespoke",
    "niche-meal-prep",
    "niche-cafe-food",
    "niche-salon-beauty",
    "niche-trades-services",
    "niche-tutors-coaches",
    "niche-small-retailers",
    "approach",
    "contact",
    "privacy",
    "terms",
    "cookies",
    "refund",
]

# Service schema nodes for niche pages
NICHE_SERVICE_LD = {
    "niche-meal-prep": {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Website and app for meal-prep businesses",
        "description": "Online ordering, recipe management, batch counts, shopping lists, and delivery labels for meal-prep businesses. Subscription, Manchester UK.",
        "provider": {"@id": "https://www.aremuconsulting.com/#business"},
        "areaServed": "United Kingdom",
        "serviceType": "Website subscription",
    },
    "niche-cafe-food": {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Website for cafés and food businesses",
        "description": "Pre-orders, table booking, daily specials, and local SEO for cafés and food businesses. Subscription, Manchester UK.",
        "provider": {"@id": "https://www.aremuconsulting.com/#business"},
        "areaServed": "United Kingdom",
        "serviceType": "Website subscription",
    },
    "niche-salon-beauty": {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Website and booking system for salons and beauty businesses",
        "description": "Online appointment booking, automated reminders, service menu, and local SEO for salons and beauty businesses. Subscription, Manchester UK.",
        "provider": {"@id": "https://www.aremuconsulting.com/#business"},
        "areaServed": "United Kingdom",
        "serviceType": "Website subscription",
    },
    "niche-trades-services": {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Website for trades and services businesses",
        "description": "Local SEO, online quote requests, job booking, and testimonials for trades businesses. Subscription, Manchester UK.",
        "provider": {"@id": "https://www.aremuconsulting.com/#business"},
        "areaServed": "United Kingdom",
        "serviceType": "Website subscription",
    },
    "niche-tutors-coaches": {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Website and booking for tutors and coaches",
        "description": "Session and class booking, course pages, credentials, and local SEO for tutors and coaches. Subscription, Manchester UK.",
        "provider": {"@id": "https://www.aremuconsulting.com/#business"},
        "areaServed": "United Kingdom",
        "serviceType": "Website subscription",
    },
    "niche-small-retailers": {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Online shop for small retailers",
        "description": "Product listings, Stripe checkout, order management, and stock management for small retailers. Subscription, Manchester UK.",
        "provider": {"@id": "https://www.aremuconsulting.com/#business"},
        "areaServed": "United Kingdom",
        "serviceType": "Website subscription",
    },
}


def read(path):
    with open(path, "r", encoding="utf-8") as fh:
        return fh.read()


def load_tokens():
    """Render tokens.json into a :root CSS block (single source of truth)."""
    with open(os.path.join(PARTS, "tokens.json"), "r", encoding="utf-8") as fh:
        data = json.load(fh)
    lines = [":root {"]
    for key, value in data["colors"].items():
        lines.append(f"  --{key}: {value};")
    lines.append("  --measure: " + data.get("measure", "68ch") + ";")
    lines.append("  --radius: " + data.get("radius", "0") + ";")
    lines.append("  --radius-control: " + data.get("radius-control", "2px") + ";")
    lines.append("  --font-display: " + data["fonts"]["display"] + ";")
    lines.append("  --font-body: " + data["fonts"]["body"] + ";")
    lines.append("  --font-mono: " + data["fonts"]["mono"] + ";")
    lines.append("}")
    return "\n".join(lines)


def font_faces():
    """Generate @font-face for the self-hosted woff2 (zero external requests)."""
    families = {
        "Atkinson Hyperlegible": ["Atkinson_Hyperlegible-400.woff2", "Atkinson_Hyperlegible-700.woff2"],
        "Martian Mono": ["Martian_Mono-400.woff2", "Martian_Mono-500.woff2", "Martian_Mono-700.woff2"],
    }
    out = []
    if not os.path.isdir(FONTS):
        return ""
    for family, files in families.items():
        for fname in files:
            weight = fname.split("-")[-1][:-6]
            out.append(
                f"@font-face {{ font-family: '{family}'; font-style: normal; "
                f"font-weight: {weight}; font-display: swap; "
                f"src: url('build/assets/fonts/{fname}') format('woff2'); }}"
            )
    return "\n".join(out)


def svg_assets():
    """Map placeholder name -> inline SVG markup. Read from files, never pasted."""
    found = {}
    if os.path.isdir(ASSETS):
        for fname in sorted(os.listdir(ASSETS)):
            if fname.endswith(".svg"):
                stem = fname[:-4].upper().replace("-", "_")
                found["{{" + stem + "}}"] = read(os.path.join(ASSETS, fname)).strip()
    return found


def assemble(page_name):
    tokens_root = load_tokens()
    full_css = tokens_root + "\n" + font_faces() + "\n" + read(os.path.join(PARTS, "styles.css"))

    head = read(os.path.join(PARTIAL_DIR, "head.html"))
    header = read(os.path.join(PARTIAL_DIR, "header.html"))
    footer = read(os.path.join(PARTIAL_DIR, "footer.html"))
    page = read(os.path.join(PAGE_DIR, page_name + ".html"))

    is_niche = page_name.startswith("niche-")
    ld = [NICHE_SERVICE_LD[page_name]] if page_name in NICHE_SERVICE_LD else None

    substitutions = {
        "{{CSS}}": full_css,
        "{{BASE}}": "",
        "{{ACTIVE_INDEX}}": ' class="active"' if page_name == "index" else "",
        "{{ACTIVE_OFFER}}": ' class="active"' if page_name == "how-it-works" else "",
        "{{ACTIVE_NICHES}}": ' class="active"' if (page_name == "niches" or is_niche) else "",
        "{{ACTIVE_PROJECTS}}": "",
        "{{ACTIVE_BLOG}}": "",
        "{{ACTIVE_BESPOKE}}": ' class="active"' if page_name == "bespoke" else "",
        "{{ACTIVE_CONTACT}}": ' class="active"' if page_name == "contact" else "",
        "{{ACTIVE_SERVICES}}": "",
        "{{ACTIVE_APPROACH}}": ' class="active"' if page_name == "approach" else "",
        "{{YEAR}}": "2026",
    }
    substitutions.update(head_substitutions(SITE_META[page_name], page_name + ".html", ld=ld))
    # Inject generated SVGs (inline by file read).
    for key, value in svg_assets().items():
        substitutions.setdefault(key, value)

    def fill(template):
        out = template
        for key, value in substitutions.items():
            out = out.replace(key, value)
        return out

    html = fill(head) + fill(header) + fill(page) + fill(footer)
    return html


def main():
    os.makedirs(ROOT, exist_ok=True)
    # Emit the shared stylesheet too (identical to what's inlined in each page)
    tokens_root = load_tokens()
    full_css = tokens_root + "\n" + font_faces() + "\n" + read(os.path.join(PARTS, "styles.css"))
    with open(os.path.join(ROOT, "styles.css"), "w", encoding="utf-8") as fh:
        fh.write(full_css)
    print("built", os.path.join(ROOT, "styles.css"))
    for page in PAGES:
        html = assemble(page)
        out = os.path.join(ROOT, page + ".html")
        with open(out, "w", encoding="utf-8") as fh:
            fh.write(html)
        print("built", out, f"({len(html)} bytes)")
    print("done")


if __name__ == "__main__":
    main()
