<div align="center">
  <img src="https://ik.imagekit.io/AkashPortfolioAssets/product_demo_videos/aksha_docs/aksha-md-editor-banner.png?updatedAt=1765364484876" alt="Aksha MD Editor Banner" width="100%" style="margin-bottom:15px; border-radius:10px" />

  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
  ![Version](https://img.shields.io/badge/version-2.0.0-green.svg)
  [![license](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](https://github.com/Nil369/aksha-md-editor/blob/main/LICENSE)
  [![Documentation](https://img.shields.io/badge/📖%20Documentation-Visit%20Docs-blue)](https://aksha-md-editor-docs.akashhalder.in/)
  [![Aksha Docs](https://img.shields.io/badge/🚀%20Aksha%20Docs-akshadocs.akashhalder.in-4f46e5)](https://akshadocs.akashhalder.in/)

  <h1>Aksha MD Editor v2</h1>
  <p>A fast, mobile-responsive, production-ready Markdown Editor for React and Browser CDN powered by <strong>shadcn/ui</strong> and <strong>Aksha Diagrams</strong>.</p>
</div>

---

## ✨ What's New in v2

- **⚡ Fast, Zero-Lag Editor Engine** — Instant mount, zero loading delay, zero cursor jumps during rapid typing, and smooth native touch selection on iOS and Android.
- **🧩 shadcn/ui + Radix Primitives** — Accessible Popovers, DropdownMenus, Tabs, Checkboxes, and Toggles. Active text-color/highlight wrapping only activates when its checkbox is explicitly checked.
- **🎨 Custom Color Pickers & Right-Click Toolbar** — Interactive spectrum color picker (`react-colorful`) with local custom color saving, plus a floating right-click formatting toolbar on text selection.
- **📐 47+ Aksha Diagrams (` ```ad `)** — Built-in integration with [`aksha-diagrams`](https://aksha-diagrams.akashhalder.in/): searchable visual gallery with mini SVG previews, syntax highlighting, context-aware autocomplete, live linting, and theme-aware SVG output across 7 scientific domains.
- **🌐 Drop-In Browser CDN (`unpkg`)** — Self-contained `dist/auto.global.js` + `dist/auto.css` bundle with declarative `[data-aksha-editor]` auto-mounting and `window.AkshaMDEditor.mountEditor()`.
- **📱 True Mobile Responsiveness** — Horizontal-scroll toolbar, iOS zoom-safe editor sizing, touch-friendly selection, and automatic `edit` fallback on small viewports.

---

## 📦 Installation

```bash
npm install aksha-md-editor
```

```bash
pnpm add aksha-md-editor
```

```bash
yarn add aksha-md-editor
```

---

## 🚀 Quick Start (React)

```tsx
import { useState } from "react";
import { MarkdownEditor } from "aksha-md-editor";
import "aksha-md-editor/styles.css";

export default function App() {
  const [markdown, setMarkdown] = useState("# Hello Aksha v2!\n\nStart editing!");

  return (
    <MarkdownEditor
      value={markdown}
      onChange={setMarkdown}
      theme="auto"
      height="600px"
      defaultViewMode="split"
      enableAkshaDiagrams={true}
      akshaDiagramsTheme="auto"
    />
  );
}
```

---

## 🌐 Quick Start (Browser CDN via `unpkg`)

```html
<link rel="stylesheet" href="https://unpkg.com/aksha-md-editor/dist/auto.css" />

<div data-aksha-editor data-theme="auto" data-height="600px">
  # Hello from unpkg CDN!
</div>

<script src="https://unpkg.com/aksha-md-editor/dist/auto.global.js"></script>
```

---

## 📐 Aksha Diagrams (` ```ad `) Support

Author publication-quality vector SVGs directly inside Markdown fenced blocks or insert them from the **Diagrams** gallery with mini SVG previews:

````markdown
```ad center caption="Figure 1: Harmonic Oscillator"
domain physics
size 520 220

wall(40, 35, 150, orientation="vertical")
spring(from=[40, 110], to=[210, 110], coils=9, label="$k$")
mass(210, 76, 86, 68, label="$m$")
vector([296, 110], [430, 110], label="$F = -kx$", color="#ef4444")
```
````

Full documentation: [Aksha Diagrams Integration Guide](https://aksha-md-editor-docs.akashhalder.in/docs/aksha-diagrams)

---

## 📖 Documentation & Ecosystem

- **Full Documentation**: [aksha-md-editor-docs.akashhalder.in](https://aksha-md-editor-docs.akashhalder.in/)
- **Aksha Docs Platform**: [akshadocs.akashhalder.in](https://akshadocs.akashhalder.in/)
- **Aksha Diagrams**: [aksha-diagrams.akashhalder.in](https://aksha-diagrams.akashhalder.in/)

---

## 📝 License

MIT © [Akash Halder](https://akashhalder.in/) — Akash Halder Technologia
