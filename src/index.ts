import { MarkdownEditor } from "./components/MarkdownEditor";

export { MarkdownEditor } from "./components/MarkdownEditor";
export { Editor } from "./components/Editor";
export { Preview } from "./components/Preview";
export { EditorTabs } from "./components/EditorTabs";
export { useTheme } from "./hooks/useTheme";
export { useDebounce } from "./hooks/useDebounce";
export {
  akshaDiagramsStreamLanguage,
  akshaDiagramsCodeLanguage,
  akshaDiagramsCompletionSource,
  lintAkshaDiagramsInMarkdown,
  AD_DIAGRAM_TEMPLATES,
} from "./codemirror/akshaDiagramsLanguage";
export { getAkshaEditorTheme } from "./codemirror/themes";
export type {
  ViewMode,
  ThemeMode,
  WordWrap,
  ToolbarGroup,
  AkshaDiagramTheme,
  AkshaEditorInstance,
  EditorProps,
  PreviewProps,
  EditorTabsProps,
  MarkdownEditorProps,
} from "./types";
export default MarkdownEditor;
