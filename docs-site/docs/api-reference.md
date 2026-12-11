---
sidebar_position: 5
description: Complete API reference for Aksha MD Editor v2 — MarkdownEditor, Editor, Preview, EditorTabs, AkshaEditorInstance, browser CDN auto API, and Aksha Diagrams utilities.
keywords: [aksha-md-editor api, MarkdownEditorProps, AkshaEditorInstance, aksha-diagrams api, browser cdn]
---

# API Reference

Complete TypeScript, React, and Browser CDN API documentation for **aksha-md-editor v2**.

---

## `MarkdownEditor`

The main full-featured component combining `EditorTabs`, `Editor`, resizable split pane, and `Preview`.

### Props (`MarkdownEditorProps`)

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `string` | `undefined` | Controlled Markdown content |
| `defaultValue` | `string` | Built-in Aksha Docs guide | Initial content for uncontrolled mode |
| `onChange` | `(value: string) => void` | `undefined` | Callback fired immediately on edit |
| `onDebouncedChange` | `(value: string) => void` | `undefined` | Debounced callback fired 300ms after typing stops |
| `defaultViewMode` | `'edit' \| 'preview' \| 'split'` | `'split'` | Initial view mode (`'split'` automatically uses `'edit'` on mobile `< 768px`) |
| `theme` | `'auto' \| 'light' \| 'dark'` | `'auto'` | Color theme for editor, shadcn toolbar, and preview |
| `height` | `string` | `'600px'` | CSS height of the editor container |
| `className` | `string` | `''` | Additional CSS class name |
| `placeholder` | `string` | `'Start writing...'` | Placeholder text when document is empty |
| `readOnly` | `boolean` | `false` | Disables editing |
| `showLineNumbers` | `boolean` | `true` | Shows line numbers gutter |
| `enableToolbar` | `boolean` | `true` | Shows the shadcn/ui formatting toolbar |
| `toolbarGroups` | `ToolbarGroup[]` | All groups | Subset of `'undo-redo' \| 'formatting' \| 'lists' \| 'insert' \| 'diagrams'` |
| `wordWrap` | `'on' \| 'off' \| 'wordWrapColumn'` | `'on'` | Controls line wrapping (`'off'` disables wrapping) |
| `fontSize` | `number` | `14` | Base editor font size in pixels |
| `minimap` | `boolean` | `false` | *Deprecated*: No-op kept for v1 compatibility |
| `performanceMode` | `boolean` | `false` | Disables active-line decorations and live `ad` linting for huge docs |
| `onSave` | `(value: string) => void` | `undefined` | Triggered on `Ctrl+S` / `Cmd+S` |
| `enableFullscreen` | `boolean` | `true` | Shows fullscreen toggle button in `EditorTabs` |
| `enableResize` | `boolean` | `true` | Allows dragging split divider in `split` mode |
| `enableAkshaDiagrams` | `boolean` | `true` | Enables `ad` syntax highlighting, completions, linting, mini-preview gallery, and SVG preview |
| `akshaDiagramsTheme` | `AkshaDiagramTheme` | `'auto'` | Default theme for `ad` blocks when not explicitly set inside the block |
| `extensions` | `Extension[]` | `[]` | Additional editor extensions to compose |
| `onEditorReady` | `(instance: AkshaEditorInstance) => void` | `undefined` | Called on mount with imperative editor helpers |

---

## `Editor`

Standalone editor component with the **shadcn/ui** formatting toolbar, custom color pickers, right-click selection toolbar, styled banners/tables, and `aksha-diagrams` language intelligence.

### Props (`EditorProps`)

Accepts all editor-specific props from `MarkdownEditorProps` plus:

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `string` | Required | Markdown document string |
| `onChange` | `(value: string) => void` | Required | Change handler |
| `onScrollChange` | `(ratio: number) => void` | `undefined` | Emits normalized scroll ratio `0..1` for scroll sync |
| `enableAkshaDiagrams` | `boolean` | `true` | Enables `ad` highlighting, completions, linting & visual gallery |
| `extensions` | `Extension[]` | `[]` | Extra editor extensions |
| `onEditorReady` | `(instance: AkshaEditorInstance) => void` | `undefined` | Imperative handle callback |

### Toolbar Enhancements in v2

- **Text Color & Highlight Pickers**: Interactive spectrum + hex input (`react-colorful`), local custom color saving (`localStorage`), recent swatches, and **Active selection mode** (`Checkbox` — off by default, only wraps text on mouse selection when checked).
- **Right-Click Selection Toolbar**: Right-clicking selected text opens a floating toolbar with Bold, Italic, Underline, Strikethrough, Inline Code, Link, Clear Formatting, Highlight dots, and Text Color dots.
- **Headings Menu**: Includes Markdown `H1`–`H6`, Styled Header Banners (`Level 1–4`), and 7 Callout Boxes (`Core Idea`, `Definition`, `Key Points`, `Exam Tip`, `Common Mistake`, `Remember`, `Technical Note`).
- **Tables Menu**: Includes quick `2×2`..`6×6` Markdown grid and Styled HTML Table presets (`Blue Header Striped`, `Violet Comparison`, `Emerald Matrix`).
- **Diagrams Gallery**: Searchable, domain-filtered gallery of 47+ `aksha-diagrams` templates with live mini SVG previews.

---

## `AkshaEditorInstance` (New in v2)

Imperative handle returned via `onEditorReady`:

