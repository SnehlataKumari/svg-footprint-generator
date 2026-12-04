"use client";

import { useEffect } from "react";
import { ErrorAction, ErrorState } from "@/components/molecules/error-state";

/** A page threw while rendering: say so, keep the reason, offer a retry. */
export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="apple-ui fixed inset-0 flex items-center justify-center bg-canvas p-4">
      <ErrorState
        title="This page couldn't load"
        message={error.message || "An unexpected error occurred."}
        onRetry={retry}
      >
        <ErrorAction href="/">Back to the map</ErrorAction>
      </ErrorState>
    </div>
  );
}
