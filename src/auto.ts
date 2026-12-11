import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MarkdownEditor } from "./components/MarkdownEditor";
import { Preview } from "./components/Preview";
import { Editor } from "./components/Editor";
import { EditorTabs } from "./components/EditorTabs";
import type {
  AkshaDiagramTheme,
  MarkdownEditorProps,
  PreviewProps,
  ThemeMode,
  ViewMode,
} from "./types";

export { MarkdownEditor, Editor, Preview, EditorTabs };
export type {
  MarkdownEditorProps,
  PreviewProps,
  ThemeMode,
  ViewMode,
  AkshaDiagramTheme,
};

export interface MountedWidget<P> {
  update: (nextProps: Partial<P>) => void;
  unmount: () => void;
}

const mountedRoots = new WeakMap<HTMLElement, Root>();

function resolveTarget(target: string | HTMLElement): HTMLElement | null {
  if (typeof document === "undefined") return null;
  if (typeof target === "string") {
    return document.querySelector<HTMLElement>(target);
  }
  return target instanceof HTMLElement ? target : null;
}

/**
 * Mount a full interactive MarkdownEditor into a DOM element or CSS selector.
 */
export function mountEditor(
  target: string | HTMLElement,
  props: MarkdownEditorProps = {}
): MountedWidget<MarkdownEditorProps> | null {
  const el = resolveTarget(target);
  if (!el) return null;

  let currentProps: MarkdownEditorProps = { ...props };
  let root = mountedRoots.get(el);
  if (!root) {
    root = createRoot(el);
    mountedRoots.set(el, root);
  }

  const render = () => {
    root!.render(createElement(MarkdownEditor, currentProps));
  };
  render();

  return {
    update(nextProps) {
      currentProps = { ...currentProps, ...nextProps };
      render();
    },
    unmount() {
      root?.unmount();
      mountedRoots.delete(el);
    },
  };
}

/**
 * Mount a standalone Markdown Preview into a DOM element or CSS selector.
 */
export function mountPreview(
  target: string | HTMLElement,
  props: PreviewProps
): MountedWidget<PreviewProps> | null {
  const el = resolveTarget(target);
  if (!el) return null;

  let currentProps: PreviewProps = { ...props };
  let root = mountedRoots.get(el);
  if (!root) {
    root = createRoot(el);
    mountedRoots.set(el, root);
  }

  const render = () => {
    root!.render(createElement(Preview, currentProps));
  };
  render();

  return {
    update(nextProps) {
      currentProps = { ...currentProps, ...nextProps };
      render();
    },
    unmount() {
      root?.unmount();
      mountedRoots.delete(el);
    },
  };
}

function extractInitialContent(el: HTMLElement): string | undefined {
  const attr = el.getAttribute("data-value");
  if (attr !== null) return attr;

  const scriptEl = el.querySelector<HTMLScriptElement>(
    'script[type="text/markdown"], textarea'
  );
  if (scriptEl) {
    return scriptEl instanceof HTMLTextAreaElement
      ? scriptEl.value
      : scriptEl.textContent || "";
  }

  const rawText = el.textContent?.trim();
  return rawText ? el.textContent || undefined : undefined;
}

/**
 * Auto-mounts all `[data-aksha-editor]` and `[data-aksha-preview]` elements in the DOM.
 */
export function renderAll(rootEl: Document | HTMLElement = document): void {
  if (typeof document === "undefined") return;

  const editors = Array.from(
    rootEl.querySelectorAll<HTMLElement>("[data-aksha-editor]")
  );
  for (const el of editors) {
    if (el.getAttribute("data-aksha-mounted") === "true") continue;
    el.setAttribute("data-aksha-mounted", "true");

    const initialValue = extractInitialContent(el);
    const theme = (el.getAttribute("data-theme") as ThemeMode) || "auto";
    const height = el.getAttribute("data-height") || "600px";
    const defaultViewMode =
      (el.getAttribute("data-view-mode") as ViewMode) || "split";
    const placeholder = el.getAttribute("data-placeholder") || undefined;
    const enableAkshaDiagrams =
      el.getAttribute("data-diagrams") !== "false";
    const akshaDiagramsTheme =
      (el.getAttribute("data-diagrams-theme") as AkshaDiagramTheme) || "auto";

    mountEditor(el, {
      defaultValue: initialValue,
      theme,
      height,
      defaultViewMode,
      placeholder,
      enableAkshaDiagrams,
      akshaDiagramsTheme,
    });
  }

  const previews = Array.from(
    rootEl.querySelectorAll<HTMLElement>("[data-aksha-preview]")
  );
  for (const el of previews) {
    if (el.getAttribute("data-aksha-mounted") === "true") continue;
    el.setAttribute("data-aksha-mounted", "true");

    const content = extractInitialContent(el) || "";
    const theme = (el.getAttribute("data-theme") as ThemeMode) || "auto";
    const enableAkshaDiagrams =
      el.getAttribute("data-diagrams") !== "false";
    const akshaDiagramsTheme =
      (el.getAttribute("data-diagrams-theme") as AkshaDiagramTheme) || "auto";

    mountPreview(el, {
      content,
      theme,
      enableAkshaDiagrams,
      akshaDiagramsTheme,
    });
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const autoStart = () => renderAll(document);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoStart, { once: true });
  } else {
    queueMicrotask(autoStart);
  }
}
