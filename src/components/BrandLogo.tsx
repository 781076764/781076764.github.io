import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <svg className={cn("h-7 w-7 shrink-0", className)} viewBox="0 0 28 28" aria-hidden="true">
      <rect
        width="28"
        height="28"
        rx="7"
        className={inverted ? "fill-white" : "fill-foreground"}
      />
      <path
        d="M14 5.4c.717 4.873 3.727 7.883 8.6 8.6-4.873.717-7.883 3.727-8.6 8.6-.717-4.873-3.727-7.883-8.6-8.6 4.873-.717 7.883-3.727 8.6-8.6z"
        className={inverted ? "fill-[#0b0e14]" : "fill-background"}
      />
    </svg>
  );
}

export function StarMark({ className }: { className?: string }) {
  return (
    <svg
      className={cn("inline-block h-2.5 w-2.5 shrink-0 fill-[var(--hex-accent)]", className)}
      viewBox="0 0 12 12"
      aria-hidden="true"
    >
      <path d="M6 0c.5 3.4 2.6 5.5 6 6-3.4.5-5.5 2.6-6 6-.5-3.4-2.6-5.5-6-6 3.4-.5 5.5-2.6 6-6z" />
    </svg>
  );
}
