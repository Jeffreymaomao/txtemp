# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development

No build step. Serve the project root as a static file server:

```bash
python3 -m http.server 8080
# then open http://localhost:8080/generate.html
```

No package manager, no dependencies, no transpilation.

## Architecture

Pure vanilla JS static site. Two HTML pages, five JS class files loaded via `<script>` tags. No modules, no bundler — all classes are global.

**Page routing** is done with a `data-page` attribute on `<body>`. `app.js` reads it on `DOMContentLoaded` and instantiates the right class:
- `data-page="widget"` → `WidgetApp` (`index.html`)
- `data-page="generator"` → `GeneratorApp` (`generate.html`)

**Data flow:**

```
URL hash (#t=encodedTemplate)
  → WidgetApp.init() decodes it
  → TemplateParser.parse() → Token[]
  → PlaceholderToken instances render inline-editable spans
  → WidgetApp._handleCopy() calls TemplateParser.toPlainText() with filled valueMap
```

**Token format from `TemplateParser.parse()`:**
```js
{ type: 'literal', value: '...' }
{ type: 'text'|'time'|'num', index: N }  // index is per-type sequential
```

`valueMap` keys used across `WidgetApp` and `TemplateParser.toPlainText` are `"type:index"` strings (e.g. `"text:0"`, `"time:1"`).

**`PlaceholderToken` DOM pattern:** Both `<span>` and `<input>` are always present in the DOM inside a `.token` wrapper — toggled with `display:none`. This preserves input values when switching back to span view. State: `empty → editing → filled`.

**Newline rendering:** Literal tokens are split on `\n` and rendered as `Text` nodes + `<br>` elements — never `innerHTML` — to avoid XSS from user-supplied template strings.

## Adding a new placeholder type

1. Add the type name to `TemplateParser.PLACEHOLDER_RE` and the `counters` object in both methods.
2. Add a label to `PlaceholderToken.LABELS` and an input type to `PlaceholderToken.INPUT_TYPES`.
3. Add the insert button in `generate.html` with `data-insert="newtype"`.

## Spec

Full product spec is in `docs/PROD_SPEC.md`. v2 features (email, url, phone, date, markdown, QR code) are documented there but not implemented.
