import type { Metadata } from "next";
import { BrowserEditor } from "@/components/templates/editor/browser-editor";
import { FilesEditor } from "@/components/templates/editor/files-editor";
import { getProject } from "@/lib/project";

export const metadata: Metadata = { title: "Editor" };

/** `npm run dev`: the editor saves straight into data/ and public/.
 *  Anywhere else (a deployed site has a read-only disk) — or with `?browser`
 *  in dev — it keeps everything in the visitor's browser instead. */
export default async function EditorPage({ searchParams }: { searchParams: Promise<{ scene?: string; browser?: string }> }) {
  const { scene, browser } = await searchParams;
  if (process.env.NODE_ENV === "development" && browser === undefined) {
    return <FilesEditor initialProject={await getProject()} initialSceneId={scene} />;
  }
  // First visit in this browser: start from the site's own project.
  return <BrowserEditor initialSceneId={scene} starter={await getProject()} />;
}
