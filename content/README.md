# Topic content files

Each topic uses one separate JSON file in `content/topics/`. Page HTML, CSS, and JavaScript stay as the fixed renderer/shell.

Edit these fields rather than HTML:

- `title`
- `sections[].title`
- `sections[].blocks[].text`
- `sections[].blocks[].items`
- `sections[].blocks[].code`

Supported block kinds:

- `hero`
- `card`
- `grid`
- `heading`
- `text`
- `paragraph`
- `list`
- `orderedList`
- `code`
- `table`
- `callout`
- `note`
- `links`
- `html` (legacy fallback only; new content should use structured kinds)

One file is used per topic, for example:
`content/topics/lwc.json`.

Example:

```json
{
  "title": "Example Guide",
  "hero": { "title": "Example Guide", "paragraphs": ["Description"] },
  "sections": [
    {
      "kind": "card",
      "id": "overview",
      "title": "Overview",
      "blocks": [
        { "kind": "text", "text": "Content that can be edited without changing code." },
        { "kind": "list", "items": ["One", "Two"] }
      ]
    }
  ]
}
```
