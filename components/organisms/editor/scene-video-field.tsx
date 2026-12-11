"use client";

import { Film } from "lucide-react";
import { useState } from "react";
import { BUTTON } from "@/components/atoms/styles";
import { uploadVideo } from "@/lib/scene-image";

/** The scene's optional looping video (scene.video): add, replace or remove it.
 *  It plays over the image, so the image should be the video's first frame. */
export function SceneVideoField({ video, onChange, onStatus }: {
  video?: string;
  onChange: (video: string | undefined) => void;
  onStatus: (message: string, error?: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const pick = async (file: File) => {
    setBusy(true);
    try {
      onChange(await uploadVideo(file));
      onStatus("Video added — it plays over the image. Trace areas on its first frame (the image).");
    } catch (e) {
      onStatus((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  };
  const input = (
    <input type="file" accept="video/mp4,video/webm" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && pick(e.target.files[0]).finally(() => (e.target.value = ""))} />
  );
  return (
    <div className="space-y-2 rounded-lg border border-dashed border-hairline-strong bg-parchment/60 p-2.5">
      <span className="flex items-center gap-1.5 text-xs font-medium text-ink">
        <Film className="size-3.5 text-ink-48" aria-hidden />
        Video
      </span>
      {video ? (
        <>
          <p className="truncate text-[11px] text-ink-48" title={video}>{video}</p>
          <div className="flex gap-2">
            <label className={`${BUTTON} flex-1 ${busy ? "opacity-50" : ""}`}>
              Replace video
              {input}
            </label>
            <button type="button" className={BUTTON} onClick={() => onChange(undefined)}>
              Remove
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-[11px] text-ink-48">
            A looping clip from a fixed camera (MP4 or WebM), played muted over the image. Use its first frame as the image, so the areas line up.
          </p>
          <label className={`${BUTTON} w-full ${busy ? "opacity-50" : ""}`}>
            {busy ? "Adding…" : "+ Add video"}
            {input}
          </label>
        </>
      )}
    </div>
  );
}
