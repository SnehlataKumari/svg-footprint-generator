"use client";

import { Building2, FileSpreadsheet, FileText, MapPinned } from "lucide-react";
import { useEffect, useState } from "react";
import { facilitiesForScene, phaseOf } from "@/lib/gis-import";
import type { Category, Scene, Shape } from "@/lib/types";
import { Spinner } from "@/components/atoms/spinner";
import { BUTTON, PRIMARY_BUTTON } from "@/components/atoms/styles";
import { BusyNote } from "@/components/molecules/busy-note";
import { DialogShell } from "@/components/organisms/common/dialog-shell";
import { FilePicker } from "@/components/molecules/file-picker";
import { Notice } from "@/components/molecules/notice";

/** World file extensions. Checked here, not with `accept`: file dialogs (macOS) grey out extensions they don't know. */
const WORLD_FILE = /\.(wpw|pgw|jgw|jpw|tfw|tifw|wld|[a-z]{2}w)$/i;

interface Props {
  scene: Scene;
  onClose: () => void;
  /** Adds them to the scene (one undo step); `summary` is what the script reported. */
  onAdd: (shapes: Shape[], categories: Category[], summary: string) => void;
}

/**
 * "Facilities from GIS files" for the scene being edited: the facilities
 * spreadsheet + its GeoPDF map → every facility on the image outlined, named,
 * filled in and shown with an icon (lib/gis-import.ts `facilitiesForScene`).
 * The scene is found on the map from its plots and phase name, or — exact,
 * and for scenes without plots — from its image's world file (optional). Projects ▾ → Import from GIS files
 * builds a whole new project from the same files instead.
 */
export function SceneFacilities({ scene, onClose, onAdd }: Props) {
  const [xlsx, setXlsx] = useState<File | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [world, setWorld] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  const run = async () => {
    setSeconds(0);
    setBusy(true);
    setError(null);
    try {
      const result = await facilitiesForScene({ xlsx: xlsx!, pdf: pdf!, world }, scene, setStep);
      if ("error" in result) return setError(result.error);
      if (!result.shapes.length) return setError(world ? "None of the facilities lie on this image — is it the world file of this scene's image?" : "None of the map's facilities lie on this scene.");
      onAdd(result.shapes, result.categories, result.log.trim().split("\n").pop() ?? "");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const notWorld = !!world && !WORLD_FILE.test(world.name);
  // without a world file: the scene's plots are lined up with the map's, in the phase its name says
  const plots = scene.shapes.filter((s) => s.kind === "polygon").length, phase = phaseOf(scene);
  const placeable = !!world || (plots >= 10 && !!phase);
  const missing = [
    !xlsx && "the spreadsheet",
    !pdf && "the map PDF",
    (notWorld || !placeable) && (plots < 10 ? "the world file (or generate this scene's plots first)" : "the world file (or name the scene like its phase, e.g. MT01)"),
  ].filter(Boolean);

  const mb = (f: File) => `${(f.size / 1e6).toFixed(1)} MB`;

  return (
    <DialogShell
      titleId="scene-facilities-title"
      icon={Building2}
      title="Facilities from GIS files"
      subtitle={<>Adds every facility on “{scene.title}” — outlined, named, filled in from the spreadsheet and shown with an icon. Facilities already here (same plot ID) are updated; nothing else changes.</>}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          {busy ? (
            <BusyNote>{step} {seconds}s</BusyNote>
          ) : (
            missing.length > 0 && <span className="mr-auto text-xs text-ink-48">Still needed: {missing.join(", ")}</span>
          )}
          <button type="button" className={BUTTON} onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={PRIMARY_BUTTON} onClick={run} disabled={missing.length > 0 || busy}>
            {busy ? <><Spinner className="size-3.5" />Adding…</> : "Add to this scene"}
          </button>
        </>
      }
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        <FilePicker icon={FileSpreadsheet} label="Facilities spreadsheet" hint="Excel (.xlsx): one row per facility — plot ID, type, cluster, area…" accept=".xlsx" disabled={busy} value={xlsx?.name} detail={xlsx && mb(xlsx)} onFiles={(f) => setXlsx(f[0] ?? null)} />
        <FilePicker icon={FileText} label="Facilities map" hint="GeoPDF from ArcGIS / QGIS, each facility labelled with its plot ID" accept=".pdf,application/pdf" disabled={busy} value={pdf?.name} detail={pdf && mb(pdf)} onFiles={(f) => setPdf(f[0] ?? null)} />
      </div>
      <FilePicker
        icon={MapPinned}
        optional
        label="World file of this scene's image"
        hint={
          plots >= 10 && phase
            ? `Not needed: the scene's ${plots} plots are lined up with the map's ${phase} plots. The small .wpw / .pgw file that came with the image (e.g. ${phase}.wpw) places it exactly instead.`
            : "The small file that came with the image (e.g. MT11.wpw next to MT11.webp) — it says where the image lies on the map. Without it the scene needs its plots, and a phase name like MT01."
        }
        disabled={busy}
        value={world?.name}
        detail={world && mb(world)}
        problem={notWorld ? `${world!.name} isn't a world file — pick the small .wpw / .pgw / .jgw… file with the same name as the image` : undefined}
        onFiles={(f) => setWorld(f[0] ?? null)}
      />
      {error && <Notice tone="error">{error}</Notice>}
    </DialogShell>
  );
}
