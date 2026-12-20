from html.parser import HTMLParser
from pathlib import Path
import json
import re

ROOT = Path(__file__).parent
OUT = ROOT / "content" / "topics"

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
    "lwc-web-fundamentals": "lwc-web-fundamentals.html",
}

BLOCK_TAGS = {"h1", "h2", "h3", "p", "ul", "ol", "pre", "table", "blockquote"}
SKIP_TAGS = {"script", "style", "nav", "button", "input", "form"}


class Node:
    def __init__(self, tag=None, attrs=None, text=None):
        self.tag = tag
        self.attrs = attrs or []
        self.children = []
        self.text = text


class DOMParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("document")
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs)
        self.stack[-1].children.append(node)
        if tag not in {"br", "hr", "img", "meta", "link", "input"}:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, attrs))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(Node(text=data))


def attrs(node):
    return dict(node.attrs)


def classes(node):
    return set(attrs(node).get("class", "").split())


def clean(text):
    text = re.sub(r"\s+", " ", text or "")
    return text.strip()


def text_content(node):
    if node.text is not None:
        return node.text
    return "".join(text_content(child) for child in node.children)


def find_all(node, predicate):
    if predicate(node):
        yield node
    for child in node.children:
        if child.tag:
            yield from find_all(child, predicate)


def body_node(root):
    bodies = list(find_all(root, lambda n: n.tag == "body"))
    return bodies[0] if bodies else root


def node_title(html, fallback):
    match = re.search(r"<title[^>]*>(.*?)</title>", html, re.I | re.S)
    if match:
        title = re.sub(r"<[^>]+>", "", match.group(1))
        title = clean(title)
        if title:
            title = re.sub(r"\s*[—\-].*$", "", title).strip()
            if title:
                return title
    return fallback.replace("-", " ").title()


def descendants(node):
    for child in node.children:
        if child.tag:
            yield child
            yield from descendants(child)


def nearest_section_roots(body):
    slides = [n for n in find_all(body, lambda n: n.tag == "div" and "slide" in classes(n))]
    if slides:
        return slides
    containers = [n for n in find_all(body, lambda n: n.tag == "div" and (
        "container" in classes(n) or "page" in classes(n)
    ))]
    if containers:
        return containers
    mains = [n for n in find_all(body, lambda n: n.tag == "main")]
    return mains or [body]


def direct_text(node):
    return clean(text_content(node))


def table_block(table):
    rows = []
    for tr in find_all(table, lambda n: n.tag == "tr"):
        if any(tr is ancestor for ancestor in []):
            continue
        cells = [n for n in tr.children if n.tag in {"th", "td"}]
        if cells:
            rows.append([clean(text_content(cell)) for cell in cells])
    if not rows:
        return None
    return {"kind": "table", "headers": rows[0], "rows": rows[1:]}


def extract_blocks(root):
    blocks = []
    skip_depth = set()

    def walk(node):
        if node.tag in SKIP_TAGS:
            return
        if node.tag in {"h1", "h2", "h3"}:
            value = direct_text(node)
            if value:
                blocks.append({"kind": "heading", "level": int(node.tag[1]), "text": value})
            return
        if node.tag == "p":
            value = direct_text(node)
            if value:
                blocks.append({"kind": "paragraph", "text": value})
            return
        if node.tag in {"ul", "ol"}:
            items = []
            for li in [child for child in node.children if child.tag == "li"]:
                value = direct_text(li)
                if value:
                    items.append(value)
            if items:
                blocks.append({"kind": "orderedList" if node.tag == "ol" else "list", "items": items})
            return
        if node.tag == "pre":
            code = clean(text_content(node))
            if code:
                blocks.append({"kind": "code", "code": code})
            return
        if node.tag == "table":
            block = table_block(node)
            if block:
                blocks.append(block)
            return
        if node.tag == "blockquote":
            value = direct_text(node)
            if value:
                blocks.append({"kind": "callout", "text": value})
            return
        for child in node.children:
            if child.tag:
                walk(child)

    walk(root)
    deduped = []
    seen = set()
    for block in blocks:
        marker = json.dumps(block, sort_keys=True)
        if marker not in seen:
            seen.add(marker)
            deduped.append(block)
    return deduped


def parse_blocks_from_section(section):
    blocks = extract_blocks(section)
    if blocks:
        return blocks
    value = clean(text_content(section))
    return [{"kind": "paragraph", "text": value}] if value else []


for topic, filename in GUIDES.items():
    source = ROOT / filename
    html = source.read_text(encoding="utf-8-sig")
    parser = DOMParser()
    parser.feed(html)
    body = body_node(parser.root)
    sections = nearest_section_roots(body)
    topic_sections = []
    for index, section in enumerate(sections):
        blocks = parse_blocks_from_section(section)
        if blocks:
            topic_sections.append({"title": "Section " + str(index + 1), "blocks": blocks})

    if not topic_sections:
        fallback_title = node_title(html, topic)
        if topic == "senior-interview":
            round_names = re.findall(r"name:\s*['\"]([^'\"]+)['\"]", html)
            questions = re.findall(r"q:\s*`(.*?)`", html, re.S)
            blocks = [{"kind": "heading", "level": 1, "text": fallback_title}]
            for name in dict.fromkeys(round_names[:4]):
                blocks.append({"kind": "heading", "level": 2, "text": name})
            if questions:
                blocks.append({"kind": "heading", "level": 2, "text": "Questions"})
                blocks.append({"kind": "list", "items": [clean(re.sub(r"\s+", " ", q)) for q in questions if clean(q)]})
            topic_sections = [{"title": "Overview", "blocks": blocks}]
        else:
            topic_sections = [{
                "title": "Overview",
                "blocks": [
                    {"kind": "heading", "level": 1, "text": fallback_title},
                    {"kind": "paragraph", "text": "This guide content is interactive in the legacy page and is being converted to editable topic JSON."},
                ],
            }]

    config = {
        "title": node_title(html, topic),
        "sourcePage": filename,
        "sections": topic_sections,
    }
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / (topic + ".json")).write_text(
        json.dumps(config, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(topic, len(topic_sections))
