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