import {
  useCallback,
  useMemo,
  useRef,
  memo,
  useState,
  useEffect,
} from "react";
import {
  Compartment,
  EditorSelection,
  EditorState,
  type Extension,
} from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder as cmPlaceholder,
} from "@codemirror/view";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentLess,
  indentMore,
  redo,
  undo,
} from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import { openSearchPanel, search, searchKeymap } from "@codemirror/search";
import { autocompletion, completionKeymap } from "@codemirror/autocomplete";
import { linter } from "@codemirror/lint";
import { HexColorInput, HexColorPicker } from "react-colorful";
import {
  Bold,
  Italic,
  Underline,
  Code,
  Link as LinkIcon,
  Image as ImageIcon,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Heading,
  Quote,
  Code2,
  Table,
  ChevronDown,
  Palette,
  Highlighter,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Search,
  HelpCircle,
  Strikethrough,
  Smile,
  CheckSquare,
  Copy,
  ZoomIn,
  ZoomOut,
  Indent,
  Outdent,
  ALargeSmall,
  ArrowUpDown,
  Plus,
  Eraser,
  X,
} from "lucide-react";
import type {
  AkshaEditorInstance,
  EditorProps,
  ToolbarGroup,
} from "../types";
import { getAkshaEditorTheme } from "../codemirror/themes";
import {
  akshaDiagramsCodeLanguage,
  akshaDiagramsCompletionSource,
  lintAkshaDiagramsInMarkdown,
} from "../codemirror/akshaDiagramsLanguage";
import { DiagramGalleryPopover } from "./DiagramGalleryPopover";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Separator } from "./ui/separator";

const ALL_GROUPS: ToolbarGroup[] = [
  "undo-redo",
  "formatting",
  "lists",
  "insert",
  "diagrams",
];

const EMOJI_LIST = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣",
  "😊", "😇", "🙂", "🙃", "😉", "😌", "❤️", "💖",
  "😍", "🥰", "😘", "😋", "😜", "🤪", "🤓", "😎",
  "🤩", "🥳", "🤔", "🤯", "😱", "😴", "🚀", "✨",
  "🔥", "💡", "⚡", "🎯", "📌", "📝", "✅", "⚠️",
  "❌", "⭐", "🎉", "💻", "🧪", "⚛️", "📐", "🧬",
];

const TEXT_COLOR_PRESETS = [
  "#ef4444",
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#7c3aed",
  "#ec4899",
  "#06b6d4",
  "#334155",
];

const HIGHLIGHT_COLOR_PRESETS = [
  "#fef08a",
  "#bbf7d0",
  "#bae6fd",
  "#fbcfe8",
  "#ddd6fe",
  "#fed7aa",
];

const QUICK_CONTEXT_HIGHLIGHTS = ["#fef08a", "#bbf7d0", "#bae6fd", "#fbcfe8"];
const QUICK_CONTEXT_COLORS = ["#ef4444", "#2563eb", "#10b981", "#7c3aed"];

const FONT_SIZES = [
  "10px",
  "12px",
  "14px",
  "16px",
  "18px",
  "20px",
  "24px",
  "28px",
];

const LINE_SPACINGS = [1, 1.15, 1.5, 2, 2.5];

const STYLED_HEADER_PRESETS = [
  {
    label: "Level 1: Subject Banner",
    swatch: "#0a6df7",
    snippet: `\n<div style="background:linear-gradient(135deg,#0a6df7,#7c3aed); color:white; padding:14px 18px; border-radius:8px; font-size:22px; text-align:center;">\n<b>SUBJECT TITLE</b><br/>\n<span style="font-size:14px;">Subtitle or Module Overview</span>\n</div>\n`,
  },
  {
    label: "Level 2: Module Banner",
    swatch: "#1E3A8A",
    snippet: `\n<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:20px;">\n<b>MODULE I</b> &nbsp;|&nbsp; Chapter Title\n</div>\n`,
  },
  {
    label: "Level 3: Topic Header",
    swatch: "#0284C7",
    snippet: `\n<div style="background:#E0F2FE; color:#0C4A6E; padding:8px 14px; border-radius:6px; border-bottom:3px solid #0284C7; font-size:16px; margin-top:16px;">\n<b>1. Topic Name</b>\n</div>\n`,
  },
  {
    label: "Level 4: Sub-topic Bar",
    swatch: "#38BDF8",
    snippet: `\n<div style="border-left:4px solid #0284C7; padding:4px 12px; margin-top:12px; font-size:15px; color:#0C4A6E;">\n<b>1.1 Sub-topic Name</b>\n</div>\n`,
  },
];

const CALLOUT_BOX_PRESETS = [
  {
    label: "Core Idea (Blue)",
    swatch: "#38BDF8",
    snippet: `\n<div style="background:#F0F9FF; border-left:5px solid #38BDF8; padding:8px 14px; margin-top:8px;">\n<b>CORE IDEA:</b> Summarize the central concept here.\n</div>\n`,
  },
  {
    label: "Definition (Purple)",
    swatch: "#8B5CF6",
    snippet: `\n<div style="background:#F5F3FF; border-left:5px solid #8B5CF6; padding:8px 14px; margin-top:8px;">\n<b>DEFINITION:</b> Write a precise definition here.\n</div>\n`,
  },
  {
    label: "Key Points (Green)",
    swatch: "#22C55E",
    snippet: `\n<div style="background:#F0FDF4; border-left:5px solid #22C55E; padding:8px 14px; margin-top:8px;">\n<b>KEY POINTS</b>\n<ul>\n<li>First key point</li>\n<li>Second key point</li>\n</ul>\n</div>\n`,
  },
  {
    label: "Exam Tip (Amber)",
    swatch: "#F59E0B",
    snippet: `\n<div style="background:#FFFBEB; border-left:5px solid #F59E0B; padding:8px 14px; margin-top:8px;">\n<b>⭐ EXAM TIP:</b> Highlight an important formula or edge case.\n</div>\n`,
  },
  {
    label: "Common Mistake (Red)",
    swatch: "#EF4444",
    snippet: `\n<div style="background:#FEF2F2; border-left:5px solid #EF4444; padding:8px 14px; margin-top:8px;">\n<b>⚠️ COMMON MISTAKE:</b> Clarify what to avoid.\n</div>\n`,
  },
  {
    label: "Remember (Pink)",
    swatch: "#EC4899",
    snippet: `\n<div style="background:#FDF2F8; border-left:5px solid #EC4899; padding:8px 14px; margin-top:8px;">\n<b>🧠 REMEMBER:</b> Short mnemonic or takeaway.\n</div>\n`,
  },
  {
    label: "Technical Note (Dark)",
    swatch: "#1E293B",
    snippet: `\n<div style="background:#1E293B; color:#E2E8F0; border-left:5px solid #64748B; padding:8px 14px; margin-top:8px; font-family:monospace;">\n<b>NOTE:</b> Technical command or syntax detail.\n</div>\n`,
  },
];

