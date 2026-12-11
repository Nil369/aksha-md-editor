import { memo, useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, Workflow } from "lucide-react";
import { renderDiagram } from "aksha-diagrams/language";
import {
  AD_DIAGRAM_TEMPLATES,
  type AkshaDiagramTemplate,
} from "../codemirror/akshaDiagramsLanguage";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

const svgPreviewCache = new Map<string, string>();

const DOMAINS = [
  "All",
  "Physics",
  "Mathematics",
  "Chemistry",
  "Biology",
  "Architecture",
  "Data Viz",
  "Geology",
];

function MiniDiagramThumb({
  template,
  theme,
}: {
  template: AkshaDiagramTemplate;
  theme: "light" | "dark";
}) {
  const cacheKey = `${template.id}:${theme}`;
  const [svg, setSvg] = useState<string>(
    () => svgPreviewCache.get(cacheKey) || ""
  );

  useEffect(() => {
    let cancelled = false;
    const cached = svgPreviewCache.get(cacheKey);
    if (cached) {
      setSvg(cached);
      return;
    }

    renderDiagram(template.source, { theme })
      .then((res) => {
        if (cancelled) return;
        svgPreviewCache.set(cacheKey, res.svg);
        setSvg(res.svg);
      })
      .catch(() => {
        // Leave fallback icon/empty state if preview fails
      });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, template.source, theme]);

  return (
    <div className="aksha-diagram-thumb">
      {svg ? (
        <div
          className="aksha-diagram-thumb-svg"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="aksha-diagram-thumb-loading">
          <Workflow size={18} />
        </div>
      )}
    </div>
  );
}

interface DiagramGalleryPopoverProps {
  theme: "light" | "dark";
  onSelectTemplate: (snippet: string) => void;
}

export const DiagramGalleryPopover = memo(function DiagramGalleryPopover({
  theme,
  onSelectTemplate,
}: DiagramGalleryPopoverProps) {
  const [open, setOpen] = useState(false);
  const [activeDomain, setActiveDomain] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AD_DIAGRAM_TEMPLATES.filter((tpl) => {
      if (activeDomain !== "All" && tpl.domain !== activeDomain) return false;
      if (!q) return true;
      return (
        tpl.label.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.domain.toLowerCase().includes(q)
      );
    });
  }, [activeDomain, query]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          active={open}
          title="Insert Aksha Diagram (ad)"
          aria-label="Insert Aksha Diagram"
          style={{ gap: 4, padding: "0 8px" }}
        >
          <Workflow size={15} />
          <span style={{ fontSize: 12 }}>Diagrams</span>
          <ChevronDown size={12} />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        theme={theme}
        style={{
          width: "min(520px, 94vw)",
          padding: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--aksha-fg)",
            }}
          >
            Aksha Diagrams Gallery ({filtered.length})
          </span>
          <div style={{ position: "relative", flex: 1, maxWidth: 230 }}>
            <Search
              size={13}
              style={{
                position: "absolute",
                left: 8,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--aksha-muted-fg)",
                pointerEvents: "none",
              }}
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search diagrams..."
              aria-label="Search Aksha Diagrams"
              style={{ width: "100%", paddingLeft: 26, height: 28, fontSize: 12 }}
            />
          </div>
        </div>

        {/* Domain Filter Pills */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
            marginBottom: 10,
          }}
        >
          {DOMAINS.map((domain) => {
            const active = activeDomain === domain;
            return (
              <button
                key={domain}
                type="button"
                onClick={() => setActiveDomain(domain)}
                className={`aksha-domain-pill ${active ? "is-active" : ""}`}
              >
                {domain}
              </button>
            );
          })}
        </div>

        {/* Mini SVG Preview Grid */}
        <div className="aksha-diagram-grid">
          {filtered.length === 0 ? (
            <div
              style={{
                gridColumn: "1 / -1",
                padding: 20,
                textAlign: "center",
                fontSize: 12,
                color: "var(--aksha-muted-fg)",
              }}
            >
              No matching diagrams found.
            </div>
          ) : (
            filtered.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className="aksha-diagram-card"
                onClick={() => {
                  onSelectTemplate(tpl.snippet);
                  setOpen(false);
                }}
                title={tpl.description}
              >
                <MiniDiagramThumb template={tpl} theme={theme} />
                <div className="aksha-diagram-card-meta">
                  <span className="aksha-diagram-card-domain">
                    {tpl.domain}
                  </span>
                  <span className="aksha-diagram-card-title">{tpl.label}</span>
                  <span className="aksha-diagram-card-desc">
                    {tpl.description}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
});
