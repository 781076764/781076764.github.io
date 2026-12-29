import { useEffect, useState } from "react";
import { Download, Menu, Moon, Sun, X } from "kubai-icons-react/line";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Theme } from "@/hooks/useTheme";

const NAV_ITEMS = [
  { href: "#download", label: "下载" },
  { href: "#start", label: "上手" },
  { href: "#changelog", label: "更新日志" },
  { href: "#faq", label: "常见问题" },
];

interface SiteHeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenDownload: () => void;
  drawerOpen: boolean;
  drawerScrollY: number;
}

export function SiteHeader({
  theme,
  onToggleTheme,
  onOpenDownload,
  drawerOpen,
  drawerScrollY,
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("#home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = drawerOpen ? drawerScrollY : window.scrollY || window.pageYOffset || 0;
      const hero = document.getElementById("home");
      const heroBottom = hero ? hero.offsetHeight - 76 : 640;
      setScrolled(y > 16);
      setPastHero(y > heroBottom);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [drawerOpen, drawerScrollY]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const ids = ["#home", "#start", "#changelog", "#faq"];
    const els = ids.map((id) => document.querySelector(id)).filter(Boolean) as Element[];
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const overHero = !pastHero;

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px]">
        <span
          className="block h-full w-full origin-left bg-[var(--hex-accent)] will-change-transform"
          style={{ transform: `scaleX(${progress.toFixed(4)})` }}
        />
      </div>

      <header
        style={
          drawerOpen
            ? { position: "absolute", top: `${drawerScrollY}px`, left: 0, right: 0 }
            : undefined
        }
        className={cn(
          "fixed inset-x-0 top-0 z-40 flex h-[68px] items-center border-b transition-[background-color,border-color,box-shadow,color] duration-300",
          !scrolled
            ? "border-transparent bg-transparent text-white"
            : !pastHero
              ? "header-acrylic-hero backdrop-blur-[24px] backdrop-saturate-[1.8] text-white"
              : "header-acrylic backdrop-blur-[24px] backdrop-saturate-[1.8] text-foreground"
        )}
      >
        <div className="mx-auto flex h-full w-full max-w-[1280px] items-center justify-between gap-6 px-5 md:px-10">
          <a href="#home" className="inline-flex shrink-0 items-center gap-2.5" aria-label="星轨助手首页">
            <BrandLogo inverted={overHero} />
            <span className="text-[16px] font-medium tracking-[0.01em]">星轨助手</span>
            <span
              className={cn(
                "hidden border-l pl-2.5 font-mono text-[11px] font-medium tracking-[0.08em] sm:inline",
                overHero ? "border-white/25 text-white/65" : "border-[var(--line-strong)] text-muted-foreground"
              )}
              aria-hidden="true"
            >
              ORBIT
            </span>
          </a>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="主导航">
            {NAV_ITEMS.map((item) => {
              const mapped = item.href === "#download" ? "#home" : item.href;
              const isActive = activeId === mapped;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-2 text-[14px] whitespace-nowrap transition-colors",
                    overHero
                      ? isActive
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                      : isActive
                        ? "text-foreground"
                        : "text-[var(--ink-2)] hover:text-foreground"
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute right-1/2 bottom-0 h-[1.5px] w-4 translate-x-1/2 rounded-full",
                        overHero ? "bg-white" : "bg-[var(--hex-accent)]"
                      )}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={overHero ? "heroPrimary" : "default"}
              data-kubai-trigger
              onClick={onOpenDownload}
              className="h-9 px-3.5 text-[13px]"
            >
              下载
              <Download size={15} strokeWidth={1.5} trigger="parent" />
            </Button>

            <button
              type="button"
              onClick={onToggleTheme}
              data-kubai-trigger
              aria-label="切换浅色 / 深色主题"
              className={cn(
                "grid h-9 w-9 cursor-pointer place-items-center rounded-[10px] border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-105 active:scale-95",
                overHero
                  ? "border-white/25 bg-white/10 text-white backdrop-blur-sm hover:border-white hover:bg-white hover:text-[#0b0e14] hover:shadow-[0_8px_20px_-6px_rgba(255,255,255,0.45)]"
                  : "border-border bg-transparent text-[var(--ink-2)] hover:border-[var(--hex-accent)] hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)]"
              )}
            >
              {theme === "dark" ? (
                <Sun size={17} strokeWidth={1.5} trigger="parent" />
              ) : (
                <Moon size={17} strokeWidth={1.5} trigger="parent" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              data-kubai-trigger
              aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
              aria-expanded={menuOpen}
              className={cn(
                "grid h-9 w-9 cursor-pointer place-items-center rounded-[10px] border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-105 active:scale-95 lg:hidden",
                overHero
                  ? "border-white/25 bg-white/10 text-white backdrop-blur-sm hover:border-white hover:bg-white hover:text-[#0b0e14] hover:shadow-[0_8px_20px_-6px_rgba(255,255,255,0.45)]"
                  : "border-border bg-transparent text-[var(--ink-2)] hover:border-[var(--hex-accent)] hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)]"
              )}
            >
              {menuOpen ? (
                <X size={17} strokeWidth={1.5} trigger="parent" />
              ) : (
                <Menu size={17} strokeWidth={1.5} trigger="parent" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="移动端导航"
            className="absolute inset-x-5 top-[74px] flex flex-col gap-1 rounded-[16px] border border-[var(--line-strong)] bg-card p-2 text-foreground shadow-[var(--shadow-float)] lg:hidden"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-[8px] px-3 py-2.5 text-[15px] transition-colors hover:bg-secondary"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
