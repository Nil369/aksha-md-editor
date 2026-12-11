---
sidebar_position: 1
description: Introduction to Aksha MD Editor v2 — a fast, mobile-responsive shadcn/ui Markdown Editor for React with Aksha Diagrams, KaTeX, and zero-config CDN support.
keywords: [aksha-md-editor, react markdown editor, shadcn ui, aksha diagrams, browser cdn]
---

# Introduction

Welcome to **Aksha MD Editor v2** — a fast, mobile-responsive, production-ready Markdown Editor for React and plain HTML applications, built to power platforms like [**Aksha Docs**](https://akshadocs.akashhalder.in/).

<div align="center">
  <img src="https://ik.imagekit.io/AkashPortfolioAssets/product_demo_videos/aksha_docs/aksha-md-editor-banner.png?updatedAt=1765364484876" alt="Aksha MD Editor Banner" width="100%" style={{ marginTop: '20px', marginBottom: '20px', borderRadius: '15px' }} />
</div>

## What Changed in v2?

Version 2 is a ground-up modernization focused on speed, mobile usability, accessible UI, and scientific diagram authoring:

- **Fast, Modular Editing Engine**: Replaced heavy editor workers with a lightweight, instant-mounting editor core. Zero `"Loading..."` delay, zero cursor jumps during rapid typing, and smooth native touch selection on iOS and Android.
- **shadcn/ui + Radix Primitives**: Toolbar menus, color/highlight popovers, view-mode tabs, and checkboxes now use accessible Radix UI primitives styled with clean design tokens. Active color/highlight wrapping only activates when its checkbox is explicitly checked.
- **Custom Color Pickers & Right-Click Toolbar**: Integrated an interactive spectrum color picker with local custom color saving (`localStorage`), plus a floating right-click formatting toolbar on text selection.
- **Custom Styled Headers & Tables**: Insert Level 1–4 Aksha Docs banners, callout boxes, and striped HTML tables directly from the Headings and Tables toolbar controls.
- **47+ Aksha Diagrams (` ```ad `)**: Integrated [`aksha-diagrams`](https://aksha-diagrams.akashhalder.in/) with syntax highlighting, context-aware autocomplete, live linting, a searchable gallery with mini SVG previews, and theme-aware vector SVG rendering.
- **Instant Bundled Syntax Highlighting**: Light and dark `highlight.js` token themes are bundled directly in `styles.css` — no external CDN stylesheet flash.
- **Drop-In Browser CDN (`unpkg`)**: Self-contained `dist/auto.global.js` and `dist/auto.css` bundle for static HTML pages with zero build tools required.

## Key Features

### Fast, Mobile-Ready Editing
- **Instant Mount**: Zero external worker scripts or blank loading states.
- **Zero Cursor Jumps**: Controlled value synchronization preserves cursor and selection even during fast typing.
- **Mobile Touch Selection**: Native selection handles for smooth pinch/drag selection on phones and tablets.
- **Custom Light & Dark Themes**: Crisp indigo-and-slate themes tuned for long-form Markdown and Aksha Docs.

### Rich Markdown & Scientific Diagrams
- **GitHub Flavored Markdown (GFM)**: Tables, blue interactive task lists, strikethrough, autolinks.
- **Aksha Diagrams (` ```ad `)**: Publication-grade vector SVGs across Physics, Chemistry, Mathematics, Biology, Software Architecture, Data Viz, and Geology.
- **KaTeX Mathematics**: Inline `$E=mc^2$` and automatically centered `$$...$$` display equations.
- **Mermaid & Apache ECharts**: Interactive flowcharts and data charts loaded on demand.
- **100+ Code Languages**: Bundled `highlight.js` dark & light themes inside macOS-styled code blocks.

### Flexible & Extensible
- **View Modes**: `edit`, `preview`, and `split` (automatically adapts to `edit` on mobile `< 768px`).
- **Imperative Handle (`onEditorReady`)**: Programmatically insert text, wrap selections, focus, or open search.
- **Custom Extensions**: Pass additional editor extensions via the `extensions` prop.

## Quick Example

```tsx
import { useState } from 'react';
import { MarkdownEditor } from 'aksha-md-editor';
import 'aksha-md-editor/styles.css';

export default function App() {
  const [markdown, setMarkdown] = useState('# Hi There 👋, Welcome to Aksha MD Editor!');

  return (
    <MarkdownEditor
      value={markdown}
      onChange={setMarkdown}
      defaultViewMode="split"
      theme="auto"
      enableAkshaDiagrams={true}
    />
  );
}
```

## Next Steps

- Follow the [Getting Started](./getting-started) guide for npm or zero-config `unpkg` CDN setup.
- Learn how to embed scientific SVGs in the [Aksha Diagrams Integration](./aksha-diagrams) guide.
- Explore all v2 props and utilities in the [API Reference](./api-reference).
