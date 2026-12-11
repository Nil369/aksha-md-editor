import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { tags as t } from "@lezer/highlight";

const lightBaseTheme = EditorView.theme(
  {
    "&": {
      color: "#0f172a",
      backgroundColor: "#fdfdff",
    },
    ".cm-content": {
      caretColor: "#4f46e5",
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#4f46e5",
      borderLeftWidth: "2px",
    },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
      {
        backgroundColor: "rgba(99, 102, 241, 0.2)",
      },
    ".cm-activeLine": {
      backgroundColor: "rgba(99, 102, 241, 0.045)",
    },
    ".cm-gutters": {
      backgroundColor: "#f8fafc",
      color: "#94a3b8",
      borderRight: "1px solid #e2e8f0",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "rgba(99, 102, 241, 0.09)",
      color: "#4f46e5",
      fontWeight: "600",
    },
    ".cm-matchingBracket, .cm-nonmatchingBracket": {
      backgroundColor: "rgba(99, 102, 241, 0.16)",
      outline: "1px solid rgba(79, 70, 229, 0.4)",
      borderRadius: "2px",
    },
    ".cm-searchMatch": {
      backgroundColor: "rgba(250, 204, 21, 0.35)",
      outline: "1px solid rgba(202, 138, 4, 0.5)",
    },
    ".cm-searchMatch.cm-searchMatch-selected": {
      backgroundColor: "rgba(79, 70, 229, 0.28)",
    },
  },
  { dark: false }
);

const darkBaseTheme = EditorView.theme(
  {
    "&": {
      color: "#e2e8f0",
      backgroundColor: "#0b0f19",
    },
    ".cm-content": {
      caretColor: "#818cf8",
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#818cf8",
      borderLeftWidth: "2px",
    },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
      {
        backgroundColor: "rgba(99, 102, 241, 0.34)",
      },
    ".cm-activeLine": {
      backgroundColor: "rgba(148, 163, 184, 0.07)",
    },
    ".cm-gutters": {
      backgroundColor: "#0f1523",
      color: "#475569",
      borderRight: "1px solid #1e293b",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "rgba(99, 102, 241, 0.14)",
      color: "#a5b4fc",
      fontWeight: "600",
    },
    ".cm-matchingBracket, .cm-nonmatchingBracket": {
      backgroundColor: "rgba(99, 102, 241, 0.25)",
      outline: "1px solid rgba(129, 140, 248, 0.5)",
      borderRadius: "2px",
    },
    ".cm-searchMatch": {
      backgroundColor: "rgba(234, 179, 8, 0.28)",
      outline: "1px solid rgba(250, 204, 21, 0.5)",
    },
    ".cm-searchMatch.cm-searchMatch-selected": {
      backgroundColor: "rgba(99, 102, 241, 0.42)",
    },
  },
  { dark: true }
);