const STYLED_TABLE_PRESETS = [
  {
    label: "Blue Header Striped Table",
    swatch: "#0a6df7",
    snippet: `\n<table style="width:100%; border-collapse:collapse;">\n<tr style="background:#0a6df7; color:white;">\n<th style="padding:8px; text-align:left;">Item</th>\n<th style="padding:8px; text-align:left;">Summary</th>\n<th style="padding:8px; text-align:left;">Details</th>\n</tr>\n<tr style="background:#F0F9FF;"><td style="padding:8px;"><b>Row 1</b></td><td style="padding:8px;">Value A</td><td style="padding:8px;">Description A</td></tr>\n<tr><td style="padding:8px;"><b>Row 2</b></td><td style="padding:8px;">Value B</td><td style="padding:8px;">Description B</td></tr>\n<tr style="background:#F0F9FF;"><td style="padding:8px;"><b>Row 3</b></td><td style="padding:8px;">Value C</td><td style="padding:8px;">Description C</td></tr>\n</table>\n`,
  },
  {
    label: "Violet Comparison Table",
    swatch: "#7c3aed",
    snippet: `\n<table style="width:100%; border-collapse:collapse;">\n<tr style="background:#7c3aed; color:white;">\n<th style="padding:8px; text-align:left;">Feature</th>\n<th style="padding:8px; text-align:left;">Option A</th>\n<th style="padding:8px; text-align:left;">Option B</th>\n</tr>\n<tr style="background:#F5F3FF;"><td style="padding:8px;"><b>Speed</b></td><td style="padding:8px;">Fast</td><td style="padding:8px;">Ultra-Fast</td></tr>\n<tr><td style="padding:8px;"><b>Mobile</b></td><td style="padding:8px;">Basic</td><td style="padding:8px;">Responsive</td></tr>\n</table>\n`,
  },
  {
    label: "Emerald Matrix Table",
    swatch: "#10b981",
    snippet: `\n<table style="width:100%; border-collapse:collapse;">\n<tr style="background:#059669; color:white;">\n<th style="padding:8px; text-align:left;">Metric</th>\n<th style="padding:8px; text-align:left;">Target</th>\n<th style="padding:8px; text-align:left;">Status</th>\n</tr>\n<tr style="background:#ECFDF5;"><td style="padding:8px;"><b>Latency</b></td><td style="padding:8px;">&lt; 50ms</td><td style="padding:8px;">✅ Passing</td></tr>\n<tr><td style="padding:8px;"><b>Uptime</b></td><td style="padding:8px;">99.9%</td><td style="padding:8px;">✅ Active</td></tr>\n</table>\n`,
  },
];

