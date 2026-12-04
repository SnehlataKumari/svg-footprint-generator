"use client";

/** Last resort: the root layout itself failed. Replaces the whole document, so
 *  it carries its own (inline) styles. */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#ececec", color: "#000" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div role="alert" style={{ maxWidth: 400, background: "#fff", border: "1px solid #e6e6e6", borderRadius: 12, padding: 24, textAlign: "center" }}>
            <h2 style={{ margin: "0 0 4px", fontSize: 14 }}>Something went wrong</h2>
            <p style={{ margin: "0 0 16px", fontSize: 12, color: "#6b6b6b" }}>{error.message || "An unexpected error occurred."}</p>
            <button
              type="button"
              onClick={retry}
              style={{ height: 28, padding: "0 12px", border: 0, borderRadius: 6, background: "#000", color: "#fff", fontSize: 12, fontWeight: 500, cursor: "pointer" }}
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
