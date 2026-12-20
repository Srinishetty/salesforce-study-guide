# Topic content files

Each topic uses a separate JSON file in this folder. Page HTML, CSS, and JavaScript stay as the fixed renderer/shell.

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
- `html` (temporary migration fallback)

One file is used per topic, for example:
`content/lwc-web-fundamentals.json`. This pilot currently demonstrates the controller and
separate-topic-file pattern. Existing guides remain in place until their content is converted
to structured blocks or the temporary `html` migration blocks.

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