function readSavedColors(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveColors(key: string, next: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

interface SelectionContextMenuState {
  x: number;
  y: number;
}

/**
 * **Editor component** - Fast, mobile-ready Markdown editor with shadcn/ui toolbar,
 * react-colorful custom color pickers, right-click selection toolbar,
 * styled headers/tables, and native Aksha Diagrams (`ad`) language support.
 */
export const Editor = memo(function Editor({
  value,
  onChange,
  onDebouncedChange,
  theme = "auto",
  height = "100%",
  showLineNumbers = true,
  wordWrap = "on",
  fontSize = 14,
  readOnly = false,
  placeholder,
  enableToolbar = true,
  performanceMode = false,
  toolbarGroups = ALL_GROUPS,
  onSave,
  className = "",
  onScrollChange,
  enableAkshaDiagrams = true,
  extensions: customExtensions = [],
  onEditorReady,
}: EditorProps) {
  const editorHostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const lastEmittedValueRef = useRef<string>(value);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const themeCompartment = useRef(new Compartment());
  const readOnlyCompartment = useRef(new Compartment());
  const lineNumbersCompartment = useRef(new Compartment());
  const wrapCompartment = useRef(new Compartment());
  const placeholderCompartment = useRef(new Compartment());
  const extraFeaturesCompartment = useRef(new Compartment());
  const customExtCompartment = useRef(new Compartment());

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onDebouncedChangeRef = useRef(onDebouncedChange);
  onDebouncedChangeRef.current = onDebouncedChange;
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;
  const onScrollChangeRef = useRef(onScrollChange);
  onScrollChangeRef.current = onScrollChange;
  const onEditorReadyRef = useRef(onEditorReady);
  onEditorReadyRef.current = onEditorReady;

  const [showColorMenu, setShowColorMenu] = useState(false);
  const [showHighlightMenu, setShowHighlightMenu] = useState(false);
  const [showEmojiMenu, setShowEmojiMenu] = useState(false);
  const [showFontSizeMenu, setShowFontSizeMenu] = useState(false);
  const [showTableMenu, setShowTableMenu] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(100);
  const [customFontSize, setCustomFontSize] = useState("");
  const [contextMenu, setContextMenu] =
    useState<SelectionContextMenuState | null>(null);

  // Active selection mode ONLY triggers when explicitly checked by user
  const [isActiveColorSelection, setIsActiveColorSelection] = useState(false);
  const [isActiveHighlightSelection, setIsActiveHighlightSelection] =
    useState(false);

  const [selectedTextColor, setSelectedTextColor] = useState<string>(() => {
    if (typeof window === "undefined") return "#7c3aed";
    try {
      return localStorage.getItem("aksha_selected_text_color") || "#7c3aed";
    } catch {
      return "#7c3aed";
    }
  });
  const [selectedHighlightColor, setSelectedHighlightColor] = useState<string>(
    () => {
      if (typeof window === "undefined") return "#fef08a";
      try {
        return (
          localStorage.getItem("aksha_selected_highlight_color") || "#fef08a"
        );
      } catch {
        return "#fef08a";
      }
    }
  );
  const [customTextColors, setCustomTextColors] = useState<string[]>(() =>
    readSavedColors("aksha_custom_text_colors")
  );
  const [customHighlightColors, setCustomHighlightColors] = useState<string[]>(
    () => readSavedColors("aksha_custom_highlight_colors")
  );
  const [recentTextColors, setRecentTextColors] = useState<string[]>(() =>
    readSavedColors("aksha_recent_text_colors")
  );
  const [recentHighlightColors, setRecentHighlightColors] = useState<string[]>(
    () => readSavedColors("aksha_recent_highlights")
  );

  const activeColorRef = useRef<{ enabled: boolean; color: string }>({
    enabled: false,
    color: selectedTextColor,
  });
  activeColorRef.current = {
    enabled: isActiveColorSelection,
    color: selectedTextColor,
  };

  const activeHighlightRef = useRef<{ enabled: boolean; color: string }>({
    enabled: false,
    color: selectedHighlightColor,
  });
  activeHighlightRef.current = {
    enabled: isActiveHighlightSelection,
    color: selectedHighlightColor,
  };

  const readOnlyRef = useRef(readOnly);
  readOnlyRef.current = readOnly;

  const [systemDark, setSystemDark] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  const resolvedTheme: "light" | "dark" = useMemo(() => {
    if (theme !== "auto") return theme;
    return systemDark ? "dark" : "light";
  }, [theme, systemDark]);

  const isDark = resolvedTheme === "dark";

  // Close right-click floating toolbar on outside click or Escape
  useEffect(() => {
    if (!contextMenu) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-aksha-context-toolbar]")) return;
      setContextMenu(null);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContextMenu(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [contextMenu]);

  const applyWrap = useCallback((prefix: string, suffix: string) => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);
    const replacement = `${prefix}${selected}${suffix}`;
    view.dispatch({
      changes: { from, to, insert: replacement },
      selection:
        from === to
          ? EditorSelection.cursor(from + prefix.length)
          : EditorSelection.range(
              from + prefix.length,
              from + prefix.length + selected.length
            ),
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const stripInlineStyling = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    if (from === to) return;
    const selected = view.state.sliceDoc(from, to);
    const cleaned = selected
      .replace(/<\/?(?:span|mark|u)(?:\s[^>]*)?>/gi, "")
      .replace(/^\*\*([\s\S]*)\*\*$/, "$1")
      .replace(/^~~([\s\S]*)~~$/, "$1")
      .replace(/^`([\s\S]*)`$/, "$1");
    view.dispatch({
      changes: { from, to, insert: cleaned },
      selection: EditorSelection.range(from, from + cleaned.length),
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const insertText = useCallback((text: string) => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    view.dispatch({
      changes: { from, to, insert: text },
      selection: EditorSelection.cursor(from + text.length),
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const toggleList = useCallback((ordered: boolean) => {
    const view = viewRef.current;
    if (!view) return;
    const { state } = view;
    const { from, to } = state.selection.main;
    const startLine = state.doc.lineAt(from).number;
    const endLine = state.doc.lineAt(to).number;
    const changes: { from: number; to: number; insert: string }[] = [];
    let counter = 1;

    for (let n = startLine; n <= endLine; n++) {
      const line = state.doc.line(n);
      const text = line.text;
      if (!text.trim()) continue;
      const match = ordered
        ? text.match(/^(\s*)\d+\.\s(.*)/)
        : text.match(/^(\s*)[-*+]\s(.*)/);
      if (match) {
        changes.push({
          from: line.from,
          to: line.to,
          insert: `${match[1]}${match[2]}`,
        });
      } else {
        const indent = text.match(/^(\s*)(.*)/);
        const leading = indent ? indent[1] : "";
        const body = indent ? indent[2] : text;
        const marker = ordered ? `${counter}. ` : "- ";
        changes.push({
          from: line.from,
          to: line.to,
          insert: `${leading}${marker}${body}`,
        });
        if (ordered) counter += 1;
      }
    }

    if (changes.length) {
      view.dispatch({ changes, scrollIntoView: true });
      view.focus();
    }
  }, []);

  const toggleTaskList = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;
    const { state } = view;
    const { from, to } = state.selection.main;
    const startLine = state.doc.lineAt(from).number;
    const endLine = state.doc.lineAt(to).number;
    const changes: { from: number; to: number; insert: string }[] = [];

    for (let n = startLine; n <= endLine; n++) {
      const line = state.doc.line(n);
      const text = line.text;
      if (!text.trim()) continue;
      const taskMatch = text.match(/^(\s*)([-*+])\s\[([ xX])\]\s(.*)/);
      if (taskMatch) {
        const isChecked = taskMatch[3].toLowerCase() === "x";
        changes.push({
          from: line.from,
          to: line.to,
          insert: `${taskMatch[1]}${taskMatch[2]} [${
            isChecked ? " " : "x"
          }] ${taskMatch[4]}`,
        });
      } else {
        const listMatch = text.match(/^(\s*)([-*+])\s(.*)/);
        if (listMatch) {
          changes.push({
            from: line.from,
            to: line.to,
            insert: `${listMatch[1]}${listMatch[2]} [ ] ${listMatch[3]}`,
          });
        } else {
          const indent = text.match(/^(\s*)(.*)/);
          const leading = indent ? indent[1] : "";
          const body = indent ? indent[2] : text;
          changes.push({
            from: line.from,
            to: line.to,
            insert: `${leading}- [ ] ${body}`,
          });
        }
      }
    }

    if (changes.length) {
      view.dispatch({ changes, scrollIntoView: true });
      view.focus();
    }
  }, []);

  const duplicateLine = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;
    const { state } = view;
    const { from, to } = state.selection.main;
    const startLine = state.doc.lineAt(from).number;
    const endLineObj = state.doc.lineAt(to);
    const lines: string[] = [];
    for (let n = startLine; n <= endLineObj.number; n++) {
      lines.push(state.doc.line(n).text);
    }
    view.dispatch({
      changes: {
        from: endLineObj.to,
        to: endLineObj.to,
        insert: `\n${lines.join("\n")}`,
      },
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const applyBlockquote = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);
    const replacement = selected
      .split("\n")
      .map((line) => `> ${line}`)
      .join("\n");
    view.dispatch({
      changes: { from, to, insert: replacement },
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const insertHeading = useCallback((level: number) => {
    const view = viewRef.current;
    if (!view) return;
    const { state } = view;
    const line = state.doc.lineAt(state.selection.main.from);
    const cleaned = line.text.replace(/^#+\s*/, "");
    const nextLine = `${"#".repeat(level)} ${cleaned}`;
    view.dispatch({
      changes: { from: line.from, to: line.to, insert: nextLine },
      selection: EditorSelection.cursor(line.from + nextLine.length),
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const insertTable = useCallback(
    (rows: number, cols: number) => {
      let table = "\n|";
      for (let c = 0; c < cols; c++) {
        table += ` Header ${c + 1} |`;
      }
      table += "\n|";
      for (let c = 0; c < cols; c++) {
        table += " --- |";
      }
      table += "\n";
      for (let r = 0; r < rows; r++) {
        table += "|";
        for (let c = 0; c < cols; c++) {
          table += ` Cell ${r + 1}-${c + 1} |`;
        }
        table += "\n";
      }
      insertText(table);
      setShowTableMenu(false);
    },
    [insertText]
  );

  const applyColor = useCallback(
    (color: string) => {
      applyWrap(`<span style="color: ${color}">`, "</span>");
      setSelectedTextColor(color);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("aksha_selected_text_color", color);
        } catch {
          // ignore
        }
      }
      setShowColorMenu(false);
      setRecentTextColors((prev) => {
        const next = [color, ...prev.filter((c) => c !== color)].slice(0, 6);
        saveColors("aksha_recent_text_colors", next);
        return next;
      });
    },
    [applyWrap]
  );

  const applyHighlight = useCallback(
    (color: string) => {
      applyWrap(`<mark style="background-color: ${color}">`, "</mark>");
      setSelectedHighlightColor(color);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("aksha_selected_highlight_color", color);
        } catch {
          // ignore
        }
      }
      setShowHighlightMenu(false);
      setRecentHighlightColors((prev) => {
        const next = [color, ...prev.filter((c) => c !== color)].slice(0, 6);
        saveColors("aksha_recent_highlights", next);
        return next;
      });
    },
    [applyWrap]
  );

  const saveCustomTextColor = useCallback((color: string) => {
    const normalized = color.trim();
    if (!normalized) return;
    setCustomTextColors((prev) => {
      const next = [normalized, ...prev.filter((c) => c !== normalized)].slice(
        0,
        12
      );
      saveColors("aksha_custom_text_colors", next);
      return next;
    });
  }, []);

  const removeCustomTextColor = useCallback((color: string) => {
    setCustomTextColors((prev) => {
      const next = prev.filter((c) => c !== color);
      saveColors("aksha_custom_text_colors", next);
      return next;
    });
  }, []);

  const saveCustomHighlightColor = useCallback((color: string) => {
    const normalized = color.trim();
    if (!normalized) return;
    setCustomHighlightColors((prev) => {
      const next = [normalized, ...prev.filter((c) => c !== normalized)].slice(
        0,
        12
      );
      saveColors("aksha_custom_highlight_colors", next);
      return next;
    });
  }, []);

  const removeCustomHighlightColor = useCallback((color: string) => {
    setCustomHighlightColors((prev) => {
      const next = prev.filter((c) => c !== color);
      saveColors("aksha_custom_highlight_colors", next);
      return next;
    });
  }, []);

  const applyAlignment = useCallback((align: string) => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const text = view.state.sliceDoc(from, to);
    const wrapped = `<div style="text-align: ${align}">\n\n${text}\n\n</div>`;
    view.dispatch({
      changes: { from, to, insert: wrapped },
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const applyFontSize = useCallback(
    (size: string) => {
      applyWrap(`<span style="font-size: ${size}">`, "</span>");
      setShowFontSizeMenu(false);
    },
    [applyWrap]
  );

  const applyLineSpacing = useCallback((spacing: number) => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const text = view.state.sliceDoc(from, to);
    const wrapped = `<div style="line-height: ${spacing}">\n\n${text}\n\n</div>`;
    view.dispatch({
      changes: { from, to, insert: wrapped },
      scrollIntoView: true,
    });
    view.focus();
  }, []);

  const insertDiagramSnippet = useCallback(
    (snippet: string) => {
      insertText(`\n${snippet}\n`);
    },
    [insertText]
  );

  const buildExtraFeatures = useCallback(
    (diagramsEnabled: boolean, perfMode: boolean) => {
      const codeLangs = diagramsEnabled
        ? [akshaDiagramsCodeLanguage, ...languages]
        : languages;

      const exts: Extension[] = [
        markdown({
          base: markdownLanguage,
          codeLanguages: codeLangs,
        }),
      ];

      if (!perfMode) {
        exts.push(highlightActiveLine(), highlightActiveLineGutter());
      }

      if (diagramsEnabled) {
        exts.push(
          autocompletion({
            override: [akshaDiagramsCompletionSource],
          })
        );
        if (!perfMode) {
          exts.push(linter(lintAkshaDiagramsInMarkdown, { delay: 450 }));
        }
      }

      return exts;
    },
    []
  );

  useEffect(() => {
    const host = editorHostRef.current;
    if (!host) return;

    const customShortcuts = keymap.of([
      {
        key: "Mod-b",
        run: () => {
          applyWrap("**", "**");
          return true;
        },
      },
      {
        key: "Mod-i",
        run: () => {
          applyWrap("*", "*");
          return true;
        },
      },
      {
        key: "Mod-u",
        run: () => {
          applyWrap("<u>", "</u>");
          return true;
        },
      },
      {
        key: "Mod-Shift-x",
        run: () => {
          applyWrap("~~", "~~");
          return true;
        },
      },
      {
        key: "Mod-d",
        run: () => {
          duplicateLine();
          return true;
        },
      },
      {
        key: "Mod-`",
        run: () => {
          applyWrap("`", "`");
          return true;
        },
      },
      {
        key: "Mod-Shift-k",
        run: () => {
          applyWrap("```\n", "\n```");
          return true;
        },
      },
      {
        key: "Mod-k",
        run: () => {
          applyWrap("[", "](url)");
          return true;
        },
      },
      {
        key: "Mod-Shift-i",
        run: () => {
          applyWrap("![alt text](", ")");
          return true;
        },
      },
      {
        key: "Mod-Shift-q",
        run: () => {
          applyBlockquote();
          return true;
        },
      },
      {
        key: "Mod-s",
        preventDefault: true,
        run: (view) => {
          onSaveRef.current?.(view.state.doc.toString());
          return true;
        },
      },
    ]);

    const domHandlers = EditorView.domEventHandlers({
      scroll: (_event, view) => {
        setContextMenu(null);
        if (!onScrollChangeRef.current) return;
        const scroller = view.scrollDOM;
        const max = scroller.scrollHeight - scroller.clientHeight;
        const ratio =
          max > 0 ? Math.min(Math.max(scroller.scrollTop / max, 0), 1) : 0;
        onScrollChangeRef.current(ratio);
      },
      contextmenu: (event, view) => {
        if (readOnlyRef.current) return false;
        const { from, to } = view.state.selection.main;
        if (from === to) return false;
        event.preventDefault();
        const menuWidth = 310;
        const menuHeight = 128;
        const winW = typeof window !== "undefined" ? window.innerWidth : 1024;
        const winH = typeof window !== "undefined" ? window.innerHeight : 768;
        const x = Math.min(Math.max(8, event.clientX), Math.max(8, winW - menuWidth - 8));
        const y = Math.min(
          Math.max(8, event.clientY + 8),
          Math.max(8, winH - menuHeight - 8)
        );
        setContextMenu({ x, y });
        return true;
      },
      mouseup: (event, view) => {
        if (event.button === 2) return;
        const { from, to } = view.state.selection.main;
        if (from === to) return;

        const colorMode = activeColorRef.current;
        const highlightMode = activeHighlightRef.current;
        if (!colorMode.enabled && !highlightMode.enabled) return;

        const selectedText = view.state.sliceDoc(from, to);
        if (!selectedText) return;

        let wrapped = selectedText;
        if (colorMode.enabled) {
          wrapped = `<span style="color: ${colorMode.color}">${wrapped}</span>`;
        }
        if (highlightMode.enabled) {
          wrapped = `<mark style="background-color: ${highlightMode.color}">${wrapped}</mark>`;
        }

        view.dispatch({
          changes: { from, to, insert: wrapped },
          selection: EditorSelection.cursor(from + wrapped.length),
        });
      },
    });

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const nextVal = update.state.doc.toString();
        lastEmittedValueRef.current = nextVal;
        onChangeRef.current(nextVal);

        if (onDebouncedChangeRef.current) {
          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
          }
          debounceTimerRef.current = setTimeout(() => {
            onDebouncedChangeRef.current?.(nextVal);
          }, 300);
        }
      }
    });

    const startState = EditorState.create({
      doc: value,
      extensions: [
        history(),
        indentOnInput(),
        bracketMatching(),
        search({ top: true }),
        customShortcuts,
        keymap.of([
          ...completionKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...defaultKeymap,
        ]),
        themeCompartment.current.of(
          getAkshaEditorTheme(resolvedTheme, fontSize * (currentZoom / 100))
        ),
        readOnlyCompartment.current.of([
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
        ]),
        lineNumbersCompartment.current.of(
          showLineNumbers ? lineNumbers() : []
        ),
        wrapCompartment.current.of(
          wordWrap === "off" ? [] : EditorView.lineWrapping
        ),
        placeholderCompartment.current.of(
          placeholder ? cmPlaceholder(placeholder) : []
        ),
        extraFeaturesCompartment.current.of(
          buildExtraFeatures(enableAkshaDiagrams, performanceMode)
        ),
        customExtCompartment.current.of(customExtensions),
        domHandlers,
        updateListener,
      ],
    });

    const view = new EditorView({
      state: startState,
      parent: host,
    });
    viewRef.current = view;
    lastEmittedValueRef.current = value;

    const handle: AkshaEditorInstance = {
      view,
      focus: () => view.focus(),
      getValue: () => view.state.doc.toString(),
      setValue: (next: string) => {
        const current = view.state.doc.toString();
        if (current === next) return;
        const head = Math.min(view.state.selection.main.head, next.length);
        view.dispatch({
          changes: { from: 0, to: current.length, insert: next },
          selection: EditorSelection.cursor(head),
        });
      },
      insertText,
      wrapSelection: applyWrap,
      openSearch: () => openSearchPanel(view),
    };
    onEditorReadyRef.current?.(handle);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external `value` updates without resetting cursor during fast typing
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    if (value === lastEmittedValueRef.current) return;
    const currentDoc = view.state.doc.toString();
    if (value === currentDoc) {
      lastEmittedValueRef.current = value;
      return;
    }

    const prevSel = view.state.selection.main;
    const nextAnchor = Math.min(prevSel.anchor, value.length);
    const nextHead = Math.min(prevSel.head, value.length);
    lastEmittedValueRef.current = value;
    view.dispatch({
      changes: { from: 0, to: currentDoc.length, insert: value },
      selection: EditorSelection.range(nextAnchor, nextHead),
    });
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartment.current.reconfigure(
        getAkshaEditorTheme(resolvedTheme, fontSize * (currentZoom / 100))
      ),
    });
  }, [resolvedTheme, fontSize, currentZoom]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartment.current.reconfigure([
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
      ]),
    });
  }, [readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: lineNumbersCompartment.current.reconfigure(
        showLineNumbers ? lineNumbers() : []
      ),
    });
  }, [showLineNumbers]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: wrapCompartment.current.reconfigure(
        wordWrap === "off" ? [] : EditorView.lineWrapping
      ),
    });
  }, [wordWrap]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: placeholderCompartment.current.reconfigure(
        placeholder ? cmPlaceholder(placeholder) : []
      ),
    });
  }, [placeholder]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: extraFeaturesCompartment.current.reconfigure(
        buildExtraFeatures(enableAkshaDiagrams, performanceMode)
      ),
    });
  }, [enableAkshaDiagrams, performanceMode, buildExtraFeatures]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: customExtCompartment.current.reconfigure(customExtensions),
    });
  }, [customExtensions]);

  return (
    <div
      className={`markdown-editor ${isDark ? "dark" : ""} ${className}`}
      data-theme={resolvedTheme}
      data-color-mode={resolvedTheme}
      style={{ height, display: "flex", flexDirection: "column" }}
    >
      {enableToolbar && (
        <div
          className="toolbar"
          role="toolbar"
          aria-label="Markdown formatting toolbar"
        >
          <div className="toolbar-scroll-row">
            {/* Undo / Redo */}
            {toolbarGroups.includes("undo-redo") && (
              <>
                <Button
                  onClick={() => {
                    if (viewRef.current) {
                      undo(viewRef.current);
                      viewRef.current.focus();
                    }
                  }}
                  title="Undo (Ctrl+Z)"
                  aria-label="Undo"
                >
                  <Undo2 size={15} />
                </Button>
                <Button
                  onClick={() => {
                    if (viewRef.current) {
                      redo(viewRef.current);
                      viewRef.current.focus();
                    }
                  }}
                  title="Redo (Ctrl+Y)"
                  aria-label="Redo"
                >
                  <Redo2 size={15} />
                </Button>
                <Separator />
              </>
            )}

            {/* Headings, Styled Banners & Callout Boxes */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  title="Headings, Styled Banners & Callouts"
                  aria-label="Headings"
                >
                  <Heading size={15} />
                  <ChevronDown size={12} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                theme={resolvedTheme}
                style={{ minWidth: 230, maxHeight: 380, overflowY: "auto" }}
              >
                <DropdownMenuLabel>Markdown Headings</DropdownMenuLabel>
                {[1, 2, 3, 4, 5, 6].map((level) => (
                  <DropdownMenuItem
                    key={level}
                    onSelect={() => insertHeading(level)}
                  >
                    <Type size={14} />
                    <span>Heading {level}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Styled Headers &amp; Banners</DropdownMenuLabel>
                {STYLED_HEADER_PRESETS.map((preset) => (
                  <DropdownMenuItem
                    key={preset.label}
                    onSelect={() => insertText(preset.snippet)}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: preset.swatch,
                        flexShrink: 0,
                      }}
                    />
                    <span>{preset.label}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Callout Boxes</DropdownMenuLabel>
                {CALLOUT_BOX_PRESETS.map((callout) => (
                  <DropdownMenuItem
                    key={callout.label}
                    onSelect={() => insertText(callout.snippet)}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: callout.swatch,
                        flexShrink: 0,
                      }}
                    />
                    <span>{callout.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Separator />

            {/* Formatting */}
            {toolbarGroups.includes("formatting") && (
              <>
                <Button
                  onClick={() => applyWrap("**", "**")}
                  title="Bold (Ctrl+B)"
                  aria-label="Bold"
                >
                  <Bold size={15} />
                </Button>
                <Button
                  onClick={() => applyWrap("*", "*")}
                  title="Italic (Ctrl+I)"
                  aria-label="Italic"
                >
                  <Italic size={15} />
                </Button>
                <Button
                  onClick={() => applyWrap("<u>", "</u>")}
                  title="Underline (Ctrl+U)"
                  aria-label="Underline"
                >
                  <Underline size={15} />
                </Button>
                <Button
                  onClick={() => applyWrap("~~", "~~")}
                  title="Strikethrough (Ctrl+Shift+X)"
                  aria-label="Strikethrough"
                >
                  <Strikethrough size={15} />
                </Button>
                <Button
                  onClick={() => applyWrap("`", "`")}
                  title="Inline Code (Ctrl+`)"
                  aria-label="Inline Code"
                >
                  <Code size={15} />
                </Button>
                <Button
                  onClick={() => applyWrap("```\n", "\n```")}
                  title="Code Block (Ctrl+Shift+K)"
                  aria-label="Code Block"
                >
                  <Code2 size={15} />
                </Button>
                <Separator />
              </>
            )}

            {/* Insert */}
            {toolbarGroups.includes("insert") && (
              <>
                <Button
                  onClick={() => applyWrap("[", "](url)")}
                  title="Insert Link (Ctrl+K)"
                  aria-label="Insert Link"
                >
                  <LinkIcon size={15} />
                </Button>
                <Button
                  onClick={() => applyWrap("![alt text](", ")")}
                  title="Insert Image (Ctrl+Shift+I)"
                  aria-label="Insert Image"
                >
                  <ImageIcon size={15} />
                </Button>

                {/* Table & Styled HTML Tables Popover */}
                <Popover open={showTableMenu} onOpenChange={setShowTableMenu}>
                  <PopoverTrigger asChild>
                    <Button
                      active={showTableMenu}
                      title="Insert Markdown or Styled HTML Table"
                      aria-label="Insert Table"
                    >
                      <Table size={15} />
                      <ChevronDown size={12} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent theme={resolvedTheme} style={{ width: 236 }}>
                    <div
                      style={{
                        marginBottom: 8,
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        color: "var(--aksha-muted-fg)",
                      }}
                    >
                      Markdown Table (Rows × Cols)
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(5, 1fr)",
                        gap: 4,
                      }}
                    >
                      {[2, 3, 4, 5, 6].map((rows) =>
                        [2, 3, 4, 5, 6].map((cols) => (
                          <Button
                            key={`${rows}x${cols}`}
                            variant="outline"
                            size="sm"
                            onClick={() => insertTable(rows, cols)}
                            style={{
                              padding: "4px 2px",
                              fontSize: 11,
                              height: 26,
                            }}
                            title={`${rows}x${cols} table`}
                          >
                            {rows}×{cols}
                          </Button>
                        ))
                      )}
                    </div>

                    <div
                      style={{
                        marginTop: 10,
                        paddingTop: 10,
                        borderTop: "1px solid var(--aksha-border)",
                      }}
                    >
                      <div
                        style={{
                          marginBottom: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                          color: "var(--aksha-muted-fg)",
                        }}
                      >
                        Styled HTML Tables
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                        }}
                      >
                        {STYLED_TABLE_PRESETS.map((tbl) => (
                          <button
                            key={tbl.label}
                            type="button"
                            className="aksha-dropdown-item"
                            style={{
                              border: "1px solid var(--aksha-border)",
                              background: "transparent",
                              width: "100%",
                            }}
                            onClick={() => {
                              insertText(tbl.snippet);
                              setShowTableMenu(false);
                            }}
                          >
                            <span
                              style={{
                                width: 10,
                                height: 10,
                                borderRadius: 3,
                                background: tbl.swatch,
                                flexShrink: 0,
                              }}
                            />
                            <span style={{ fontSize: 12 }}>{tbl.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>

                <Button
                  onClick={applyBlockquote}
                  title="Blockquote (Ctrl+Shift+Q)"
                  aria-label="Blockquote"
                >
                  <Quote size={15} />
                </Button>
                <Separator />
              </>
            )}

            {/* Aksha Diagrams Visual Gallery */}
            {enableAkshaDiagrams &&
              (toolbarGroups.includes("diagrams") ||
                toolbarGroups.includes("insert")) && (
                <>
                  <DiagramGalleryPopover
                    theme={resolvedTheme}
                    onSelectTemplate={insertDiagramSnippet}
                  />
                  <Separator />
                </>
              )}

            {/* Text Color Popover with react-colorful + Saved Custom Colors */}
            <Popover open={showColorMenu} onOpenChange={setShowColorMenu}>
              <PopoverTrigger asChild>
                <Button
                  active={showColorMenu || isActiveColorSelection}
                  title={
                    isActiveColorSelection
                      ? `Text Color (Active selection mode ON: ${selectedTextColor})`
                      : "Text Color"
                  }
                  aria-label="Text Color"
                >
                  <Palette size={15} />
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "9999px",
                      background: selectedTextColor,
                      border: "1px solid var(--aksha-border)",
                    }}
                  />
                  <ChevronDown size={12} />
                </Button>
              </PopoverTrigger>
              <PopoverContent theme={resolvedTheme} style={{ width: 256 }}>
                <div className="aksha-color-picker-wrap">
                  <HexColorPicker
                    color={selectedTextColor}
                    onChange={(v) => {
                      setSelectedTextColor(v);
                      if (typeof window !== "undefined") {
                        try {
                          localStorage.setItem("aksha_selected_text_color", v);
                        } catch {
                          // ignore
                        }
                      }
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginTop: 8,
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: selectedTextColor,
                      border: "1px solid var(--aksha-border)",
                      flexShrink: 0,
                    }}
                  />
                  <HexColorInput
                    prefixed
                    color={selectedTextColor}
                    onChange={setSelectedTextColor}
                    className="aksha-input"
                    style={{ width: 86, height: 28, fontSize: 12 }}
                    aria-label="Custom text hex color"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => saveCustomTextColor(selectedTextColor)}
                    title="Save custom color locally"
                    style={{ height: 28, padding: "0 8px" }}
                  >
                    <Plus size={13} />
                    <span>Save</span>
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => applyColor(selectedTextColor)}
                    style={{ height: 28, padding: "0 10px" }}
                  >
                    Apply
                  </Button>
                </div>

                {customTextColors.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div className="aksha-color-section-title">Saved Custom</div>
                    <div className="aksha-swatch-grid">
                      {customTextColors.map((color) => (
                        <div key={color} className="aksha-saved-swatch-wrap">
                          <button
                            type="button"
                            onClick={() => applyColor(color)}
                            title={`Apply ${color}`}
                            className="aksha-swatch-btn"
                            style={{ background: color }}
                          />
                          <button
                            type="button"
                            onClick={() => removeCustomTextColor(color)}
                            title={`Remove ${color}`}
                            className="aksha-swatch-remove"
                            aria-label={`Remove saved color ${color}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recentTextColors.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div className="aksha-color-section-title">Recent</div>
                    <div className="aksha-swatch-grid">
                      {recentTextColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => applyColor(color)}
                          title={color}
                          className="aksha-swatch-btn"
                          style={{ background: color }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 8 }}>
                  <div className="aksha-color-section-title">Presets</div>
                  <div className="aksha-swatch-grid">
                    {TEXT_COLOR_PRESETS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => applyColor(color)}
                        className="aksha-swatch-btn"
                        style={{ background: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: "1px solid var(--aksha-border)",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 12,
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                  >
                    <Checkbox
                      checked={isActiveColorSelection}
                      onCheckedChange={(checked) =>
                        setIsActiveColorSelection(checked === true)
                      }
                      aria-label="Active text color selection mode"
                    />
                    <span>Active selection mode</span>
                  </label>
                </div>
              </PopoverContent>
            </Popover>

            {/* Highlight Popover with react-colorful + Saved Custom Colors */}
            <Popover
              open={showHighlightMenu}
              onOpenChange={setShowHighlightMenu}
            >
              <PopoverTrigger asChild>
                <Button
                  active={showHighlightMenu || isActiveHighlightSelection}
                  title={
                    isActiveHighlightSelection
                      ? `Highlight (Active selection mode ON: ${selectedHighlightColor})`
                      : "Highlight Text"
                  }
                  aria-label="Highlight Text"
                >
                  <Highlighter size={15} />
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "9999px",
                      background: selectedHighlightColor,
                      border: "1px solid var(--aksha-border)",
                    }}
                  />
                  <ChevronDown size={12} />
                </Button>
              </PopoverTrigger>
              <PopoverContent theme={resolvedTheme} style={{ width: 256 }}>
                <div className="aksha-color-picker-wrap">
                  <HexColorPicker
                    color={selectedHighlightColor}
                    onChange={(v) => {
                      setSelectedHighlightColor(v);
                      if (typeof window !== "undefined") {
                        try {
                          localStorage.setItem(
                            "aksha_selected_highlight_color",
                            v
                          );
                        } catch {
                          // ignore
                        }
                      }
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginTop: 8,
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: selectedHighlightColor,
                      border: "1px solid var(--aksha-border)",
                      flexShrink: 0,
                    }}
                  />
                  <HexColorInput
                    prefixed
                    color={selectedHighlightColor}
                    onChange={setSelectedHighlightColor}
                    className="aksha-input"
                    style={{ width: 86, height: 28, fontSize: 12 }}
                    aria-label="Custom highlight hex color"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      saveCustomHighlightColor(selectedHighlightColor)
                    }
                    title="Save custom highlight locally"
                    style={{ height: 28, padding: "0 8px" }}
                  >
                    <Plus size={13} />
                    <span>Save</span>
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => applyHighlight(selectedHighlightColor)}
                    style={{ height: 28, padding: "0 10px" }}
                  >
                    Apply
                  </Button>
                </div>

                {customHighlightColors.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div className="aksha-color-section-title">Saved Custom</div>
                    <div className="aksha-swatch-grid">
                      {customHighlightColors.map((color) => (
                        <div key={color} className="aksha-saved-swatch-wrap">
                          <button
                            type="button"
                            onClick={() => applyHighlight(color)}
                            title={`Apply ${color}`}
                            className="aksha-swatch-btn"
                            style={{ background: color }}
                          />
                          <button
                            type="button"
                            onClick={() => removeCustomHighlightColor(color)}
                            title={`Remove ${color}`}
                            className="aksha-swatch-remove"
                            aria-label={`Remove saved highlight ${color}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recentHighlightColors.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div className="aksha-color-section-title">Recent</div>
                    <div className="aksha-swatch-grid">
                      {recentHighlightColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => applyHighlight(color)}
                          title={color}
                          className="aksha-swatch-btn"
                          style={{ background: color }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 8 }}>
                  <div className="aksha-color-section-title">Presets</div>
                  <div className="aksha-swatch-grid">
                    {HIGHLIGHT_COLOR_PRESETS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => applyHighlight(color)}
                        className="aksha-swatch-btn"
                        style={{ background: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: "1px solid var(--aksha-border)",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 12,
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                  >
                    <Checkbox
                      checked={isActiveHighlightSelection}
                      onCheckedChange={(checked) =>
                        setIsActiveHighlightSelection(checked === true)
                      }
                      aria-label="Active highlight selection mode"
                    />
                    <span>Active selection mode</span>
                  </label>
                </div>
              </PopoverContent>
            </Popover>

            <Separator />

            {/* Alignment */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button title="Text Alignment" aria-label="Text Alignment">
                  <AlignLeft size={15} />
                  <ChevronDown size={12} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent theme={resolvedTheme}>
                <DropdownMenuItem onSelect={() => applyAlignment("left")}>
                  <AlignLeft size={14} />
                  <span>Align Left</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => applyAlignment("center")}>
                  <AlignCenter size={14} />
                  <span>Align Center</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => applyAlignment("right")}>
                  <AlignRight size={14} />
                  <span>Align Right</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Lists */}
            {toolbarGroups.includes("lists") && (
              <>
                <Button
                  onClick={() => toggleList(false)}
                  title="Bullet List"
                  aria-label="Bullet List"
                >
                  <List size={15} />
                </Button>
                <Button
                  onClick={() => toggleList(true)}
                  title="Numbered List"
                  aria-label="Numbered List"
                >
                  <ListOrdered size={15} />
                </Button>
                <Button
                  onClick={toggleTaskList}
                  title="Task List (Checklist)"
                  aria-label="Task List"
                >
                  <CheckSquare size={15} />
                </Button>
                <Button
                  onClick={() => {
                    if (viewRef.current) {
                      indentMore(viewRef.current);
                      viewRef.current.focus();
                    }
                  }}
                  title="Indent (Tab)"
                  aria-label="Indent"
                >
                  <Indent size={15} />
                </Button>
                <Button
                  onClick={() => {
                    if (viewRef.current) {
                      indentLess(viewRef.current);
                      viewRef.current.focus();
                    }
                  }}
                  title="Unindent (Shift+Tab)"
                  aria-label="Unindent"
                >
                  <Outdent size={15} />
                </Button>
                <Separator />
              </>
            )}

            {/* Emoji Picker */}
            <Popover open={showEmojiMenu} onOpenChange={setShowEmojiMenu}>
              <PopoverTrigger asChild>
                <Button
                  active={showEmojiMenu}
                  title="Insert Emoji"
                  aria-label="Insert Emoji"
                >
                  <Smile size={15} />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                theme={resolvedTheme}
                align="end"
                style={{ width: 280 }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: "var(--aksha-muted-fg)",
                    }}
                  >
                    Insert Emoji
                  </span>
                  <Button
                    size="icon"
                    style={{ width: 22, height: 22, minWidth: 22 }}
                    onClick={() => setShowEmojiMenu(false)}
                    aria-label="Close emoji picker"
                  >
                    <X size={13} />
                  </Button>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(8, 1fr)",
                    gap: 4,
                  }}
                >
                  {EMOJI_LIST.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => insertText(emoji)}
                      style={{
                        padding: 4,
                        fontSize: 17,
                        border: "none",
                        background: "transparent",
                        borderRadius: 6,
                        cursor: "pointer",
                      }}
                      title={emoji}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            {/* Font Size Popover */}
            <Popover
              open={showFontSizeMenu}
              onOpenChange={setShowFontSizeMenu}
            >
              <PopoverTrigger asChild>
                <Button
                  active={showFontSizeMenu}
                  title="Text Font Size"
                  aria-label="Font Size"
                >
                  <ALargeSmall size={15} />
                  <ChevronDown size={12} />
                </Button>
              </PopoverTrigger>
              <PopoverContent theme={resolvedTheme} style={{ width: 190 }}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                  }}
                >
                  {FONT_SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className="aksha-dropdown-item"
                      style={{ border: "none", background: "transparent" }}
                      onClick={() => applyFontSize(size)}
                    >
                      <span style={{ fontSize: size, lineHeight: 1 }}>Aa</span>
                      <span style={{ marginLeft: "auto" }}>{size}</span>
                    </button>
                  ))}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    marginTop: 8,
                    paddingTop: 8,
                    borderTop: "1px solid var(--aksha-border)",
                  }}
                >
                  <Input
                    type="number"
                    value={customFontSize}
                    onChange={(e) => setCustomFontSize(e.target.value)}
                    placeholder="px"
                    style={{ width: 76 }}
                  />
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      const raw = customFontSize.trim();
                      if (!raw) return;
                      applyFontSize(/^\d+$/.test(raw) ? `${raw}px` : raw);
                      setCustomFontSize("");
                    }}
                  >
                    Apply
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            {/* Line Spacing */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button title="Line Spacing" aria-label="Line Spacing">
                  <ArrowUpDown size={15} />
                  <ChevronDown size={12} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent theme={resolvedTheme}>
                <DropdownMenuLabel>Line Spacing</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {LINE_SPACINGS.map((spacing) => (
                  <DropdownMenuItem
                    key={spacing}
                    onSelect={() => applyLineSpacing(spacing)}
                  >
                    <span>{spacing}×</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Duplicate & Zoom */}
            <Button
              onClick={duplicateLine}
              title="Duplicate Line (Ctrl+D)"
              aria-label="Duplicate Line"
            >
              <Copy size={15} />
            </Button>

            <Separator />

            <Button
              onClick={() => setCurrentZoom((p) => Math.max(p - 10, 60))}
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut size={15} />
            </Button>
            <Button
              size="sm"
              onClick={() => setCurrentZoom(100)}
              title="Reset Zoom"
              style={{ minWidth: 46, padding: "0 6px" }}
            >
              {currentZoom}%
            </Button>
            <Button
              onClick={() => setCurrentZoom((p) => Math.min(p + 10, 200))}
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn size={15} />
            </Button>

            <Separator />

            {/* Find & Guide */}
            <Button
              onClick={() => {
                if (viewRef.current) {
                  openSearchPanel(viewRef.current);
                }
              }}
              title="Find & Replace (Ctrl+F)"
              aria-label="Find and Replace"
            >
              <Search size={15} />
            </Button>
            <Button
              onClick={() =>
                window.open("https://www.markdownguide.org/", "_blank")
              }
              title="Markdown Guide"
              aria-label="Markdown Guide"
            >
              <HelpCircle size={15} />
            </Button>
          </div>
        </div>
      )}

      {/* Editor Host */}
      <div className="editor-shell">
        <div
          ref={editorHostRef}
          className="aksha-cm-wrapper"
          data-testid="codemirror-editor"
        />
      </div>

      {/* Right-Click Floating Selection Toolbar */}
      {contextMenu && (
        <div
          data-aksha-context-toolbar="true"
          className={`aksha-context-toolbar ${isDark ? "dark" : ""}`}
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
          }}
          role="toolbar"
          aria-label="Selection formatting toolbar"
        >
          <div className="aksha-context-row">
            <Button
              size="icon"
              title="Bold"
              aria-label="Context Bold"
              onClick={() => {
                applyWrap("**", "**");
                setContextMenu(null);
              }}
            >
              <Bold size={14} />
            </Button>
            <Button
              size="icon"
              title="Italic"
              aria-label="Context Italic"
              onClick={() => {
                applyWrap("*", "*");
                setContextMenu(null);
              }}
            >
              <Italic size={14} />
            </Button>
            <Button
              size="icon"
              title="Underline"
              aria-label="Context Underline"
              onClick={() => {
                applyWrap("<u>", "</u>");
                setContextMenu(null);
              }}
            >
              <Underline size={14} />
            </Button>
            <Button
              size="icon"
              title="Strikethrough"
              aria-label="Context Strikethrough"
              onClick={() => {
                applyWrap("~~", "~~");
                setContextMenu(null);
              }}
            >
              <Strikethrough size={14} />
            </Button>
            <Button
              size="icon"
              title="Inline Code"
              aria-label="Context Inline Code"
              onClick={() => {
                applyWrap("`", "`");
                setContextMenu(null);
              }}
            >
              <Code size={14} />
            </Button>
            <Button
              size="icon"
              title="Wrap as Link"
              aria-label="Context Link"
              onClick={() => {
                applyWrap("[", "](url)");
                setContextMenu(null);
              }}
            >
              <LinkIcon size={14} />
            </Button>
            <Button
              size="icon"
              title="Clear Inline Formatting"
              aria-label="Clear Formatting"
              onClick={() => {
                stripInlineStyling();
                setContextMenu(null);
              }}
            >
              <Eraser size={14} />
            </Button>
          </div>

          <div className="aksha-context-row aksha-context-colors">
            <span className="aksha-context-label">
              <Highlighter size={12} />
            </span>
            {QUICK_CONTEXT_HIGHLIGHTS.map((c) => (
              <button
                key={c}
                type="button"
                className="aksha-context-dot"
                style={{ background: c }}
                title={`Highlight ${c}`}
                onClick={() => {
                  applyHighlight(c);
                  setContextMenu(null);
                }}
              />
            ))}
            <Separator style={{ height: 14, margin: "0 2px" }} />
            <span className="aksha-context-label">
              <Palette size={12} />
            </span>
            {QUICK_CONTEXT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className="aksha-context-dot"
                style={{ background: c }}
                title={`Text color ${c}`}
                onClick={() => {
                  applyColor(c);
                  setContextMenu(null);
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="status-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>{value.length.toLocaleString()} chars</span>
          {(isActiveColorSelection || isActiveHighlightSelection) && (
            <span
              style={{
                fontSize: 11,
                padding: "1px 6px",
                borderRadius: 9999,
                background: "var(--editor-accent-soft)",
                color: "var(--aksha-primary)",
                fontWeight: 500,
              }}
            >
              Active Selection ON
            </span>
          )}
          {performanceMode && <span>⚡ Performance mode</span>}
        </div>

        <a
          href="https://akashhalder.in"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: "12px",
            color: "var(--aksha-muted-fg)",
            textDecoration: "none",
            padding: "2px 6px",
            borderRadius: "4px",
            whiteSpace: "nowrap",
            fontWeight: 500,
          }}
        >
          <span>Aksha MD Editor</span> -{" "}
          <span style={{ color: "var(--aksha-primary)", fontWeight: 600 }}>
            Akash Halder Technologia
          </span>
        </a>
      </div>
    </div>
  );
});
