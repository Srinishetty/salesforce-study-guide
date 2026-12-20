"""Re-import legacy guide HTML into content/topics/*.json.

This is a deliberate, one-off re-import. Normal edits belong in the JSON files.

Usage:
    python build_structured_topics.py [--source-dir DIR] [--out-dir DIR]

The legacy ``*.html`` pages in the repo root are now redirect stubs, so running this
script with the defaults would overwrite good content with placeholders. The script
detects stubs and refuses to write them. To re-import from the original pages, extract
them somewhere else (for example ``git archive 325b0ff | tar -x -C /tmp/old``) and pass
that folder as ``--source-dir``.

``mock-interview`` and ``senior-interview`` keep their questions in JavaScript data, so
reading them needs Node.js (``node`` on PATH).
"""
from html.parser import HTMLParser
from pathlib import Path
import argparse
import html as htmllib
import json
import re
import subprocess
import sys
import textwrap

ROOT = Path(__file__).parent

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

# Sidebar titles for anchor sections, matching the labels in guide-config.json.
ANCHOR_TITLES = {
    "capgemini-experience": "Capgemini L1 Experience",
    "senior-cheat-sheet": "Senior Cheat Sheet",
    "tcs-experience": "TCS Interview Experience",
}

SKIP_TAGS = {"script", "style", "nav", "button", "input", "form"}
CONTAINER_BLOCKS = {"pre", "ul", "ol", "table"}

# Prints the JSON value of a top-level ``const NAME = [ ... ];`` from a page's script.
# Only the array literal is evaluated, in an empty sandbox with a time limit.
NODE_EXTRACT = r"""
const fs = require('fs');
const vm = require('vm');
const [file, name] = process.argv.slice(1);
// Return an exit code instead of calling process.exit(): exiting right after a large
// write to a pipe can cut the output off.
function main() {
  const src = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const start = src.indexOf('const ' + name + ' = [');
  if (start < 0) { console.error('const ' + name + ' not found'); return 2; }
  const from = src.indexOf('[', start);
  let end = from;
  while ((end = src.indexOf('];', end + 1)) !== -1) {
    try {
      const value = vm.runInNewContext('(' + src.slice(from, end + 1) + ')', {}, { timeout: 1000 });
      process.stdout.write(JSON.stringify(value));
      return 0;
    } catch (e) { /* keep scanning for the real end of the array */ }
  }
  console.error('could not parse ' + name);
  return 3;
}
process.exitCode = main();
"""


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


def plain(text):
    """Text of a small HTML snippet: tags removed, entities decoded, whitespace collapsed."""
    return clean(htmllib.unescape(re.sub(r"<[^>]+>", "", text or "")))


def text_content(node):
    if node.text is not None:
        return node.text
    return "".join(text_content(child) for child in node.children)


def code_text(node):
    """Text of a <pre> block, keeping its line breaks and indentation."""
    raw = text_content(node).replace("\r\n", "\n").replace("\r", "\n").replace("\t", "    ")
    lines = [line.rstrip() for line in raw.split("\n")]
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    return textwrap.dedent("\n".join(lines))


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
        title = plain(match.group(1))
        if title:
            title = re.sub(r"\s*[—\-].*$", "", title).strip()
            if title:
                return title
    return fallback.replace("-", " ").title()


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
        cells = [n for n in tr.children if n.tag in {"th", "td"}]
        if cells:
            rows.append([clean(text_content(cell)) for cell in cells])
    if not rows:
        return None
    return {"kind": "table", "headers": rows[0], "rows": rows[1:]}


def is_anchor(node):
    """An empty <div id="..."> used only as a jump target."""
    return (
        node.tag == "div"
        and bool(attrs(node).get("id"))
        and not direct_text(node)
        and not any(child.tag for child in node.children)
    )


def extract_blocks(root):
    blocks = []

    def walk(node):
        if node.tag in SKIP_TAGS:
            return
        if is_anchor(node):
            blocks.append({"kind": "anchor", "id": attrs(node)["id"]})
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
            code = code_text(node)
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
        if node.tag == "div" and "key-points" in classes(node):
            # A tip box: keep it as one callout unless it holds code, lists or tables.
            if not any(find_all(node, lambda n: n is not node and n.tag in CONTAINER_BLOCKS)):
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


def blocks_from_fragment(fragment):
    parser = DOMParser()
    parser.feed(fragment or "")
    return [b for b in extract_blocks(parser.root) if b["kind"] != "anchor"]


def parse_blocks_from_section(section):
    blocks = extract_blocks(section)
    if [b for b in blocks if b["kind"] != "anchor"]:
        return blocks
    value = clean(text_content(section))
    return [{"kind": "paragraph", "text": value}] if value else []


def first_heading(blocks):
    for block in blocks:
        if block["kind"] == "heading":
            return block["text"]
    return None


