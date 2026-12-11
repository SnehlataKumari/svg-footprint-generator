"use client";

import { ImageUp, Layers, Plus, Table2, Trash2, X } from "lucide-react";
import { useState } from "react";
import { IDENTITY } from "@/lib/affine";
import { imageUrl } from "@/lib/browser-store";
import type { Category, Project, Scene } from "@/lib/types";
import { Spinner } from "@/components/atoms/spinner";
import { BUTTON, INPUT, LABEL, ROW } from "@/components/atoms/styles";
import { Field } from "@/components/molecules/field";
import { slugify, uploadImage } from "@/lib/scene-image";
import { IconPicker } from "./icon-picker";
import { PlotDetails } from "./plot-details";
import { PlotLook } from "./plot-look";
import { ProjectSwitcher } from "./project-switcher";
import { SceneVideoField } from "./scene-video-field";
import { Modal } from "@/components/organisms/common/modal";
import { Section } from "@/components/molecules/section";
import { Select } from "@/components/molecules/select";
import { PanelTabs, tabPanelProps } from "@/components/molecules/panel-tabs";

interface Props {
  project: Project;
  sceneId?: string;
  onSelectScene: (id: string) => void;
  onChange: (project: Project) => void;
  onStatus: (message: string, error?: boolean) => void;
  dirty: boolean;
  onSave: () => Promise<boolean>;
  onLeave: () => void;
}

