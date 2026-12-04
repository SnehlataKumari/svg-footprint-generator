/** Grey placeholder block with a soft moving highlight (see `.skeleton` in globals.css). */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton rounded-md ${className}`} />;
}
