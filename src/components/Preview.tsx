import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";
import { renderDiagram } from "aksha-diagrams/language";
import { X } from "lucide-react";
import type { PreviewProps } from "../types";
import { Button } from "./ui/button";
import "katex/dist/katex.css";
import "aksha-diagrams/styles.css";
import "../../styles.css";

const Skeleton = ({
  className = "",
  style = {},
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <div
    className={className}
    style={{
      backgroundColor: "rgba(156, 163, 175, 0.2)",
      borderRadius: "6px",
      animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      ...style,
    }}
  />
);

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hasExplicitAdTheme(source: string, meta?: string | null): boolean {
  if (meta && /\btheme\s*=/.test(meta)) return true;
  return /^\s*theme\s*[:\s]/m.test(source);
}

/**
 * Ensures standalone single-line `$$...$$` display math blocks outside fenced
 * code blocks are parsed by `remark-math` as centered display math (`katex-display`)
 * while leaving inline `$...$` expressions untouched.
 */
function normalizeDisplayMath(markdown: string): string {
  const lines = markdown.split("\n");
  let inFence = false;
  let fenceChar = "";

  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
      } else if (marker === fenceChar && /^(`{3,}|~{3,})\s*$/.test(trimmed)) {
        inFence = false;
        fenceChar = "";
      }
      out.push(line);
      continue;
    }

    if (!inFence) {
      const singleLineDisplay = trimmed.match(/^\$\$(.+)\$\$$/);
      if (singleLineDisplay && singleLineDisplay[1].trim().length > 0) {
        out.push("$$");
        out.push(singleLineDisplay[1].trim());
        out.push("$$");
        continue;
      }
    }

    out.push(line);
  }
  return out.join("\n");
}

/**
 * **Preview component** that renders markdown content as HTML with
 * instant bundled syntax highlighting, KaTeX math, Aksha Diagrams (`ad`),
 * Mermaid diagrams, Apache ECharts, interactive checklists, and TOC sidebar.
 */
export const Preview = memo(function Preview({
  content,
  theme = "auto",
  className = "",
  onScrollContainerRef,
  showSidebar = false,
  onToggleSidebar,
  onContentChange,
  enableAkshaDiagrams = true,
  akshaDiagramsTheme = "auto",
}: PreviewProps) {
  const [html, setHtml] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const chartsRef = useRef<any[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const [headings, setHeadings] = useState<
    Array<{ id: string; text: string; level: number }>
  >([]);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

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

  useEffect(() => {
    const controller = new AbortController();

    const render = async () => {
      if (!content || (typeof content === "string" && !content.trim())) {
        setHtml("");
        setIsProcessing(false);
        return;
      }

      setIsProcessing(true);

      try {
        const defaultAdTheme =
          akshaDiagramsTheme === "auto" ? resolvedTheme : akshaDiagramsTheme;

        const remarkAkshaDiagramsPlugin = () => async (tree: any) => {
          if (!enableAkshaDiagrams) return;

          const nodes: Array<{ node: any; index: number; parent: any }> = [];
          const collect = (node: any, index?: number, parent?: any) => {
            if (!node) return;
            if (
              node.type === "code" &&
              parent &&
              typeof index === "number" &&
              typeof node.lang === "string" &&
              ["ad", "aksha-diagram", "aksha-diagrams"].includes(
                node.lang.toLowerCase()
              )
            ) {
              nodes.push({ node, index, parent });
            }
            if (Array.isArray(node.children)) {
              node.children.forEach((child: any, i: number) =>
                collect(child, i, node)
              );
            }
          };
          collect(tree);

          await Promise.all(
            nodes.map(async ({ node, index, parent }) => {
              const meta = typeof node.meta === "string" ? node.meta : "";
              try {
                const useDefaultTheme = !hasExplicitAdTheme(node.value, meta);
                const result = await renderDiagram(
                  node.value,
                  useDefaultTheme ? { theme: defaultAdTheme } : {},
                  meta
                );
                parent.children[index] = {
                  type: "html",
                  value: result.html,
                };
              } catch (err) {
                const msg = err instanceof Error ? err.message : String(err);
                parent.children[index] = {
                  type: "html",
                  value: `<figure class="ad-figure ad-align-center ad-error">Aksha Diagram error: ${escapeHtmlText(
                    msg
                  )}</figure>`,
                };
              }
            })
          );
        };

        const rehypeMermaidEcharts = () => (tree: any) => {
          const visit = (node: any, index?: number, parent?: any) => {
            if (!node) return;
            if (Array.isArray(node.children)) {
              node.children.forEach((child: any, i: number) =>
                visit(child, i, node)
              );
            }
            if (node.type === "element" && node.tagName === "pre") {
              const codeEl = Array.isArray(node.children)
                ? node.children.find(
                    (c: any) => c.type === "element" && c.tagName === "code"
                  )
                : null;
              if (!codeEl) return;
              const classNames = codeEl.properties?.className || [];
              const langClass = Array.isArray(classNames)
                ? classNames.find(
                    (x: string) =>
                      typeof x === "string" && x.startsWith("language-")
                  )
                : "";
              const lang = langClass ? langClass.replace("language-", "") : "";
              const getText = (n: any): string => {
                if (!n) return "";
                if (typeof n.value === "string") return n.value;
                if (Array.isArray(n.children))
                  return n.children.map(getText).join("");
                return "";
              };
              const raw = getText(codeEl);
              if (lang === "mermaid") {
                const div = {
                  type: "element",
                  tagName: "div",
                  properties: { className: ["mermaid"] },
                  children: [{ type: "text", value: raw }],
                };
                if (parent && typeof index === "number") {
                  parent.children[index] = div;
                }
              } else if (lang === "echarts") {
                const id = `echarts-${Math.random().toString(36).slice(2)}`;
                const div = {
                  type: "element",
                  tagName: "div",
                  properties: {
                    id,
                    className: ["aksha-echarts"],
                    "data-options-encoded": encodeURIComponent(raw),
                    style: "width:100%;height:300px",
                  },
                  children: [],
                };
                if (parent && typeof index === "number") {
                  parent.children[index] = div;
                }
              }
            }
          };
          visit(tree);
        };

        const rehypeMacFigure = () => (tree: any) => {
          const visit = (node: any, index?: number, parent?: any) => {
            if (!node) return;
            if (Array.isArray(node.children)) {
              node.children.forEach((child: any, i: number) =>
                visit(child, i, node)
              );
            }
            if (node.type === "element" && node.tagName === "pre") {
              const codeEl = Array.isArray(node.children)
                ? node.children.find(
                    (c: any) => c.type === "element" && c.tagName === "code"
                  )
                : null;
              let lang = "";
              const cls = codeEl?.properties?.className;
              if (Array.isArray(cls)) {
                const found = cls.find(
                  (x: string) =>
                    typeof x === "string" && x.startsWith("language-")
                );
                if (found) lang = found.replace("language-", "");
              }
              const figure: any = {
                type: "element",
                tagName: "figure",
                properties: { "data-rehype-pretty-code-figure": "" },
                children: [],
              };
              if (lang) {
                figure.children.push({
                  type: "element",
                  tagName: "div",
                  properties: { "data-rehype-pretty-code-title": "" },
                  children: [{ type: "text", value: lang }],
                });
              }
              figure.children.push(node);
              if (parent && typeof index === "number") {
                parent.children[index] = figure;
              }
            }
            if (node.type === "element" && node.tagName === "table") {
              if (
                parent &&
                typeof index === "number" &&
                !(
                  parent.type === "element" &&
                  parent.tagName === "div" &&
                  Array.isArray(parent.properties?.className) &&
                  parent.properties.className.includes("aksha-table-wrap")
                )
              ) {
                parent.children[index] = {
                  type: "element",
                  tagName: "div",
                  properties: { className: ["aksha-table-wrap"] },
                  children: [node],
                };
              }
            }
          };
          visit(tree);
        };

        const normalizedContent = normalizeDisplayMath(content);

        const file = await unified()
          .use(remarkParse)
          .use(remarkGfm)
          .use(remarkMath)
          .use(remarkAkshaDiagramsPlugin)
          .use(remarkRehype, { allowDangerousHtml: true })
          .use(rehypeMermaidEcharts)
          .use(rehypeKatex)
          .use(rehypeHighlight)
          .use(rehypeMacFigure)
          .use(rehypeStringify, { allowDangerousHtml: true })
          .process(normalizedContent);

        if (!controller.signal.aborted) {
          setHtml(String(file));
          setIsProcessing(false);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setHtml(
            `<div style="color:#ef4444;padding:12px;border:1px solid #fecdd3;border-radius:8px;background:#fef2f2;">Preview rendering error: ${escapeHtmlText(
              String(error)
            )}</div>`
          );
          setIsProcessing(false);
        }
      }
    };

    const timer = setTimeout(() => {
      render();
    }, 80);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [content, resolvedTheme, enableAkshaDiagrams, akshaDiagramsTheme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Extract headings for Table of Contents
  useEffect(() => {
    if (!html || !containerRef.current) {
      setHeadings([]);
      return;
    }

    const headingElements = containerRef.current.querySelectorAll(
      "h1, h2, h3, h4, h5, h6"
    );
    const extracted: Array<{ id: string; text: string; level: number }> = [];

    headingElements.forEach((el, idx) => {
      const level = parseInt(el.tagName.charAt(1), 10);
      const text = el.textContent || "";
      let id = el.id;
      if (!id) {
        id = `heading-${idx}-${text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")}`;
        el.id = id;
      }
      extracted.push({ id, text, level });
    });

    setHeadings(extracted);
  }, [html]);

  // Interactive task-list checkbox toggling
  useEffect(() => {
    if (!html || !containerRef.current || !onContentChange) return;

    const container = containerRef.current;
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');

    const handleCheckboxChange = (e: Event) => {
      const checkbox = e.target as HTMLInputElement;
      const listItem = checkbox.closest("li");
      if (!listItem) return;

      const checkboxText = Array.from(listItem.childNodes)
        .filter((node) => {
          if (node.nodeType === Node.TEXT_NODE) return true;
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as HTMLElement;
            return el.tagName !== "UL" && el.tagName !== "OL";
          }
          return false;
        })
        .map((node) => node.textContent?.trim() || "")
        .join(" ")
        .trim();

      const lines = content.split("\n");
      let foundIndex = -1;

      for (let i = 0; i < lines.length; i++) {
        const taskMatch = lines[i].match(/^(\s*)([-*+])\s\[([ xX])\]\s(.+)$/);
        if (taskMatch) {
          const lineText = taskMatch[4].trim();
          const lineWords = lineText
            .toLowerCase()
            .split(/\s+/)
            .slice(0, 3)
            .join(" ");
          const checkboxWords = checkboxText
            .toLowerCase()
            .split(/\s+/)
            .slice(0, 3)
            .join(" ");

          if (
            lineText.toLowerCase() === checkboxText.toLowerCase() ||
            lineWords === checkboxWords ||
            checkboxText
              .toLowerCase()
              .startsWith(lineText.toLowerCase().substring(0, 10))
          ) {
            foundIndex = i;
            break;
          }
        }
      }

      if (foundIndex >= 0) {
        const taskMatch = lines[foundIndex].match(
          /^(\s*)([-*+])\s\[([ xX])\]\s(.+)$/
        );
        if (taskMatch) {
          const newState = checkbox.checked ? "x" : " ";
          lines[foundIndex] = `${taskMatch[1]}${taskMatch[2]} [${newState}] ${taskMatch[4]}`;
          onContentChange(lines.join("\n"));
        }
      }
    };

    checkboxes.forEach((cb) => cb.addEventListener("change", handleCheckboxChange));
    return () => {
      checkboxes.forEach((cb) =>
        cb.removeEventListener("change", handleCheckboxChange)
      );
    };
  }, [html, content, onContentChange]);

  // Initialize Mermaid and ECharts on-demand when those blocks exist
  useEffect(() => {
    if (!html || !containerRef.current) return;

    const resizeObservers: ResizeObserver[] = [];

    const loadScript = (src: string) =>
      new Promise<void>((resolve, reject) => {
        if (typeof document === "undefined") return resolve();
        const existing = Array.from(document.scripts).find((s) =>
          s.src.includes(src)
        );
        if (existing) return resolve();
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load " + src));
        document.head.appendChild(script);
      });

    const initMermaid = async () => {
      if (typeof window === "undefined" || !containerRef.current) return;
      const mermaidElements = containerRef.current.querySelectorAll(".mermaid");
      if (!mermaidElements.length) return;

      try {
        const prevDefine = (window as any).define;
        (window as any).define = undefined;
        await loadScript(
          "https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"
        );
        const mermaid = (window as any).mermaid;
        if (mermaid) {
          mermaid.initialize({
            startOnLoad: false,
            theme: isDark ? "dark" : "default",
            securityLevel: "loose",
            flowchart: {
              useMaxWidth: true,
              htmlLabels: true,
              curve: "basis",
            },
          });

          mermaidElements.forEach((el) => {
            const text = el.textContent || "";
            if (!text.trim()) return;
            if (!el.id) {
              el.id = `mermaid-${Math.random().toString(36).slice(2)}`;
            }
            mermaid.run({ nodes: [el as HTMLElement] }).catch((err: Error) => {
              console.warn("Mermaid render error:", err);
            });
          });
        }
        (window as any).define = prevDefine;
      } catch (err) {
        console.warn("Mermaid initialization error:", err);
      }
    };

    const initECharts = async () => {
      if (typeof window === "undefined" || !containerRef.current) return;
      const containers = Array.from(
        containerRef.current.querySelectorAll(".aksha-echarts")
      ) as HTMLDivElement[];
      if (!containers.length) return;

      try {
        const prevDefine = (window as any).define;
        (window as any).define = undefined;
        await loadScript(
          "https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js"
        );
        const echarts = (window as any).echarts;

        chartsRef.current.forEach((c) => c?.dispose?.());
        chartsRef.current = [];

        if (echarts) {
          containers.forEach((el) => {
            const enc = el.getAttribute("data-options-encoded") || "";
            const rawAttr = enc
              ? decodeURIComponent(enc)
              : el.getAttribute("data-options") || "{}";
            let opts: any = {};
            try {
              opts = JSON.parse(rawAttr.trim());
            } catch {
              opts = {};
            }

            const chart = echarts.init(el, isDark ? "dark" : undefined);
            chart.setOption(opts, true);

            if (typeof ResizeObserver !== "undefined") {
              const ro = new ResizeObserver(() => chart.resize());
              ro.observe(el);
              resizeObservers.push(ro);
            }
            chartsRef.current.push(chart);
          });
        }
        (window as any).define = prevDefine;
      } catch (err) {
        console.warn("ECharts initialization error:", err);
      }
    };

    const timer = setTimeout(() => {
      initMermaid();
      initECharts();
    }, 60);

    return () => {
      clearTimeout(timer);
      resizeObservers.forEach((ro) => ro.disconnect());
      chartsRef.current.forEach((c) => c?.dispose?.());
      chartsRef.current = [];
    };
  }, [html, isDark]);

  const scrollToHeading = useCallback((id: string) => {
    setTimeout(() => {
      const element = containerRef.current?.querySelector(`#${id}`);
      if (!element) return;
      const scroller = scrollBoxRef.current;
      if (scroller) {
        const elementRect = element.getBoundingClientRect();
        const containerRect = scroller.getBoundingClientRect();
        const offset =
          elementRect.top - containerRect.top + scroller.scrollTop - 16;
        scroller.scrollTo({
          top: Math.max(0, offset),
          behavior: "smooth",
        });
      } else {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  }, []);

  const isEmpty = !content || (typeof content === "string" && !content.trim());

  return (
    <div
      className={`preview-pane ${isDark ? "dark" : ""} ${className}`}
      data-theme={resolvedTheme}
      data-color-mode={resolvedTheme}
      style={{
        height: "100%",
        display: "flex",
        flexDirection: isMobile && showSidebar ? "column" : "row",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Heading Navigation Sidebar */}
      {showSidebar && headings.length > 0 && (
        <aside
          aria-label="Table of Contents"
          style={{
            width: isMobile ? "100%" : "240px",
            maxWidth: isMobile ? "100%" : "240px",
            height: isMobile ? "180px" : "auto",
            maxHeight: isMobile ? "180px" : "none",
            borderRight: isMobile ? "none" : "1px solid var(--aksha-border)",
            borderBottom: isMobile ? "1px solid var(--aksha-border)" : "none",
            background: "var(--editor-toolbar-bg)",
            overflowY: "auto",
            overflowX: "hidden",
            padding: isMobile ? "8px" : "12px",
            flexShrink: 0,
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "var(--aksha-muted-fg)",
              marginBottom: "8px",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span>Table of Contents</span>
            {isMobile && onToggleSidebar && (
              <Button
                size="icon"
                onClick={onToggleSidebar}
                style={{ width: 24, height: 24, minWidth: 24 }}
                title="Close Table of Contents"
                aria-label="Close Table of Contents"
              >
                <X size={13} />
              </Button>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {headings.map((heading) => (
              <button
                key={heading.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHeading(heading.id);
                  if (isMobile && onToggleSidebar) {
                    setTimeout(() => onToggleSidebar(), 250);
                  }
                }}
                style={{
                  padding: "5px 8px",
                  paddingLeft: `${8 + (heading.level - 1) * 12}px`,
                  fontSize: heading.level <= 2 ? "13px" : "12px",
                  fontWeight: heading.level <= 2 ? 600 : 400,
                  border: "none",
                  borderRadius: "6px",
                  background: "transparent",
                  color: "var(--aksha-fg)",
                  cursor: "pointer",
                  textAlign: "left",
                  width: "100%",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                title={heading.text}
              >
                {heading.text}
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Scrollable Preview Content */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: isMobile ? "14px" : "20px",
          background: "var(--preview-bg)",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
        ref={(el) => {
          scrollBoxRef.current = el;
          if (onScrollContainerRef) onScrollContainerRef(el);
        }}
      >
        {isEmpty && !isProcessing ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              textAlign: "center",
              color: "var(--aksha-muted-fg)",
              padding: "24px",
            }}
          >
            <div style={{ fontSize: "42px", marginBottom: "12px" }}>📝</div>
            <p
              style={{
                fontSize: "17px",
                fontWeight: 600,
                marginBottom: "6px",
                color: "var(--aksha-fg)",
              }}
            >
              No content to preview
            </p>
            <p style={{ fontSize: "13px", maxWidth: "300px" }}>
              Start typing Markdown, LaTeX math, or{" "}
              <code>```ad</code> diagrams in the editor to see the live preview.
            </p>
          </div>
        ) : !html && isProcessing ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Skeleton style={{ height: "30px", width: "65%" }} />
            <Skeleton style={{ height: "16px", width: "100%" }} />
            <Skeleton style={{ height: "16px", width: "88%" }} />
            <Skeleton style={{ height: "16px", width: "78%" }} />
            <Skeleton style={{ height: "120px", width: "100%", marginTop: "8px" }} />
          </div>
        ) : (
          <div
            ref={containerRef}
            className={`markdown-body ${isDark ? "dark" : ""}`}
            data-theme={resolvedTheme}
            data-color-mode={resolvedTheme}
            style={{
              wordBreak: "break-word",
              overflowWrap: "break-word",
              maxWidth: "100%",
            }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </div>
    </div>
  );
});
