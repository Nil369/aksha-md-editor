import type { Extension } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";

export type ViewMode = "edit" | "preview" | "split";
export type ThemeMode = "auto" | "light" | "dark";
export type WordWrap = "on" | "off" | "wordWrapColumn";
export type ToolbarGroup =
  | "undo-redo"
  | "formatting"
  | "lists"
  | "insert"
  | "diagrams";

export type AkshaDiagramTheme =
  | "auto"
  | "default"
  | "light"
  | "dark"
  | "blueprint"
  | "paper";

/**
 * Imperative handle exposed via `onEditorReady` for advanced integrations
 * such as Aksha Docs, custom toolbar actions, and programmatic cursor edits.
 */
export interface AkshaEditorInstance {
  /** Underlying CodeMirror 6 EditorView instance */
  view: EditorView | null;
  /** Focus the editor */
  focus: () => void;
  /** Get current document text */
  getValue: () => string;
  /** Replace entire document text while preserving scroll where possible */
  setValue: (next: string) => void;
  /** Insert text at current selection */
  insertText: (text: string) => void;
  /** Wrap current selection with prefix and suffix */
  wrapSelection: (prefix: string, suffix: string) => void;
  /** Open the CodeMirror find & replace panel */
  openSearch: () => void;
}

export interface EditorProps {
  /** The markdown content value */
  value: string;
  /** Callback when content changes */
  onChange: (value: string) => void;
  /** Debounced callback for content changes (fires after 300ms of inactivity) */
  onDebouncedChange?: (value: string) => void;
  /** Theme mode: 'light', 'dark', or 'auto' (default: 'auto') */
  theme?: ThemeMode;
  /** Height of the editor */
  height?: string;
  /** Whether to show line numbers */
  showLineNumbers?: boolean;
  /** Word wrap mode: 'on', 'off', or 'wordWrapColumn' */
  wordWrap?: WordWrap;
  /** Font size in pixels (default: 14) */
  fontSize?: number;
  /** @deprecated No-op kept for backwards compatibility with v1 Monaco props */
  minimap?: boolean;
  /** Whether the editor is read-only */
  readOnly?: boolean;
  /** Placeholder text when editor is empty */
  placeholder?: string;
  /** Whether to show the toolbar */
  enableToolbar?: boolean;
  /** Enable performance mode (reduces extra editor decorations for huge docs) */
  performanceMode?: boolean;
  /** Toolbar groups to display */
  toolbarGroups?: ToolbarGroup[];
  /** Callback when save is triggered (Ctrl+S / Cmd+S) */
  onSave?: (value: string) => void;
  /** Additional CSS class name */
  className?: string;
  /** Callback when scroll position changes (for sync with preview) */
  onScrollChange?: (ratio: number) => void;
  /** Enable Aksha Diagrams (`ad`) syntax highlighting, completions, and toolbar templates (default: true) */
  enableAkshaDiagrams?: boolean;
  /** Additional CodeMirror 6 extensions to compose */
  extensions?: Extension[];
  /** Callback invoked when the CodeMirror editor mounts with imperative helpers */
  onEditorReady?: (instance: AkshaEditorInstance) => void;
}

export interface PreviewProps {
  /** The markdown content to render */
  content: string;
  /** Theme mode: 'light', 'dark', or 'auto' (default: 'auto') */
  theme?: ThemeMode;
  /** Additional CSS class name */
  className?: string;
  /** Callback to get the scroll container reference */
  onScrollContainerRef?: (el: HTMLDivElement | null) => void;
  /** Whether to show the table of contents sidebar */
  showSidebar?: boolean;
  /** Callback to toggle the sidebar visibility */
  onToggleSidebar?: () => void;
  /** Callback when content changes (e.g., interactive task checkbox toggles) */
  onContentChange?: (newContent: string) => void;
  /** Enable Aksha Diagrams (` ```ad `) vector SVG rendering in preview (default: true) */
  enableAkshaDiagrams?: boolean;
  /** Default theme for Aksha Diagrams when not specified in the diagram block (default: 'auto') */
  akshaDiagramsTheme?: AkshaDiagramTheme;
}

export interface EditorTabsProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  isFullscreen?: boolean;
  onFullscreenToggle?: () => void;
  className?: string;
  theme?: "light" | "dark";
  autoScroll?: boolean;
  onToggleAutoScroll?: () => void;
  showSidebar?: boolean;
  onToggleSidebar?: () => void;
}

export interface MarkdownEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onDebouncedChange?: (value: string) => void;
  defaultViewMode?: ViewMode;
  theme?: ThemeMode;
  height?: string;
  className?: string;
  placeholder?: string;
  readOnly?: boolean;
  showLineNumbers?: boolean;
  enableToolbar?: boolean;
  toolbarGroups?: ToolbarGroup[];
  wordWrap?: WordWrap;
  fontSize?: number;
  /** @deprecated No-op kept for backwards compatibility with v1 Monaco props */
  minimap?: boolean;
  performanceMode?: boolean;
  onSave?: (value: string) => void;
  enableFullscreen?: boolean;
  enableResize?: boolean;
  /** Enable Aksha Diagrams (` ```ad `) syntax highlighting, completions, and preview rendering (default: true) */
  enableAkshaDiagrams?: boolean;
  /** Default theme for Aksha Diagrams when not specified in the diagram block (default: 'auto') */
  akshaDiagramsTheme?: AkshaDiagramTheme;
  /** Additional CodeMirror 6 extensions to pass to the editor */
  extensions?: Extension[];
  /** Callback invoked when the CodeMirror editor is ready */
  onEditorReady?: (instance: AkshaEditorInstance) => void;
}
