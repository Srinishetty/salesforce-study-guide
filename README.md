# salesforce-study-guide

## Editing Home navigation without page code

The Home menu and instructions are configured in `guide-config.json`. This is the only editable source for Home navigation and text.

### Edit on GitHub

1. Open the [guide-config.json editor](https://github.com/Srinishetty/salesforce-study-guide/edit/main/guide-config.json).
2. Sign in to GitHub if prompted.
3. Change menu labels, guide names/descriptions/links, Home text, steps, or quick resources.
4. Preview the file by using GitHub's JSON validation or copying the content into a JSON validator.
5. Choose **Commit changes**, then commit directly to `main`.
6. GitHub Pages will publish the update automatically.

You do not need to edit `index.html`, CSS, or JavaScript for Home content changes.

### GitHub Pages and local preview

Open the site through GitHub Pages or a local HTTP server such as VS Code Live Server. Do not rely on opening `index.html` directly with `file://`; browsers can block JSON loading from local files.

The GitHub Pages site has an **Edit content** button that opens `guide-config.json` in GitHub's built-in editor.

For example, to add a guide to "Development Guides", add a new object to that menu's `items` array:

```json
{
  "label": "Guide name",
  "description": "What the learner will study.",
  "url": "guide-file.html"
}
```

### Scope

This workflow configures the Home page and navigation. The lesson content in pages such as Apex, Flow, LWC, and interview guides is still maintained in its HTML files. A future full no-code CMS would require migrating those lesson pages to structured content and a generic renderer.

## Static topic reader

Guides can be opened through `topic.html?id=TOPIC`. Topic content is stored separately in
`content/topics/TOPIC.json`, and the reader is responsive and static (no slide or animation
engine required).

Available topic IDs are: `agentforce`, `apex`, `flow`, `integration`, `lwc`,
`platform-security`, `sales-cloud`, `service-cloud`, `visualforce`, `interview-prep`,
`mock-interview`, `senior-interview`, `interview-experience`, and
`lwc-web-fundamentals`.

To edit a guide, use the **Edit content** button on the topic reader or open its JSON file
in GitHub's editor. The JSON currently uses `html` sections for migrated guide content;
structured block kinds can be added over time without changing the reader shell.

## Content synchronization

`content/topics/*.json` is authoritative for static topic-reader pages. Legacy `.html`
guide pages are compatibility copies and must not be edited as a second source of truth.
When content is updated, edit the matching topic JSON and not the legacy HTML page.

Structured topic JSON should use headings, paragraphs, lists, code, tables, and callouts.
Legacy HTML is supported only as a temporary fallback.

Run `python build_structured_topics.py` only for a deliberate re-import from legacy HTML.
Re-importing overwrites existing topic JSON, so normally edit JSON directly.

The legacy `.html` pages in the repo root are redirect stubs, so the script skips them
and writes nothing (it exits with an error instead). To re-import, extract the original
pages into another folder and point the script at it:

```
git archive 325b0ff | tar -x -C /tmp/old-pages
python build_structured_topics.py --source-dir /tmp/old-pages --out-dir /tmp/new-topics
```

`mock-interview` and `senior-interview` keep their questions in JavaScript data, so the
script needs Node.js (`node`) to read them.

A section can have an `"id"`; a menu link such as `topic.html?id=interview-experience#tcs-experience`
opens the section with that id.