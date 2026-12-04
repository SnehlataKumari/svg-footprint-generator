"use client";

import { ErrorState } from "@/components/molecules/error-state";
import { Spinner } from "@/components/atoms/spinner";
import { useProject } from "@/lib/use-project";
import { InteractiveMap, type InteractiveMapProps } from "./interactive-map";

interface Props extends Omit<InteractiveMapProps, "project"> {
  /** Where to load the project from. Default: this app's /api/project. Any
   *  URL returning the same JSON works (CDN file, CMS endpoint…). */
  src?: string;
}

/**
 * CLIENT component: fetches the project in the browser, then renders the map.
 * Use it inside "use client" components (or wherever the data must load in
 * the browser — e.g. a static page, or JSON hosted elsewhere):
 *
 *   import { InteractiveMapClient } from "./interactive-map.client";
 *   <InteractiveMapClient className="h-[600px]" />
 */
export function InteractiveMapClient({ src, className = "h-full w-full", ...props }: Props) {
  const { project, error, retry } = useProject(src);
  if (error) {
    return (
      <div className={`${className} apple-ui flex items-center justify-center bg-canvas p-4`}>
        <ErrorState title="Couldn't load the map" message={error} onRetry={retry} retryLabel="Retry" />
      </div>
    );
  }
  if (!project) {
    return (
      <div className={`${className} flex items-center justify-center bg-tile text-white/80`}>
        <Spinner className="size-8" />
      </div>
    );
  }
  return <InteractiveMap project={project} className={className} {...props} />;
}