```typescript
interface AkshaEditorInstance {
  /** Underlying editor view instance */
  view: EditorView | null;
  /** Focus the editor */
  focus: () => void;
  /** Read current document text */
  getValue: () => string;
  /** Replace document text while preserving valid cursor offset */
  setValue: (next: string) => void;
  /** Insert text at the current cursor/selection */
  insertText: (text: string) => void;
  /** Wrap current selection with prefix and suffix */
  wrapSelection: (prefix: string, suffix: string) => void;
  /** Open the find & replace panel */
  openSearch: () => void;
}
```

---

## `Preview`

Renders Markdown to HTML with bundled `highlight.js` dark/light styles, KaTeX math (inline `$...$` and centered display `$$...$$`), **Aksha Diagrams (` ```ad `)**, Mermaid, Apache ECharts, blue interactive checkboxes, and an optional Table of Contents sidebar.

### Props (`PreviewProps`)

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `content` | `string` | Required | Markdown source string |
| `theme` | `'auto' \| 'light' \| 'dark'` | `'auto'` | Preview color mode |
| `className` | `string` | `''` | Additional CSS class |
| `onScrollContainerRef` | `(el: HTMLDivElement \| null) => void` | `undefined` | Receives scrollable container DOM ref |
| `showSidebar` | `boolean` | `false` | Displays Table of Contents sidebar |
| `onToggleSidebar` | `() => void` | `undefined` | Toggles TOC sidebar |
| `onContentChange` | `(newContent: string) => void` | `undefined` | Fired when user toggles a task checkbox in Preview |
| `enableAkshaDiagrams` | `boolean` | `true` | Renders ` ```ad ` fenced blocks into vector SVGs |
| `akshaDiagramsTheme` | `AkshaDiagramTheme` | `'auto'` | Default theme for `ad` blocks (`'auto'` follows editor theme) |

---

## Browser CDN / Auto API (`aksha-md-editor/auto`)

For plain HTML / CDN usage via `<script src="https://unpkg.com/aksha-md-editor/dist/auto.global.js"></script>` (or `import { mountEditor, mountPreview, renderAll } from 'aksha-md-editor/auto'`):

| Export | Signature | Description |
| :--- | :--- | :--- |
| `mountEditor` | `(target: string \| HTMLElement, props?: MarkdownEditorProps) => MountedWidget \| null` | Mounts an interactive `MarkdownEditor` with `.update()` and `.unmount()` |
| `mountPreview` | `(target: string \| HTMLElement, props: PreviewProps) => MountedWidget \| null` | Mounts a standalone `Preview` with `.update()` and `.unmount()` |
| `renderAll` | `(root?: Document \| HTMLElement) => void` | Auto-mounts all `[data-aksha-editor]` and `[data-aksha-preview]` elements |

---

## Aksha Diagrams & Editor Exports (New in v2)

| Export | Kind | Description |
| :--- | :--- | :--- |
| `akshaDiagramsStreamLanguage` | `StreamLanguage` | Tokenizer for `ad` diagram scripts |
| `akshaDiagramsCodeLanguage` | `LanguageDescription` | Fenced block language descriptor for `ad`, `aksha-diagram`, `aksha-diagrams` |
| `akshaDiagramsCompletionSource` | `CompletionSource` | Context-aware autocomplete inside ` ```ad ` fences |
| `lintAkshaDiagramsInMarkdown` | `(view: EditorView) => Diagnostic[]` | Live validator mapping `validateDiagram` errors to editor diagnostics |
| `AD_DIAGRAM_TEMPLATES` | `AkshaDiagramTemplate[]` | 47 curated templates across Physics, Math, Chemistry, Biology, Arch, Data, Geology |
| `getAkshaEditorTheme` | `(theme: 'light' \| 'dark', fontSize: number) => Extension` | Custom light & dark editor theme + syntax highlighting |

---

## Hooks & Types

- `useTheme(initial?: ThemeMode)` — Manages `'auto' | 'light' | 'dark'` theme state with system preference detection.
- `useDebounce<T>(value: T, delay?: number)` — Debounces fast-changing values.

```typescript
export type ViewMode = "edit" | "preview" | "split";
export type ThemeMode = "auto" | "light" | "dark";
export type WordWrap = "on" | "off" | "wordWrapColumn";
export type ToolbarGroup = "undo-redo" | "formatting" | "lists" | "insert" | "diagrams";
export type AkshaDiagramTheme = "auto" | "default" | "light" | "dark" | "blueprint" | "paper";
```

---

## Styling & CSS Custom Properties

Import the stylesheet once:

```tsx
import "aksha-md-editor/styles.css";
```

Override shadcn-compatible CSS tokens on `.aksha-editor-root` or `:root`:

```css
.aksha-editor-root {
  --aksha-primary: #4f46e5;
  --aksha-bg: #fdfdff;
  --aksha-border: #e2e8f0;
  --aksha-radius: 0.75rem;
}
```

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl/Cmd + B` | Bold (`**text**`) |
| `Ctrl/Cmd + I` | Italic (`*text*`) |
| `Ctrl/Cmd + U` | Underline (`<u>text</u>`) |
| `Ctrl/Cmd + Shift + X` | Strikethrough (`~~text~~`) |
| `Ctrl/Cmd + `` ` `` | Inline Code |
| `Ctrl/Cmd + Shift + K` | Code Block |
| `Ctrl/Cmd + K` | Insert Link |
| `Ctrl/Cmd + Shift + I` | Insert Image |
| `Ctrl/Cmd + Shift + Q` | Blockquote |
| `Ctrl/Cmd + D` | Duplicate Line |
| `Ctrl/Cmd + F` | Find & Replace |
| `Ctrl/Cmd + S` | Save (calls `onSave`) |
| `Ctrl/Cmd + Space` | Autocomplete (including inside ```` ```ad ```` blocks) |
| `Ctrl/Cmd + Z` / `Y` | Undo / Redo |
