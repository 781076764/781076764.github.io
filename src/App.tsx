import { useCallback, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { QuickStartSection } from "@/components/QuickStartSection";
import { ChangelogSection } from "@/components/ChangelogSection";
import { FaqSection } from "@/components/FaqSection";
import { SiteFooter } from "@/components/SiteFooter";
import { DownloadDrawer } from "@/components/DownloadDrawer";
import { Toaster } from "@/components/ui/sonner";
import { useTheme } from "@/hooks/useTheme";
import { useSiteData } from "@/hooks/useSiteData";

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { latest, releases, latestError, releasesError, loading } = useSiteData();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerScrollY, setDrawerScrollY] = useState(0);

  const handleOpenDownload = useCallback(() => {
    setDrawerScrollY(window.scrollY || window.pageYOffset || 0);
    setDrawerOpen(true);
  }, []);

  const handleDrawerChange = useCallback((open: boolean) => {
    if (open) {
      setDrawerScrollY(window.scrollY || window.pageYOffset || 0);
    }
    setDrawerOpen(open);
  }, []);

  return (
    <>
      <div
        vaul-drawer-wrapper=""
        className="min-h-screen bg-background text-foreground transition-colors duration-200"
      >
        <a
          href="#main"
          className="fixed top-3 left-3 z-[80] -translate-y-[200%] rounded-[10px] bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-transform focus:translate-y-0"
        >
          跳到主要内容
        </a>

        <SiteHeader
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenDownload={handleOpenDownload}
          drawerOpen={drawerOpen}
          drawerScrollY={drawerScrollY}
        />

        <main id="main">
          <HeroSection
            latest={latest}
            releases={releases?.releases || []}
            onOpenDownload={handleOpenDownload}
          />
          <QuickStartSection latest={latest} />
          <ChangelogSection releases={releases} error={releasesError} loading={loading} />
          <FaqSection />
        </main>

        <SiteFooter />
      </div>

      <DownloadDrawer
        open={drawerOpen}
        onOpenChange={handleDrawerChange}
        latest={latest}
        error={latestError}
      />
      <Toaster theme={theme} />
    </>
  );
}
export default App;