def split_by_anchors(blocks):
    """Turn anchor markers into sections so a link like ``#tcs-experience`` has a target.

    Returns None when the blocks hold no anchors.
    """
    if not any(block["kind"] == "anchor" for block in blocks):
        return None
    parts = []
    current = {"id": None, "blocks": []}
    for block in blocks:
        if block["kind"] == "anchor":
            if current["blocks"]:
                parts.append(current)
            current = {"id": block["id"], "blocks": []}
        else:
            current["blocks"].append(block)
    if current["blocks"]:
        parts.append(current)
    sections = []
    for part in parts:
        section = {}
        if part["id"]:
            section["id"] = part["id"]
        section["title"] = (
            ANCHOR_TITLES.get(part["id"]) or first_heading(part["blocks"]) or part["id"] or "Overview"
        )
        section["blocks"] = part["blocks"]
        sections.append(section)
    return sections


def html_sections(html, topic):
    parser = DOMParser()
    parser.feed(html)
    body = body_node(parser.root)
    sections = []
    for index, root in enumerate(nearest_section_roots(body)):
        blocks = parse_blocks_from_section(root)
        if not blocks:
            continue
        parts = split_by_anchors(blocks)
        if parts:
            sections.extend(parts)
        else:
            sections.append({"title": "Section " + str(index + 1), "blocks": blocks})
    if sections:
        return sections
    return [{
        "title": "Overview",
        "blocks": [
            {"kind": "heading", "level": 1, "text": node_title(html, topic)},
            {"kind": "paragraph", "text": "This guide content is interactive in the legacy page and is being converted to editable topic JSON."},
        ],
    }]


def load_js_array(path, name):
    result = subprocess.run(
        ["node", "-e", NODE_EXTRACT, str(path), name],
        capture_output=True, text=True, timeout=30,
    )
    if result.returncode != 0:
        raise RuntimeError("Could not read %s from %s: %s" % (
            name, Path(path).name, result.stderr.strip() or "exit code %d" % result.returncode))
    return json.loads(result.stdout)


MOCK_TOPIC_LABELS = {"lwc": "LWC", "apex": "Apex", "flow": "Flow", "integration": "Integration"}


def build_mock_interview(path):
    grouped = {}
    for question in load_js_array(path, "allQuestions"):
        grouped.setdefault(question["topic"], []).append(question)
    sections = []
    for topic, items in grouped.items():
        label = MOCK_TOPIC_LABELS.get(topic, topic.title()) + " questions"
        blocks = [{"kind": "heading", "level": 2, "text": label}]
        for number, item in enumerate(items, 1):
            blocks.append({"kind": "heading", "level": 3, "text": "Q%d. %s" % (number, plain(item["question"]))})
            blocks.append({"kind": "paragraph", "text": "Difficulty: " + str(item.get("difficulty", "")).title()})
            blocks.extend(blocks_from_fragment(item.get("answer")))
        sections.append({"title": label, "blocks": blocks})
    return sections


def build_senior_interview(path):
    sections = []
    for number, interview_round in enumerate(load_js_array(path, "rounds"), 1):
        title = "Round %d: %s" % (number, interview_round["name"])
        blocks = [{"kind": "heading", "level": 2, "text": title}]
        if interview_round.get("description"):
            blocks.append({"kind": "paragraph", "text": plain(interview_round["description"])})
        for q_number, item in enumerate(interview_round["questions"], 1):
            blocks.append({"kind": "heading", "level": 3, "text": "Question %d" % q_number})
            blocks.append({"kind": "paragraph", "text": plain(item["q"])})
            if item.get("followup"):
                blocks.append({"kind": "paragraph", "text": "Follow-up: " + plain(item["followup"])})
            if item.get("expected"):
                blocks.append({"kind": "paragraph", "text": "What a strong answer includes:"})
                blocks.extend(blocks_from_fragment(item["expected"]))
            if item.get("naturalAnswer"):
                blocks.append({"kind": "paragraph", "text": "How a strong candidate says it:"})
                blocks.extend(blocks_from_fragment(item["naturalAnswer"]))
        sections.append({"title": title, "blocks": blocks})
    return sections


def is_redirect_stub(html):
    return "location.replace(" in html and len(html) < 2000


def convert(topic, filename, source_dir):
    source = source_dir / filename
    html = source.read_text(encoding="utf-8-sig")
    if is_redirect_stub(html):
        raise ValueError("%s is a redirect stub, not guide content" % filename)
    if topic == "mock-interview":
        sections = build_mock_interview(source)
    elif topic == "senior-interview":
        sections = build_senior_interview(source)
    else:
        sections = html_sections(html, topic)
    return {"title": node_title(html, topic), "sourcePage": filename, "sections": sections}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--source-dir", type=Path, default=ROOT, help="folder holding the legacy guide HTML pages")
    parser.add_argument("--out-dir", type=Path, default=ROOT / "content" / "topics", help="folder to write topic JSON into")
    args = parser.parse_args()

    failures = 0
    args.out_dir.mkdir(parents=True, exist_ok=True)
    for topic, filename in GUIDES.items():
        try:
            config = convert(topic, filename, args.source_dir)
        except (ValueError, RuntimeError, OSError) as error:
            failures += 1
            print("SKIPPED %s: %s" % (topic, error), file=sys.stderr)
            continue
        (args.out_dir / (topic + ".json")).write_text(
            json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(topic, len(config["sections"]))
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
