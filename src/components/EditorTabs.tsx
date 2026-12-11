import { memo, useEffect, useState } from "react";
import { Edit3, Eye, Columns, Maximize, Minimize, List } from "lucide-react";
import type { EditorTabsProps, ViewMode } from "../types";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Toggle } from "./ui/toggle";

const labels: Record<ViewMode, { label: string; icon: typeof Edit3 }> = {
  edit: { label: "Edit", icon: Edit3 },
  preview: { label: "Preview", icon: Eye },
  split: { label: "Split", icon: Columns },
};

export const EditorTabs = memo(function EditorTabs({
  viewMode,
  onViewModeChange,
  isFullscreen = false,
  onFullscreenToggle,
  className = "",
  theme = "light",
  autoScroll,
  onToggleAutoScroll,
  showSidebar = false,
  onToggleSidebar,
}: EditorTabsProps) {
  const isDark = theme === "dark";
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      className={`aksha-tabs-header ${isDark ? "dark" : ""} ${className}`}
      data-theme={theme}
    >
      <Tabs
        value={viewMode}
        onValueChange={(val) => onViewModeChange(val as ViewMode)}
      >
        <TabsList aria-label="Editor view modes">
          {(Object.keys(labels) as ViewMode[]).map((mode) => {
            const { label, icon: Icon } = labels[mode];
            const isActive = viewMode === mode;

            if (mode === "split" && isMobile) {
              return null;
            }

            return (
              <TabsTrigger
                key={mode}
                value={mode}
                onClick={() => {
                  if (mode !== viewMode) {
                    onViewModeChange(mode);
                  }
                }}
                className={mode === "split" ? "hide-on-mobile" : ""}
                aria-label={`Switch to ${label} mode`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={14} />
                <span>{label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <div className="aksha-tabs-meta">
        <span className="aksha-tabs-hint">
          {viewMode === "edit" && "Editing mode"}
          {viewMode === "preview" && "Preview mode"}
          {viewMode === "split" && "Split mode"}
        </span>

        {typeof onToggleAutoScroll === "function" && (
          <Toggle
            pressed={Boolean(autoScroll)}
            onPressedChange={() => onToggleAutoScroll()}
            title="Toggle Auto Scroll"
            aria-label="Toggle Auto Scroll"
          >
            <span>{isMobile ? "Auto" : "Scroll Auto"}</span>
            <span>{autoScroll ? "✓" : "✗"}</span>
          </Toggle>
        )}

        {(viewMode === "preview" || viewMode === "split") &&
          typeof onToggleSidebar === "function" && (
            <Button
              variant="outline"
              size="icon"
              active={showSidebar}
              onClick={onToggleSidebar}
              title={
                showSidebar
                  ? "Hide Table of Contents"
                  : "Show Table of Contents"
              }
              aria-label={
                showSidebar
                  ? "Hide Table of Contents"
                  : "Show Table of Contents"
              }
            >
              <List size={15} />
            </Button>
          )}

        {onFullscreenToggle && (
          <Button
            variant="outline"
            size="icon"
            onClick={onFullscreenToggle}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          </Button>
        )}
      </div>
    </div>
  );
});