/** Left panel: project settings, scenes, categories. */
export function ProjectPanel({ project, sceneId, onSelectScene, onChange, onStatus, dirty, onSave, onLeave }: Props) {
  const scene = project.scenes.find((s) => s.id === sceneId);
  const [tab, setTab] = useState<"scenes" | "project">("scenes");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const setScene = (patch: Partial<Scene>) =>
    onChange({ ...project, scenes: project.scenes.map((s) => (s.id === sceneId ? { ...s, ...patch } : s)) });

  const addScene = async (file: File) => {
    setUploading(true);
    try {
      const { src, width, height } = await uploadImage(file);
      let id = slugify(file.name);
      while (project.scenes.some((s) => s.id === id)) id += "-2";
      const title = file.name.replace(/\.[^.]+$/, "");
      onChange({
        ...project,
        startScene: project.scenes.some((s) => s.id === project.startScene) ? project.startScene : id,
        scenes: [...project.scenes, { id, title, image: src, width, height, shapes: [] }],
      });
      onSelectScene(id);
      onStatus(`Scene "${title}" added — link to it from a shape's "Opens scene"`);
    } catch (e) {
      onStatus((e as Error).message, true);
    } finally {
      setUploading(false);
    }
  };

  const replaceImage = async (file: File) => {
    try {
      const { src, width, height } = await uploadImage(file);
      if (scene && Math.abs(width / height - scene.width / scene.height) > 0.01) {
        onStatus("Different aspect ratio than the old image — shapes may need re-aligning", true);
      }
      setScene({ image: src, width, height });
    } catch (e) {
      onStatus((e as Error).message, true);
    }
  };

  /** The reference image: same area with the plots marked, used only for tracing. */
  const setPlottingImage = async (file: File) => {
    if (!scene) return;
    try {
      const { src, width, height } = await uploadImage(file);
      // Replacing keeps the alignment; a first upload assumes the same framing.
      setScene({ trace: { image: src, width, height, transform: scene.trace?.transform ?? IDENTITY } });
      const sameShape = Math.abs(width / height - scene.width / scene.height) < 0.01;
      onStatus(
        sameShape
          ? "Reference image added — check the Overlay view; use Place reference… to line it up"
          : "Reference image added. It has a different shape from your image — use Place reference… to line it up",
        !sameShape,
      );
    } catch (e) {
      onStatus((e as Error).message, true);
    }
  };

  /** Rename a scene and every link / startScene pointing at it. */
  const renameScene = (newId: string) => {
    const id = slugify(newId);
    if (!scene || id === scene.id) return;
    if (project.scenes.some((s) => s.id === id)) return onStatus(`Scene "${id}" already exists`, true);
    onChange({
      ...project,
      startScene: project.startScene === scene.id ? id : project.startScene,
      scenes: project.scenes.map((s) => ({
        ...s,
        id: s.id === scene.id ? id : s.id,
        shapes: s.shapes.map((sh) => (sh.link === scene.id ? { ...sh, link: id } : sh)),
      })),
    });
    onSelectScene(id);
  };

  const deleteScene = () => {
    if (!scene) return;
    const scenes = project.scenes.filter((s) => s.id !== scene.id);
    onChange({
      ...project,
      startScene: project.startScene === scene.id ? (scenes[0]?.id ?? "") : project.startScene,
      scenes: scenes.map((s) => ({
        ...s,
        shapes: s.shapes.map((sh) => (sh.link === scene.id ? { ...sh, link: undefined } : sh)),
      })),
    });
    setConfirmDelete(false);
    if (scenes[0]) onSelectScene(scenes[0].id);
  };

  const setCategory = (id: string, patch: Partial<Category>) =>
    onChange({ ...project, categories: project.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) });

  const addCategory = () => {
    let n = project.categories.length + 1;
    while (project.categories.some((c) => c.id === `category-${n}`)) n++;
    const palette = ["#22c55e", "#ef4444", "#f59e0b", "#3b82f6", "#a855f7", "#14b8a6", "#ec4899"];
    onChange({
      ...project,
      categories: [...project.categories, { id: `category-${n}`, label: `Category ${n}`, color: palette[(n - 1) % palette.length] }],
    });
  };

  const removeCategory = (id: string) =>
    onChange({
      ...project,
      categories: project.categories.filter((c) => c.id !== id),
      scenes: project.scenes.map((s) => ({
        ...s,
        shapes: s.shapes.map((sh) => (sh.category === id ? { ...sh, category: undefined } : sh)),
      })),
    });

  return (
    <aside aria-label="Project" className="flex w-[272px] shrink-0 flex-col border-r border-hairline bg-surface">
      <PanelTabs
        tabs={[
          { id: "scenes", label: "Scenes", badge: project.scenes.length },
          { id: "project", label: "Project" },
        ]}
        value={tab}
        onChange={setTab}
        prefix="project"
        label="Project panel"
      />
      <div key={tab} {...tabPanelProps("project", tab)} className="animate-fade flex min-h-0 flex-1 flex-col overflow-y-auto">
      {tab === "project" && (<>
      <Section title="Project">
        <Field label="Title" value={project.title} onCommit={(title) => onChange({ ...project, title })} />
        <label className={ROW}>
          <span className={LABEL}>Start scene</span>
          <Select
            value={project.startScene}
            disabled={project.scenes.length === 0}
            placeholder="No scenes yet"
            onChange={(v) => onChange({ ...project, startScene: v })}
            options={project.scenes.map((s) => ({ value: s.id, label: s.title }))}
          />
        </label>
      </Section>

      </>)}

      {tab === "scenes" && (<>
      <section className="space-y-2 border-b border-hairline p-2">
        <ul className="max-h-[min(40vh,360px)] space-y-0.5 overflow-y-auto pr-0.5">
          {project.scenes.map((s) => {
            const on = s.id === sceneId;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelectScene(s.id)}
                  aria-current={on ? "true" : undefined}
                  className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-1.5 text-left ${on ? "bg-selected shadow-[inset_0_0_0_1px_rgba(8,114,201,0.35)]" : "hover:bg-black/5"}`}
                >
                  <span className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md bg-parchment shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl(s.image)} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-xs ${on ? "font-semibold text-action-focus" : "font-medium text-ink"}`}>{s.title}</span>
                    <span className="block text-[11px] text-ink-48">
                      {s.shapes.length} {s.shapes.length === 1 ? "shape" : "shapes"}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <label className={`${BUTTON} w-full border-dashed ${uploading ? "opacity-60" : ""}`}>
          {uploading ? <><Spinner className="size-3.5" />Uploading…</> : <><Plus className="size-3.5" aria-hidden />Add scene (image)</>}
          <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => e.target.files?.[0] && addScene(e.target.files[0]).finally(() => (e.target.value = ""))} />
        </label>
      </section>

      {scene && (
        <div key={scene.id}>
          <Section title="Scene">
            <Field label="Title" value={scene.title} onCommit={(title) => setScene({ title })} />
            <Field label="ID (URL)" value={scene.id} onCommit={renameScene} hint={`/scene/${scene.id}`} />
            <p className="truncate text-[11px] text-ink-48" title={scene.image}>
              {scene.width}×{scene.height}px · {scene.image}
            </p>
            <SceneVideoField video={scene.video} onChange={(video) => setScene({ video })} onStatus={onStatus} />
            <div className="flex gap-2">
              <label className={`${BUTTON} flex-1`}>
                <ImageUp className="size-3.5" aria-hidden />
                Replace image
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && replaceImage(e.target.files[0]).finally(() => (e.target.value = ""))} />
              </label>
              <button
                type="button"
                className={`${BUTTON} ${confirmDelete ? "border-danger bg-danger/10 text-danger" : ""}`}
                onClick={() => (confirmDelete ? deleteScene() : setConfirmDelete(true))}
                onBlur={() => setConfirmDelete(false)}
              >
                <Trash2 className="size-3.5" aria-hidden />
                {confirmDelete ? "Sure?" : "Delete"}
              </button>
            </div>
          </Section>
          <Section title="Tracing & plot data">
            <div className="space-y-2 rounded-lg border border-dashed border-hairline-strong bg-parchment/60 p-2.5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <Layers className="size-3.5 text-ink-48" aria-hidden />
                Reference image
              </span>
              {scene.trace ? (
                <>
                  <p className="text-[11px] break-all text-ink-48">
                    {scene.trace.image} · {scene.trace.width}×{scene.trace.height}px
                  </p>
                  <div className="flex gap-2">
                    <label className={`${BUTTON} flex-1`}>
                      Replace
                      <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && setPlottingImage(e.target.files[0]).finally(() => (e.target.value = ""))} />
                    </label>
                    <button type="button" className={BUTTON} onClick={() => setScene({ trace: undefined })}>
                      Remove
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[11px] leading-snug text-ink-48">A CAD export or render of the same area with the plots marked. You place it over the image to trace from; visitors never see it.</p>
                  <label className={`${BUTTON} w-full`}>
                    <Plus className="size-3.5" aria-hidden />
                    Add reference image
                    <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && setPlottingImage(e.target.files[0]).finally(() => (e.target.value = ""))} />
                  </label>
                </>
              )}
            </div>
            <button type="button" className={`${BUTTON} w-full`} onClick={() => setDetailsOpen(true)} title="Excel of plot details by hotspot ID → this project + Contentful">
              <Table2 className="size-3.5" aria-hidden />
              Plot details (Excel → Contentful)
            </button>
            {detailsOpen && (
              <Modal onClose={() => setDetailsOpen(false)}>
                <PlotDetails project={project} scene={scene} onChange={onChange} onStatus={onStatus} onClose={() => setDetailsOpen(false)} />
              </Modal>
            )}
          </Section>
        </div>
      )}

      </>)}

      {tab === "project" && (<>
      <PlotLook project={project} sceneId={sceneId} onChange={onChange} />

      <Section title="Categories">
        <p className="text-[11px] leading-snug text-ink-48">A colour and legend entry, e.g. Available / Sold. Visitors can filter by them. The round button sets the icon its pins show.</p>
        {project.categories.map((c) => (
          <div key={c.id} className="flex items-center gap-1.5">
            <input type="color" aria-label={`Colour for ${c.label}`} value={c.color} onChange={(e) => setCategory(c.id, { color: e.target.value })} className="h-8 w-8 shrink-0 cursor-pointer rounded border border-hairline" />
            <CategoryLabel category={c} onCommit={(label) => setCategory(c.id, { label })} />
            <IconPicker value={c.icon} color={c.color} size={32} align="right" onChange={(icon) => setCategory(c.id, { icon })} onStatus={onStatus} />
            <button type="button" className="cursor-pointer px-1 text-ink-48 hover:text-danger" onClick={() => removeCategory(c.id)} aria-label={`Remove ${c.label}`}>
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ))}
        <button type="button" className={`${BUTTON} w-full`} onClick={addCategory}><Plus className="size-3.5" aria-hidden />Add category</button>
      </Section>

      <Section title="Switch or import project" defaultOpen={false}>
        <ProjectSwitcher title={project.title} dirty={dirty} onSave={onSave} onLeave={onLeave} onStatus={onStatus} />
      </Section>
      </>)}
      </div>
    </aside>
  );
}

function CategoryLabel({ category, onCommit }: { category: Category; onCommit: (label: string) => void }) {
  const [draft, setDraft] = useState(category.label);
  return (
    <input
      aria-label="Category name"
      className={INPUT}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => draft !== category.label && onCommit(draft)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}
