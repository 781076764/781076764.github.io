import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[4px] border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[1.35] whitespace-nowrap shrink-0",
  {
    variants: {
      variant: {
        default: "border-[var(--line-strong)] bg-transparent text-[var(--ink-2)]",
        feat: "border-[var(--line-strong)] text-[var(--pos)]",
        fix: "border-[var(--line-strong)] text-[var(--warn)]",
        perf: "border-[var(--line-strong)] text-[var(--info)]",
        sec: "border-[var(--line-strong)] text-[var(--neg)]",
        misc: "border-[var(--line-strong)] text-muted-foreground",
        accent: "border-[var(--hex-accent-line)] bg-[var(--hex-accent-soft)] text-[var(--hex-accent)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
