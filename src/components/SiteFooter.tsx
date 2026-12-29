import { BrandLogo } from "@/components/BrandLogo";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border py-10 pb-8">
      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <a href="#home" className="inline-flex items-center gap-2.5 text-foreground" aria-label="回到首页">
            <BrandLogo className="h-6 w-6" />
            <span className="text-[15px] font-medium">星轨助手</span>
            <span
              className="border-l border-[var(--line-strong)] pl-2.5 font-mono text-[11px] font-medium tracking-[0.08em] text-muted-foreground"
              aria-hidden="true"
            >
              ORBIT
            </span>
          </a>

          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[var(--ink-2)]" aria-label="页脚链接">
            <a href="#download" className="transition-colors hover:text-[var(--hex-accent)]">下载</a>
            <a href="updates/latest.json" className="transition-colors hover:text-[var(--hex-accent)]">版本清单 JSON</a>
            <a href="updates/releases.json" className="transition-colors hover:text-[var(--hex-accent)]">历史版本 JSON</a>
            <a href="#faq" className="transition-colors hover:text-[var(--hex-accent)]">常见问题</a>
          </nav>
        </div>

        <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-border pt-4 text-[12px] leading-relaxed text-muted-foreground">
          <span>© {year} 星轨助手 · 英雄联盟客户端增强助手</span>
          <span>AramHex 数据 · CC BY-NC 4.0</span>
        </div>
        <p className="mt-3 max-w-[880px] text-[12px] leading-[1.7] text-muted-foreground">
          海克斯数据来源：AramHex（czgreat），CC BY-NC 4.0，非商用。「英雄联盟」及相关商标归 Riot Games / 腾讯所有，本工具为第三方作品，与官方无关。
        </p>
      </div>
    </footer>
  );
}
