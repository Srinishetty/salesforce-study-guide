# salesforce-study-guide

## Editing Home navigation without page code

The Home menu and instructions are configured in `guide-config.json`. Update that JSON file for:

- menu labels
- guide names and descriptions
- guide links
- Home title and instructions
- quick resource links

For example, to add a guide to "Development Guides", add a new object to that menu's `items` array:

```json
{
  "label": "Guide name",
  "description": "What the learner will study.",
  "url": "guide-file.html"
}
```

An assistant or voice workflow can update this JSON directly; HTML, CSS, and JavaScript normally do not need to be changed for content/menu updates.