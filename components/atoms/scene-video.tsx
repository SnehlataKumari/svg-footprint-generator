"use client";

import { imageUrl } from "@/lib/browser-store";

/** A scene's looping video over its image (scene.video), in the editor and the
 *  viewer. Muted, so browsers let it autoplay; shapes are drawn on top. */
export function SceneVideo({ src }: { src: string }) {
  return (
    <video
      key={src}
      src={imageUrl(src)}
      autoPlay
      muted
      loop
      playsInline
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full object-fill"
    />
  );
}
