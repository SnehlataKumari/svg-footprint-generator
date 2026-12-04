"use client";

import { Modal } from "@/components/organisms/common/modal";
import { FileSpreadsheet, Folder, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteProject, editorStorage, listProjects, newProject, openProject } from "@/lib/browser-store";
import { Spinner } from "@/components/atoms/spinner";
import { BUTTON, INPUT, PRIMARY_BUTTON } from "@/components/atoms/styles";
import { ImportFacilities } from "./import-facilities";

interface Entry {
  name: string;
  title: string;
  scenes: number;
  updated: string;
}

interface Props {
  title: string;
  /** Unsaved changes: they're saved before switching. */
  dirty: boolean;
  onSave: () => Promise<boolean>;
  /** Called right before the page reloads into the other project. */
  onLeave: () => void;
  onStatus: (message: string, error?: boolean) => void;
}

/**
 * New project / open another one. The open project is filed away in
 * data/projects/ (nothing is deleted), then the editor reloads.
 */
export function ProjectSwitcher({ title, dirty, onSave, onLeave, onStatus }: Props) {
  const [projects, setProjects] = useState<Entry[] | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [importing, setImporting] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const inBrowser = editorStorage() === "browser";

  // Mounted only when its section is opened, so the list loads on demand.
  useEffect(() => {
    let live = true;
    (inBrowser ? listProjects() : fetch("/api/projects").then((r) => r.json()).then((d: { projects: Entry[] }) => d.projects))
      .then((list) => live && setProjects(list))
      .catch(() => live && setProjects([]));
    return () => {
      live = false;
    };
  }, [inBrowser, refresh]);

  const switchTo = async (body: { action: "new"; title: string } | { action: "open"; name: string }) => {
    setBusy(true);
    try {
      if (dirty && !(await onSave())) return;
      if (inBrowser) {
        if (body.action === "new") await newProject(body.title);
        else await openProject(body.name);
        onLeave();
        return window.location.reload();
      }
      const res = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) return onStatus(data.error ?? `Failed (${res.status})`, true);
      onLeave();
      window.location.reload(); // a fresh editor for the other project
    } catch (e) {
      onStatus((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (p: Entry) => {
    if (!window.confirm(`Delete “${p.title}” from this browser? Download a backup first if you may need it.`)) return;
    await deleteProject(p.name);
    setRefresh((n) => n + 1);
  };

  return (
    <div className="space-y-3">
      {importing && (
        <Modal onClose={() => setImporting(false)}>
          <ImportFacilities onClose={() => setImporting(false)} onOpen={(name) => switchTo({ action: "open", name })} />
        </Modal>
      )}

      <div>
        {projects === null ? (
          <p className="flex items-center gap-2 py-2 text-xs text-ink-48">
            <Spinner className="size-3.5" />
            Loading projects…
          </p>
        ) : projects.length === 0 ? (
          <p className="rounded-lg bg-parchment px-3 py-2.5 text-xs text-ink-48">No other projects yet. “{title}” stays here while you start a new one.</p>
        ) : (
          <ul className="-mx-1 max-h-48 overflow-y-auto">
            {projects.map((p) => (
              <li key={p.name} className="group flex h-9 items-center gap-2 rounded-lg px-1.5 hover:bg-black/5 focus-within:bg-black/5">
                <Folder className="size-4 shrink-0 text-ink-48" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-ink" title={p.title}>{p.title}</span>
                  <span className="block text-[11px] leading-none text-ink-48">{p.scenes} scene{p.scenes === 1 ? "" : "s"}</span>
                </span>
                {inBrowser && (
                  <button
                    type="button"
                    className="flex size-6 cursor-pointer items-center justify-center rounded-md text-ink-48 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-danger/10 hover:text-danger focus-visible:opacity-100"
                    disabled={busy}
                    onClick={() => remove(p)}
                    aria-label={`Delete ${p.title}`}
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                )}
                <button type="button" className="h-6 cursor-pointer rounded-md px-2 text-xs font-semibold text-action hover:bg-selected disabled:opacity-40" disabled={busy} onClick={() => switchTo({ action: "open", name: p.name })}>
                  Open
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form
        className="space-y-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (newTitle.trim()) switchTo({ action: "new", title: newTitle });
        }}
      >
        <div className="flex gap-1.5">
          <input aria-label="New project name" className={INPUT} value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="New project name" />
          <button type="submit" className={`${PRIMARY_BUTTON} shrink-0`} disabled={busy || !newTitle.trim()}>
            {busy ? <Spinner className="size-3.5" /> : <Plus className="size-3.5" aria-hidden />}
            Create
          </button>
        </div>
        <p className="text-[11px] leading-snug text-ink-48">
          “{title}” is {dirty ? "saved first, then " : ""}kept {inBrowser ? "in this browser" : <>under <code>data/projects/</code></>}.
        </p>
      </form>

      <button type="button" className={`${BUTTON} w-full`} disabled={busy} onClick={() => setImporting(true)}>
        <FileSpreadsheet className="size-3.5" aria-hidden />
        Import from GIS files
      </button>
    </div>
  );
}
