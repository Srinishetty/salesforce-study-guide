import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / "content" / "topics"
OUT.mkdir(parents=True, exist_ok=True)

GUIDES = {
    "agentforce": "agentforce.html",
    "apex": "apex.html",
    "flow": "flow.html",
    "integration": "integration.html",
    "lwc": "lwc.html",
    "platform-security": "platform-security.html",
    "sales-cloud": "sales-cloud.html",
    "service-cloud": "service-cloud.html",
    "visualforce": "visualforce.html",
    "interview-prep": "interview-prep.html",
    "mock-interview": "mock-interview.html",
    "senior-interview": "senior-interview.html",
    "interview-experience": "interview-experience.html",
}


def matching_outer(html, start):
    depth = 0
    pos = start
    while pos < len(html):
        tag = re.search(r"<(/?)(div)\b[^>]*>", html[pos:], re.I)
        if not tag:
            return None
        absolute = pos + tag.start()
        if tag.group(1):
            depth -= 1
        else:
            depth += 1
        pos = absolute + tag.end() - tag.start()
        if depth == 0:
            return absolute + tag.end() - tag.start()


def find_matching_close(html, start_tag_match):
    depth = 1
    pos = start_tag_match.end()
    for tag in re.finditer(r"<(/?)div\b[^>]*>", html[pos:], re.I):
        absolute = pos + tag.start()
        if tag.group(1):
            depth -= 1
            if depth == 0:
                return absolute, absolute + tag.end() - tag.start()
        else:
            depth += 1


def extract_slides(html):
    slides = []
    pattern = re.compile(r'<div\b[^>]*\bclass=["\'][^"\']*\bslide\b[^"\']*["\'][^>]*>', re.I)
    for match in pattern.finditer(html):
        bounds = find_matching_close(html, match)
        if not bounds:
            continue
        inner_start = match.end()
        close_start, close_end = bounds
        inner = html[inner_start:close_start].strip()
        inner = re.sub(r'<script\b.*?</script>', '', inner, flags=re.I | re.S)
        slides.append(inner)
    return slides


def extract_container(html):
    patterns = [
        r'<div\b[^>]*\bclass=["\'][^"\']*\bcontainer\b[^"\']*["\'][^>]*>',
        r'<div\b[^>]*\bclass=["\'][^"\']*\bpage\b[^"\']*["\'][^>]*>',
    ]
    for pattern in patterns:
        match = re.search(pattern, html, re.I)
        if match:
            bounds = find_matching_close(html, match)
            if bounds:
                inner = html[match.end():bounds[0]].strip()
                inner = re.sub(r'<script\b.*?</script>', '', inner, flags=re.I | re.S)
                inner = re.sub(r'<style\b.*?</style>', '', inner, flags=re.I | re.S)
                if inner:
                    return [inner]
    return []


def title_from(html, fallback):
    match = re.search(r'<title[^>]*>(.*?)</title>', html, re.I | re.S)
    if match:
        title = re.sub(r'<[^>]+>', '', match.group(1)).strip()
        title = re.sub(r'\s*[—\-].*$', '', title).strip()
        if title:
            return title
    return fallback.replace('-', ' ').title()


for topic, filename in GUIDES.items():
    html = (ROOT / filename).read_text(encoding='utf-8-sig')
    sections = extract_slides(html)
    if not sections:
        sections = extract_container(html)
    if not sections:
        sections = [re.sub(r'<script\b.*?</script>|<style\b.*?</style>', '', html, flags=re.I | re.S)]
    config = {
        "title": title_from(html, topic),
        "sourcePage": filename,
        "sections": [{"kind": "html", "html": section} for section in sections],
    }
    (OUT / (topic + ".json")).write_text(json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(topic, len(sections))
