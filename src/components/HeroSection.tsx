import { Download } from "kubai-icons-react/line";
import { SilkShaderCanvas } from "@/components/SilkShaderCanvas";
import { SonnerChangelogStack } from "@/components/SonnerChangelogStack";
import { StarMark } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { formatBytes, formatDate, type LatestManifest, type ReleaseEntry } from "@/lib/releases";

interface HeroSectionProps {
  latest: LatestManifest | null;
  releases: ReleaseEntry[];
  onOpenDownload: () => void;
}

export function HeroSection({ latest, releases, onOpenDownload }: HeroSectionProps) {
  const firstAsset = latest?.assets ? Object.values(latest.assets)[0] : undefined;
  const versionText = latest?.version ? `v${latest.version}` : "v2.80";
  const sizeText = formatBytes(firstAsset?.size) || "5.5 MB";
  const dateText = formatDate(latest?.releasedAt) || "2026年12月29日";

  return (
    <section
      id="home"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0b1026] text-white"
    >
      {/* 锚点兼容 #download */}
      <span id="download" className="pointer-events-none absolute top-0 left-0" aria-hidden="true" />

      {/* 全屏 Paper Shaders 丝绸流体背景 */}
      <SilkShaderCanvas paletteIndex={0} pulseKey={0} />

      {/* 克制的定向暗角遮罩，保证左侧文字与右下角通知高对比度 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,9,20,0.62)_0%,rgba(6,9,20,0.34)_48%,rgba(6,9,20,0.18)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#060914]/55 to-transparent"
      />

      {/* 主体：顶部留出透明导航高度，左侧大标题 + 副标题 + 下载按钮 */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 pt-28 pb-10 md:px-10 md:pt-32">
        <div className="max-w-[600px]">
          <p className="flex flex-wrap items-center gap-y-1 font-mono text-[13px] leading-relaxed text-white/70 tabular-nums">
            <span>{versionText}</span>
            <span className="mx-2.5 text-white/35">·</span>
            <span>{sizeText}</span>
            <span className="mx-2.5 text-white/35">·</span>
            <span>{dateText}</span>
            <span className="mx-2.5 hidden text-white/35 sm:inline">·</span>
            <span className="w-full text-white/60 sm:w-auto sm:text-white/70">
              Windows 10 / 11（64 位）
            </span>
          </p>

          <h1 className="mt-4 text-[clamp(3rem,7vw,5.25rem)] font-bold leading-[1.06] tracking-[-0.02em] text-white">
            星轨助手
          </h1>

          <p className="mt-3.5 flex items-center gap-2.5 text-[clamp(1.25rem,2.2vw,1.7rem)] font-medium leading-snug text-white/90">
            <StarMark className="h-3 w-3 fill-[#f1c76a]" />
            大乱斗，更从容。
          </p>

          <p className="mt-5 max-w-[490px] text-[clamp(0.95rem,1.1vw,1.06rem)] leading-[1.78] text-white/75">
            英雄联盟客户端增强助手。单文件内置开源 Pengu Loader 核心与全套插件：共享池换英雄、海克斯局内推荐、
            英雄评级、选人与对局增强。17 项功能，下载一个 exe 就能用。
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="lg"
              variant="heroPrimary"
              data-kubai-trigger
              onClick={onOpenDownload}
              className="group h-12 rounded-full px-6 text-[14.5px] font-semibold"
            >
              下载最新版
              <span className="inline-flex transition-transform duration-200 group-hover:translate-y-0.5">
                <Download size={16} strokeWidth={1.5} trigger="parent" />
              </span>
            </Button>

            <Button
              asChild
              size="lg"
              variant="heroGhost"
              className="h-12 rounded-full px-6 text-[14.5px]"
            >
              <a href="#start">快速上手</a>
            </Button>
          </div>
        </div>
      </div>

      {/* 右下角 Sonner 堆叠更新日志 */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1280px] items-end justify-end px-5 pb-7 md:px-10 md:pb-9">
        <SonnerChangelogStack releases={releases} latest={latest} />
      </div>
    </section>
  );
}
