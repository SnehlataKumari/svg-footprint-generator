"use client";

import { FileSpreadsheet, FileText, FolderOpen, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { editorStorage } from "@/lib/browser-store";
import { importInBrowser } from "@/lib/gis-import";
import { Spinner } from "@/components/atoms/spinner";
import { BUTTON, INPUT, LABEL, PRIMARY_BUTTON } from "@/components/atoms/styles";
import { CheckRow } from "@/components/molecules/check-row";
import { BusyNote } from "@/components/molecules/busy-note";
import { DialogShell } from "@/components/organisms/common/dialog-shell";
import { FilePicker } from "@/components/molecules/file-picker";
import { Notice } from "@/components/molecules/notice";

/** Image and world-file names a phase folder may hold (the rest — pyramids, stats — is skipped). */
const PHASE_FILE = /\.(webp|png|jpe?g|tiff?|wpw|pgw|jgw|jpw|tfw|tifw|wld)$/i;
const WORLD_FILE = /\.(wpw|pgw|jgw|jpw|tfw|tifw|wld)$/i;

interface Props {
  onClose: () => void;
  /** Open the new project (saves the current one first if needed). */
  onOpen: (name: string) => void;
}

/**
 * "Import from GIS files": a facilities spreadsheet + its GeoPDF map + the
 * masterplan + the phase images with world files → a new project with the
 * masterplan, a scene per phase, and every facility outlined, filled in and
 * shown with an icon (app/api/import-facilities, scripts/import-facilities.mjs).
 * The hosted editor reads the PDF and keeps the result in the browser (lib/gis-import.ts).
 */
export function ImportFacilities({ onClose, onOpen }: Props) {
  const [title, setTitle] = useState("");
  const [xlsx, setXlsx] = useState<File | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [masterplan, setMasterplan] = useState<File | null>(null);
  const [phases, setPhases] = useState<File[]>([]);
  const [carryPlots, setCarryPlots] = useState(true);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [step, setStep] = useState("Importing…");
  const [result, setResult] = useState<{ name: string; title: string; summary: string[] } | { error: string } | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  const images = phases.filter((f) => !WORLD_FILE.test(f.name));
  const worldFiles = phases.filter((f) => WORLD_FILE.test(f.name));
  const ready = !!(xlsx && pdf && masterplan && images.length && worldFiles.length);

  const run = async () => {
    setSeconds(0);
    setStep("Importing…");
    setBusy(true);
    setResult(null);
    try {
      const name = title.trim() || masterplan?.name.replace(/\.[^.]+$/, "") || "Imported project";
      let data: { name?: string; title?: string; log?: string; error?: string };
      if (editorStorage() === "browser") {
        data = await importInBrowser({ title: name, xlsx: xlsx!, pdf: pdf!, masterplan: masterplan!, phases, carryPlots }, setStep);
      } else {
        const body = new FormData();
        body.append("title", name);
        body.append("xlsx", xlsx!);
        body.append("pdf", pdf!);
        body.append("masterplan", masterplan!);
        for (const f of phases) body.append("phases", f, f.name);
        body.append("carryPlots", carryPlots ? "1" : "0");
        const res = await fetch("/api/import-facilities", { method: "POST", body });
        data = await res.json().catch(() => ({ error: `Import failed (${res.status})` }));
        if (!res.ok) data.error ??= `Import failed (${res.status})`;
      }
      if (data.error || !data.name) return setResult({ error: data.error ?? "Import failed" });
      // the script's step lines make a readable summary
      const summary = (data.log ?? "")
        .split("\n")
        .filter((l) => /^\d\/6|misfit|carried over|skipped/.test(l.trim()))
        .map((l) => l.trim().replace(/^\d\/6\s*/, ""));
      setResult({ name: data.name, title: data.title ?? data.name, summary });
    } catch (e) {
      setResult({ error: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const mb = (f: File) => `${(f.size / 1e6).toFixed(1)} MB`;
  const done = result && "name" in result ? result : null;
  const added = [xlsx, pdf, masterplan, images.length && worldFiles.length ? true : null].filter(Boolean).length;
  const phaseProblem = phases.length && images.length !== worldFiles.length ? `${images.length} images but ${worldFiles.length} world files — each image needs its world file (.wpw / .pgw / .jgw…)` : undefined;

  return (
    <DialogShell
      titleId="import-title"
      icon={FileSpreadsheet}
      title="Import from GIS files"
      subtitle="Builds a new project: the masterplan as the main scene, a scene per phase, and every facility outlined, named, filled in from the spreadsheet and shown with an icon."
      onClose={onClose}
      busy={busy}
      footer={
        <>
          {busy ? (
            <BusyNote>{step} {seconds}s <span className="hidden sm:inline">· usually 1–2 minutes</span></BusyNote>
          ) : (
            !done && <span className="mr-auto text-xs text-ink-48">{ready ? "Ready to import" : `${added} of 4 files added`}</span>
          )}
          <button type="button" className={BUTTON} onClick={onClose} disabled={busy}>
            {done ? "Close" : "Cancel"}
          </button>
          {done ? (
            <button type="button" className={PRIMARY_BUTTON} onClick={() => onOpen(done.name)}>
              Open “{done.title}”
            </button>
          ) : (
            <button type="button" className={PRIMARY_BUTTON} onClick={run} disabled={!ready || busy}>
              {busy ? <><Spinner className="size-3.5" />Importing…</> : "Import"}
            </button>
          )}
        </>
      }
    >
      <label className="block space-y-1.5">
        <span className={LABEL}>Project name</span>
        <input className={INPUT} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Al Metlaa" disabled={busy} />
      </label>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-ink">Files</h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <FilePicker icon={FileSpreadsheet} label="Facilities spreadsheet" hint="Excel (.xlsx): one row per facility — plot ID, type, cluster, area…" accept=".xlsx" disabled={busy} value={xlsx?.name} detail={xlsx && mb(xlsx)} onFiles={(f) => setXlsx(f[0] ?? null)} />
          <FilePicker icon={FileText} label="Facilities map" hint="GeoPDF from ArcGIS / QGIS, each facility labelled with its plot ID" accept=".pdf,application/pdf" disabled={busy} value={pdf?.name} detail={pdf && mb(pdf)} onFiles={(f) => setPdf(f[0] ?? null)} />
          <FilePicker icon={ImageIcon} label="Masterplan image" hint="The whole development — becomes the main scene" accept="image/*" disabled={busy} value={masterplan?.name} detail={masterplan && mb(masterplan)} onFiles={(f) => setMasterplan(f[0] ?? null)} />
          <FilePicker
            icon={FolderOpen}
            folder
            label="Phase images folder"
            hint="One image per phase (MT01.webp…) with its world file (MT01.wpw…)"
            disabled={busy}
            value={phases.length ? `${images.length} images, ${worldFiles.length} world files` : null}
            problem={phaseProblem}
            onFiles={(f) => setPhases(f.filter((x) => PHASE_FILE.test(x.name)))}
          />
        </div>
      </div>

      <CheckRow checked={carryPlots} onChange={setCarryPlots} disabled={busy}>
        <b className="font-semibold">Carry over plots</b> from the open project where a phase uses the same image
      </CheckRow>

      {result && "error" in result && <Notice tone="error">{result.error}</Notice>}
      {done && (
        <Notice tone="success">
          <p className="font-semibold">“{done.title}” is ready.</p>
          {done.summary.length > 0 && (
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-80">
              {done.summary.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          )}
        </Notice>
      )}
    </DialogShell>
  );
}
