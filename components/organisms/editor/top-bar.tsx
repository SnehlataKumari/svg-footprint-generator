"use client";

import { Building2, ExternalLink, ImageUp, MapPinned, PanelLeft, PanelRight, Redo2, Tag, Undo2 } from "lucide-react";
import { type ComponentProps, useRef } from "react";
import { Spinner } from "@/components/atoms/spinner";
import { Switch } from "@/components/atoms/switch";
import { BUTTON, GHOST, PRIMARY_BUTTON } from "@/components/atoms/styles";
import { Tip } from "@/components/molecules/tooltip";
import { JsonMenu } from "./tool-panels";

interface Props {
  projectTitle: string;
  /** Title of the open scene, if any. */
  sceneTitle?: string;
  /** A scene is open (enables the scene-level actions). */
  hasScene: boolean;
  dirty: boolean;
  saving: boolean;
  /** "files" writes data/project.json, "browser" keeps it in this browser — only changes a tooltip. */
  storage: "files" | "browser";
  leftOpen: boolean;
  onToggleLeft: () => void;
  rightOpen: boolean;
  onToggleRight: () => void;
  showLabels: boolean;
  onShowLabels: (on: boolean) => void;
  /** An SVG file picked for "Align SVG". */
  onAlignSvg: (file: File) => Promise<unknown>;
  onFacilities: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** Everything the JSON menu does, as the menu's own props. */
  jsonMenu: ComponentProps<typeof JsonMenu>;
  onPreview: () => void;
  onSave: () => void;
}

/** Icon-only toggle for a side panel. */
function PanelToggle({ open, onClick, label, hide, show, keys, align, children }: { open: boolean; onClick: () => void; label: string; hide: string; show: string; keys: string; align?: "end"; children: React.ReactNode }) {
  return (
    <Tip label={open ? hide : show} keys={keys} align={align}>
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={open}
        className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg ${open ? "bg-selected text-action" : "text-ink-48"} hover:bg-black/5`}
      >
        {children}
      </button>
    </Tip>
  );
}

const Divider = () => <div className="mx-1.5 h-4 w-px bg-hairline-strong" aria-hidden />;

/** The editor's top bar: brand, panel toggles, project / scene name and save state, then the actions. */
export function TopBar(p: Props) {
  const svgInput = useRef<HTMLInputElement>(null);
  return (
    <header className="z-30 flex h-12 shrink-0 items-center gap-1 border-b border-hairline bg-surface px-3">
      <div className="mr-1 flex shrink-0 items-center gap-2 pr-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-action text-white">
          <MapPinned className="size-4" aria-hidden />
        </span>
        <span className="hidden text-xs font-semibold md:inline">Map Editor</span>
      </div>
      <Divider />
      <PanelToggle open={p.leftOpen} onClick={p.onToggleLeft} label="Toggle project panel" hide="Hide project panel" show="Show project panel" keys="[">
        <PanelLeft className="size-4" aria-hidden />
      </PanelToggle>
      <Divider />
      <div className="hidden max-w-[260px] min-w-[120px] truncate px-1 text-xs font-semibold lg:block">
        {p.projectTitle}
        {p.sceneTitle && <span className="font-medium text-ink-48"> / {p.sceneTitle}</span>}
      </div>
      <span className={`ml-2 hidden shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium lg:flex ${p.dirty ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>
        <span className={`size-1.5 rounded-full ${p.dirty ? "bg-warning" : "bg-success"}`} />
        {p.dirty ? "Unsaved changes" : "Saved"}
      </span>
      <div className="flex-1" />

      <Switch checked={p.showLabels} onChange={p.onShowLabels}>
        <Tag className="size-3.5 text-ink-48" aria-hidden />
        Labels
      </Switch>

      <Tip label="Line up an SVG of plots over this image">
        <button type="button" className={`${GHOST} shrink-0 whitespace-nowrap`} onClick={() => svgInput.current?.click()} disabled={!p.hasScene}>
          <ImageUp className="size-4" aria-hidden />
          <span className="hidden xl:inline">Align SVG</span>
        </button>
      </Tip>
      <input
        ref={svgInput}
        type="file"
        accept=".svg,image/svg+xml"
        hidden
        onChange={(e) => e.target.files?.[0] && p.onAlignSvg(e.target.files[0]).finally(() => (e.target.value = ""))}
      />

      <Tip label="Facilities from a spreadsheet + GeoPDF map">
        <button type="button" className={`${GHOST} shrink-0 whitespace-nowrap`} disabled={!p.hasScene} onClick={p.onFacilities}>
          <Building2 className="size-4" aria-hidden />
          <span className="hidden xl:inline">Facilities</span>
        </button>
      </Tip>
      <Divider />

      <div className="flex shrink-0 items-center gap-1">
        <Tip label="Undo" keys="Ctrl Z">
          <button type="button" className={`${GHOST} !w-7 !px-0`} onClick={p.onUndo} disabled={!p.canUndo} aria-label="Undo">
            <Undo2 className="size-4" aria-hidden />
          </button>
        </Tip>
        <Tip label="Redo" keys="Ctrl ⇧ Z">
          <button type="button" className={`${GHOST} !w-7 !px-0`} onClick={p.onRedo} disabled={!p.canRedo} aria-label="Redo">
            <Redo2 className="size-4" aria-hidden />
          </button>
        </Tip>
        <JsonMenu {...p.jsonMenu} />
        {p.hasScene && (
          <Tip label={p.dirty ? "Saves, then opens the viewer" : "Open the viewer"}>
            <button type="button" onClick={p.onPreview} aria-label={p.dirty ? "Save & preview" : "Preview"} className={BUTTON}>
              <span className="hidden lg:inline">{p.dirty ? "Save & preview" : "Preview"}</span>
              <ExternalLink className="size-3.5" aria-hidden />
            </button>
          </Tip>
        )}
        <Tip label={p.storage === "browser" ? "Save in this browser" : "Save to data/project.json"} keys="Ctrl S" align="end">
          <button type="button" className={PRIMARY_BUTTON} onClick={p.onSave} disabled={!p.dirty || p.saving} aria-busy={p.saving}>
            {p.saving ? (
              <>
                <Spinner className="size-3.5" />
                Saving…
              </>
            ) : (
              "Save"
            )}
          </button>
        </Tip>
        <PanelToggle open={p.rightOpen} onClick={p.onToggleRight} label="Toggle shapes panel" hide="Hide shapes panel" show="Show shapes panel" keys="]" align="end">
          <PanelRight className="size-4" aria-hidden />
        </PanelToggle>
      </div>
    </header>
  );
}