const lightHighlightStyle = HighlightStyle.define([
  { tag: t.heading, color: "#6d28d9", fontWeight: "700" },
  { tag: t.heading1, color: "#5b21b6", fontWeight: "700", fontSize: "1.15em" },
  { tag: t.heading2, color: "#6d28d9", fontWeight: "700", fontSize: "1.08em" },
  { tag: t.heading3, color: "#7c3aed", fontWeight: "600" },
  { tag: t.strong, color: "#09090b", fontWeight: "700" },
  { tag: t.emphasis, color: "#3f3f46", fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through", color: "#71717a" },
  { tag: t.link, color: "#2563eb", textDecoration: "underline" },
  { tag: t.url, color: "#0284c7" },
  { tag: t.quote, color: "#52525b", fontStyle: "italic" },
  { tag: t.monospace, color: "#be185d", backgroundColor: "rgba(190, 24, 93, 0.06)" },
  { tag: t.meta, color: "#7c3aed" },
  { tag: t.keyword, color: "#cf222e", fontWeight: "600" },
  { tag: t.controlKeyword, color: "#9333ea", fontWeight: "600" },
  { tag: [t.name, t.deleted, t.character, t.macroName], color: "#116329" },
  { tag: [t.propertyName], color: "#0550ae" },
  { tag: [t.function(t.variableName), t.labelName], color: "#8250df", fontWeight: "500" },
  { tag: [t.color, t.constant(t.name), t.standard(t.name)], color: "#0550ae" },
  { tag: [t.definition(t.name), t.separator], color: "#24292f" },
  { tag: [t.typeName, t.className, t.changed, t.annotation, t.modifier, t.self, t.namespace], color: "#953800", fontWeight: "600" },
  { tag: [t.number, t.bool, t.atom], color: "#0550ae" },
  { tag: [t.operator, t.operatorKeyword], color: "#cf222e" },
  { tag: [t.string, t.special(t.string)], color: "#0a3069" },
  { tag: [t.regexp, t.escape], color: "#116329" },
  { tag: t.comment, color: "#6e7781", fontStyle: "italic" },
  { tag: t.punctuation, color: "#52525b" },
  { tag: t.invalid, color: "#dc2626" },
]);

const darkHighlightStyle = HighlightStyle.define([
  { tag: t.heading, color: "#a78bfa", fontWeight: "700" },
  { tag: t.heading1, color: "#c4b5fd", fontWeight: "700", fontSize: "1.15em" },
  { tag: t.heading2, color: "#a78bfa", fontWeight: "700", fontSize: "1.08em" },
  { tag: t.heading3, color: "#8b5cf6", fontWeight: "600" },
  { tag: t.strong, color: "#fafafa", fontWeight: "700" },
  { tag: t.emphasis, color: "#d4d4d8", fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through", color: "#71717a" },
  { tag: t.link, color: "#60a5fa", textDecoration: "underline" },
  { tag: t.url, color: "#38bdf8" },
  { tag: t.quote, color: "#a1a1aa", fontStyle: "italic" },
  { tag: t.monospace, color: "#f472b6", backgroundColor: "rgba(244, 114, 182, 0.09)" },
  { tag: t.meta, color: "#a78bfa" },
  { tag: t.keyword, color: "#ff7b72", fontWeight: "600" },
  { tag: t.controlKeyword, color: "#c084fc", fontWeight: "600" },
  { tag: [t.name, t.deleted, t.character, t.macroName], color: "#7ee787" },
  { tag: [t.propertyName], color: "#79c0ff" },
  { tag: [t.function(t.variableName), t.labelName], color: "#d2a8ff", fontWeight: "500" },
  { tag: [t.color, t.constant(t.name), t.standard(t.name)], color: "#79c0ff" },
  { tag: [t.definition(t.name), t.separator], color: "#e4e4e7" },
  { tag: [t.typeName, t.className, t.changed, t.annotation, t.modifier, t.self, t.namespace], color: "#ffa657", fontWeight: "600" },
  { tag: [t.number, t.bool, t.atom], color: "#79c0ff" },
  { tag: [t.operator, t.operatorKeyword], color: "#ff7b72" },
  { tag: [t.string, t.special(t.string)], color: "#a5d6ff" },
  { tag: [t.regexp, t.escape], color: "#7ee787" },
  { tag: t.comment, color: "#8b949e", fontStyle: "italic" },
  { tag: t.punctuation, color: "#a1a1aa" },
  { tag: t.invalid, color: "#f87171" },
]);

export function getAkshaEditorTheme(
  resolvedTheme: "light" | "dark",
  fontSizePx: number
): Extension {
  const fontExtension = EditorView.theme({
    ".cm-scroller": {
      fontSize: `${fontSizePx}px`,
      lineHeight: "1.6",
    },
  });

  return resolvedTheme === "dark"
    ? [
        darkBaseTheme,
        syntaxHighlighting(darkHighlightStyle),
        fontExtension,
      ]
    : [
        lightBaseTheme,
        syntaxHighlighting(lightHighlightStyle),
        fontExtension,
      ];
}
