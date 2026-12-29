import { Download } from "kubai-icons-react/line";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  ARCH_LABELS,
  formatBytes,
  formatDate,
  parseChange,
  releaseAnchorId,
  safeUrl,
  type ReleasesManifest,
} from "@/lib/releases";
import { cn } from "@/lib/utils";

interface ChangelogSectionProps {
  releases: ReleasesManifest | null;
  error: string | null;
  loading: boolean;
}

export function ChangelogSection({ releases, error, loading }: ChangelogSectionProps) {
  const list = releases?.releases || [];

  return (
    <section id="changelog" className="border-t border-border py-[clamp(72px,8vw,112px)]">
      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-10">
        <header className="mb-10 grid grid-cols-1 items-end gap-4 md:mb-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:gap-16">
          <h2 className="text-[clamp(1.75rem,3vw,2.375rem)] font-bold leading-[1.25] text-foreground">
            更新日志
          </h2>
          <p className="max-w-[420px] text-[15px] leading-[1.75] text-[var(--ink-2)] lg:justify-self-end lg:pb-1">
            按发布时间倒序排列，记录每个版本的新增、修复与优化。旧版本只保留记录，不再提供安装包下载。
          </p>
        </header>

        {loading && !list.length ? (
          <Card className="p-5 text-[14px] text-[var(--ink-2)]">正在读取更新日志…</Card>
        ) : error && !list.length ? (
          <Card className="p-5 text-[14px] text-[var(--ink-2)]">
            <strong className="mb-1 block text-[var(--neg)]">无法读取更新日志</strong>
            请确认 updates/releases.json 存在，并通过 HTTP(S) 访问。错误：{error}
          </Card>
        ) : !list.length ? (
          <Card className="p-5 text-[14px] text-[var(--ink-2)]">暂无历史版本记录。</Card>
        ) : (
          <div className="flex flex-col">
            {list.map((release, index) => {
              const isLatest = index === 0;
              const assets = release.assets ? Object.entries(release.assets) : [];

              return (
                <article
                  key={release.version}
                  id={releaseAnchorId(release.version)}
                  className={cn(
                    "grid grid-cols-1 gap-2 lg:grid-cols-[168px_minmax(0,1fr)] lg:gap-10",
                    isLatest
                      ? "mb-6 rounded-[16px] border border-border bg-card p-6"
                      : "border-t border-border py-6"
                  )}
                >
                  <div className="flex flex-row flex-wrap items-baseline gap-x-3 gap-y-1 lg:flex-col lg:items-start lg:gap-1">
                    <span
                      className={cn(
                        "font-mono text-[22px] font-medium leading-[1.2] tracking-[-0.01em] tabular-nums",
                        isLatest ? "text-[var(--hex-accent)]" : "text-foreground"
                      )}
                    >
                      v{release.version}
                    </span>
                    <span className="text-[12.5px] leading-relaxed text-muted-foreground tabular-nums">
                      {formatDate(release.date)}
                    </span>
                    {(isLatest || release.mandatory) && (
                      <div className="flex flex-wrap gap-2 lg:mt-1">
                        {isLatest && (
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--hex-accent)]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--hex-accent)]" aria-hidden="true" />
                            最新
                          </span>
                        )}
                        {release.mandatory && (
                          <span className="text-[12px] font-medium text-[var(--warn)]">强制更新</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-3">
                    <ul className="change-list flex list-none flex-col gap-1.5">
                      {(release.changes || []).map((line, i) => {
                        const parsed = parseChange(line);
                        return (
                          <li key={i} className="text-[13.5px] leading-[1.7] text-[var(--ink-2)]">
                            {parsed.label && (
                              <Badge variant={parsed.type} className="mr-1.5 align-[1px]">
                                {parsed.label}
                              </Badge>
                            )}
                            {parsed.text}
                          </li>
                        );
                      })}
                    </ul>

                    {assets.length > 0 ? (
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {assets.map(([key, asset]) => {
                          const label = ARCH_LABELS[key] || key;
                          const size = formatBytes(asset.size);
                          return (
                            <a
                              key={key}
                              href={safeUrl(asset.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-kubai-trigger
                              className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--ink-2)] underline decoration-[var(--line-strong)] underline-offset-4 transition-colors hover:text-foreground"
                            >
                              <Download size={14} strokeWidth={1.5} trigger="parent" />
                              <span>{label}</span>
                              {size && (
                                <small className="font-mono text-[12px] text-muted-foreground">{size}</small>
                              )}
                            </a>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[12.5px] text-muted-foreground">
                        旧版本安装包不再提供下载，请下载最新版本。
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
