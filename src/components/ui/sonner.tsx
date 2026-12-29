import { Toaster as Sonner, type ToasterProps } from "sonner";

interface AppToasterProps extends ToasterProps {
  theme: "dark" | "light";
}

export function Toaster({ theme, ...props }: AppToasterProps) {
  return (
    <Sonner
      theme={theme}
      position="top-center"
      toastOptions={{
        classNames: {
          toast:
            "rounded-[12px] border border-[var(--line-strong)] bg-card text-foreground shadow-[var(--shadow-float)] text-[13px] font-medium",
        },
      }}
      {...props}
    />
  );
}
