"use client";

import { useCallback, useEffect, useState } from "react";
import { ErrorState } from "@/components/molecules/error-state";
import { EditorSkeleton } from "@/components/templates/editor-skeleton";
import { openedProject, setEditorStorage } from "@/lib/browser-store";
import type { Project } from "@/lib/types";
import { Editor } from "./editor";

/**
 * The hosted editor (e.g. on Vercel, where the server can't write files):
 * the same editor, keeping projects and images in this browser
 * (lib/browser-store.ts) instead of data/ and public/.
 */
export function BrowserEditor({ initialSceneId, starter }: { initialSceneId?: string; starter?: Project }) {
  setEditorStorage("browser");
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    openedProject(starter).then(
      (p) => {
        if (live) setProject(p);
      },
      (e: Error) => {
        if (live) setError(e.message || "Unknown error");
      },
    );
    return () => {
      live = false;
    };
  }, [starter, attempt]);

  const retry = useCallback(() => {
    setError("");
    setAttempt((n) => n + 1);
  }, []);

  if (error) {
    return (
      <div className="apple-ui fixed inset-0 flex items-center justify-center bg-canvas p-4">
        <ErrorState
          title="Can't open the editor"
          message={`${error}. Your projects are stored in this browser — private windows and blocked site data can prevent that.`}
          onRetry={retry}
        />
      </div>
    );
  }
  if (!project) return <EditorSkeleton />;
  return <Editor initialProject={project} initialSceneId={initialSceneId} />;
}
