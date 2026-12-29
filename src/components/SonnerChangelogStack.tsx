import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "kubai-icons-react/line";
import {
  extractHeadline,
  formatShortDate,
  parseChange,
  releaseAnchorId,
  type ChangeType,
  type LatestManifest,
  type ReleaseEntry,
} from "@/lib/releases";
import { cn } from "@/lib/utils";

const DOT_COLORS: Record<ChangeType, string> = {
  feat: "bg-emerald-500",
  fix: "bg-amber-500",
  perf: "bg-blue-500",
  sec: "bg-red-500",
  misc: "bg-slate-400",
};

interface SonnerChangelogStackProps {
  releases: ReleaseEntry[];
  latest: LatestManifest | null;
}

export function SonnerChangelogStack({ releases, latest }: SonnerChangelogStackProps) {
  const dockRef = useRef<HTMLDivElement | null>(null);
  const stackRef = useRef<HTMLDivElement | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const [fanned, setFanned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [entering, setEntering] = useState(true);

  const items = useMemo<ReleaseEntry[]>(() => {
    if (releases.length > 0) return releases.slice(0, 3);
    if (latest?.version) {
      return [
        {
          version: latest.version,
          date: latest.releasedAt,
          changes: latest.notes || [],
        },
      ];
    }
    return [];
  }, [releases, latest]);

  const layoutStack = useCallback(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const cards = Array.from(stack.querySelectorAll<HTMLButtonElement>(".sonner-card"));
    if (!cards.length) return;

    const stackStep = 14;
    const fanGap = 10;
    let fanOffset = 0;

    cards.forEach((card, i) => {
      const h = card.offsetHeight || 66;
      const scale = Math.max(0.86, 1 - i * 0.055);
      const opacity = Math.max(0.38, 1 - i * 0.28);
      card.style.setProperty("--stack-y", `${-i * stackStep}px`);
      card.style.setProperty("--stack-scale", scale.toFixed(3));
      card.style.setProperty("--stack-opacity", opacity.toFixed(2));
      card.style.setProperty("--fan-y", `${-fanOffset}px`);
      card.style.zIndex = String(cards.length - i);
      fanOffset += h + fanGap;
    });

    const frontH = cards[0].offsetHeight || 66;
    const fannedH = Math.max(frontH, fanOffset - fanGap);
    stack.style.setProperty("--stack-base-h", `${frontH + (cards.length - 1) * stackStep}px`);
    stack.style.setProperty("--stack-fanned-h", `${fannedH}px`);
  }, []);

  useLayoutEffect(() => {
    layoutStack();
  }, [items, layoutStack]);

  useEffect(() => {
    const timer = window.setTimeout(() => setEntering(false), 900);
    window.addEventListener("resize", layoutStack);
    return () => {
      window.clearTimeout(timer);
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      window.removeEventListener("resize", layoutStack);
    };
  }, [layoutStack]);

  useEffect(() => {
    if (!fanned) return;
    const onDocClick = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setFanned(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [fanned]);

  const handleCardClick = (version: string) => {
    if (items.length > 1 && !fanned && !hovered) {
      setFanned(true);
      return;
    }
    setFanned(false);
    const el = document.getElementById(releaseAnchorId(version));
    if (el) {
      const reduceMotion =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  if (!items.length) {
    return null;
  }

  const isOpen = fanned || hovered;

  return (
    <div
      ref={dockRef}
      aria-label="近期更新日志"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        if (leaveTimerRef.current !== null) {
          window.clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }
        setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        if (leaveTimerRef.current !== null) {
          window.clearTimeout(leaveTimerRef.current);
        }
        leaveTimerRef.current = window.setTimeout(() => {
          setHovered(false);
          leaveTimerRef.current = null;
        }, 120);
      }}
      className={cn(
        "sonner-dock relative z-10 flex w-full flex-col gap-2.5 sm:w-[400px]",
        isOpen && "is-open"
      )}
    >
      <div className="sonner-dock-bar flex items-center justify-between px-0.5 text-[11.5px] leading-snug text-white/70 transition-opacity duration-200">
        <span>近期更新</span>
        <a
          href="#changelog"
          data-kubai-trigger
          className="inline-flex items-center gap-1 text-white/80 transition-colors hover:text-[#f1c76a]"
        >
          全部日志
          <ArrowRight size={12} strokeWidth={1.5} trigger="parent" />
        </a>
      </div>

      <div
        ref={stackRef}
        className={cn("sonner-stack relative w-full", entering && "is-entering")}
        style={{ height: "var(--stack-base-h, 94px)" }}
      >
        {items.map((rel, index) => {
          const changes = Array.isArray(rel.changes) ? rel.changes : [];
          const parsed = parseChange(changes[0] || "");
          const title = extractHeadline(parsed.text);
          const dateText = formatShortDate(rel.date);
          const subParts = [`v${rel.version}`];
          if (dateText) subParts.push(dateText);
          if (changes.length > 1) subParts.push(`共 ${changes.length} 项更新`);
          else if (parsed.label) subParts.push(parsed.label);

          return (
            <button
              key={rel.version}
              type="button"
              onClick={() => handleCardClick(rel.version)}
              aria-label={`v${rel.version} ${title}`}
              style={{ "--i": index, zIndex: items.length - index } as React.CSSProperties}
              className={cn(
                "sonner-card absolute right-0 bottom-0 left-0 flex w-full cursor-pointer items-center gap-3.5 rounded-[16px] border px-4 py-3.5 text-left backdrop-blur-xl",
                "border-white/85 bg-white/95 text-[#0f172a] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.34)] hover:border-[#8a6314]/45 hover:bg-white",
                "dark:border-white/15 dark:bg-[#121723]/88 dark:text-[#f2f5fa] dark:shadow-[0_14px_32px_-12px_rgba(0,0,0,0.58)] dark:hover:border-[#d9a84e]/55 dark:hover:bg-[#191f2e]/95"
              )}
            >
              <span
                className={cn("h-2.5 w-2.5 shrink-0 rounded-full", DOT_COLORS[parsed.type])}
                aria-hidden="true"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[13.5px] font-semibold leading-snug">{title}</span>
                <span className="truncate font-mono text-[12px] leading-snug text-[#64748b] tabular-nums dark:text-[#d6deec]/68">
                  {subParts.join(" · ")}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
