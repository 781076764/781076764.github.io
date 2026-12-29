import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-[var(--hex-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.96] active:translate-y-0 shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:-translate-y-0.5 hover:bg-[var(--hex-accent)] hover:text-[#171003] hover:shadow-[0_10px_24px_-8px_color-mix(in_srgb,var(--hex-accent)_60%,transparent)]",
        secondary:
          "bg-secondary text-secondary-foreground border border-[var(--line-strong)] hover:-translate-y-0.5 hover:border-[var(--hex-accent)] hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)]",
        outline:
          "border border-[var(--line-strong)] bg-card text-foreground hover:-translate-y-0.5 hover:border-[var(--hex-accent)] hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)]",
        ghost:
          "hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)] text-foreground",
        heroPrimary:
          "btn-sheen bg-white text-[#0b0e14] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:bg-[#f1c76a] hover:text-[#140e02] hover:shadow-[0_14px_34px_-8px_rgba(241,199,106,0.7)]",
        heroGhost:
          "border border-white/25 bg-white/10 text-white backdrop-blur-md hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0b0e14] hover:shadow-[0_12px_28px_-10px_rgba(255,255,255,0.45)]",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-9 px-3.5 text-[13px]",
        lg: "h-11 px-5 text-[14px]",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
