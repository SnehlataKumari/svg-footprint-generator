"use client";

import { setEditorStorage } from "@/lib/browser-store";
import type { Project } from "@/lib/types";
import { Editor } from "./editor";

/** The dev editor (saves into data/ and public/). Resets the storage mode, which
 *  would otherwise stay "browser" after visiting `/editor?browser` in the same tab
 *  and make the client render differently from the server. */
export function FilesEditor({ initialProject, initialSceneId }: { initialProject: Project; initialSceneId?: string }) {
  setEditorStorage("files");
  return <Editor initialProject={initialProject} initialSceneId={initialSceneId} />;
}
