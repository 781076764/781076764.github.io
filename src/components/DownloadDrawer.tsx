import { useEffect, useState } from "react";
import { Check, Copy, Desktop, Download, ExternalLink, X } from "kubai-icons-react/line";
import { toast } from "sonner";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  ARCH_LABELS,
  assetSubtitle,
  fileNameFromUrl,
  formatBytes,
  formatDate,
  mirrorLabel,
  safeUrl,
  type LatestManifest,
} from "@/lib/releases";
import { cn } from "@/lib/utils";

interface DownloadDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  latest: LatestManifest | null;
  error: string | null;
}

export function DownloadDrawer({ open, onOpenChange, latest, error }: DownloadDrawerProps) {
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    document.body.toggleAttribute("data-vaul-open", open);
    return () => {
      document.body.removeAttribute("data-vaul-open");
    };
  }, [open]);

  const handleCopy = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = hash;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedHash(hash);
    toast.success("已复制到剪贴板");
    window.setTimeout(() => {
      setCopiedHash((prev) => (prev === hash ? null : prev));
    }, 1800);
  };

  const assets = latest?.assets ? Object.entries(latest.assets) : [];
  const subParts = [
    latest?.mandatory ? "强制更新版" : "最新稳定版",
    formatDate(latest?.releasedAt),
    "内置 Pengu 核心 · 单文件免安装",
  ].filter(Boolean);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground>
      <DrawerContent>
        <DrawerHeader>
          <div className="min-w-0 space-y-1">
            <DrawerTitle>
              {latest?.app || "星轨助手"}{" "}
              <span className="font-mono text-[0.9em] font-medium text-[var(--hex-accent)]">
                v{latest?.version || "2.80"}
              </span>
            </DrawerTitle>
            <DrawerDescription className="flex flex-wrap items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--hex-accent)]" aria-hidden="true" />
              <span>{subParts.join(" · ")}</span>
            </DrawerDescription>
          </div>
          <DrawerClose
            aria-label="关闭下载抽屉"
            data-kubai-trigger
            className="grid h-8.5 w-8.5 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--line-strong)] bg-secondary text-[var(--ink-2)] transition-all duration-200 hover:rotate-90 hover:scale-105 hover:border-[var(--hex-accent)] hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)] active:scale-95"
          >
            <X size={16} strokeWidth={1.5} trigger="parent" />
          </DrawerClose>
        </DrawerHeader>

        <div className="flex flex-col gap-4 overflow-y-auto px-5 pt-3 pb-7 sm:px-7">
          {error && !latest ? (
            <div className="rounded-[14px] border border-border bg-secondary p-4 text-sm text-[var(--neg)]">
              无法读取版本清单：{error}
            </div>
          ) : assets.length === 0 ? (
            <div className="rounded-[14px] border border-border bg-secondary p-4 text-sm text-muted-foreground">
              清单中暂无可用安装包。
            </div>
          ) : (
            assets.map(([key, asset], index) => {
              const label = ARCH_LABELS[key] || key;
              const size = formatBytes(asset.size);
              const url = safeUrl(asset.url);
              const fileName = fileNameFromUrl(url);
              const mirrors = (asset.mirrors || []).filter((u) => /^https?:\/\//i.test(u));
              const hash = String(asset.sha256 || "");
              const isCopied = copiedHash === hash && hash.length > 0;

              return (
                <div key={key} className="flex flex-col gap-3">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-kubai-trigger
                    className={cn(
                      "group btn-sheen flex w-full items-center gap-3.5 rounded-[16px] border px-4.5 py-3.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
                      index === 0
                        ? "border-transparent bg-primary text-primary-foreground hover:bg-[var(--hex-accent)] hover:text-[#171003] hover:shadow-[0_14px_30px_-10px_color-mix(in_srgb,var(--hex-accent)_65%,transparent)]"
                        : "border-[var(--line-strong)] bg-secondary text-foreground hover:border-[var(--hex-accent)] hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)]"
                    )}
                  >
                    <span className="grid h-9.5 w-9.5 shrink-0 place-items-center rounded-[11px] bg-current/10 transition-transform duration-200 group-hover:scale-105">
                      <Desktop size={19} strokeWidth={1.5} trigger="parent" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <strong className="truncate text-[14px] font-semibold leading-snug">
                        {label} · {assetSubtitle(asset, size)}
                      </strong>
                      {fileName && (
                        <small className="truncate font-mono text-[12px] opacity-75">
                          {fileName}
                        </small>
                      )}
                    </span>
                    <span className="shrink-0 opacity-85 transition-transform duration-200 group-hover:translate-y-0.5">
                      <Download size={17} strokeWidth={1.5} trigger="parent" />
                    </span>
                  </a>

                  {mirrors.length > 0 && (
                    <div
                      aria-label="备用下载线路"
                      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                    >
                      {mirrors.map((mUrl) => (
                        <a
                          key={mUrl}
                          href={mUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-kubai-trigger
                          className="group flex items-center justify-between gap-1.5 rounded-[13px] border border-border bg-secondary px-3 py-2.5 text-[12.5px] font-medium text-[var(--ink-2)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[var(--hex-accent)] hover:bg-[var(--hex-accent-soft)] hover:text-[var(--hex-accent)] hover:shadow-[0_10px_24px_-12px_color-mix(in_srgb,var(--hex-accent)_55%,transparent)] active:translate-y-0 active:scale-[0.97]"
                        >
                          <span className="truncate">{mirrorLabel(mUrl)}</span>
                          <span className="shrink-0 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100">
                            <ExternalLink size={12} strokeWidth={1.5} trigger="parent" />
                          </span>
                        </a>
                      ))}
                    </div>
                  )}

                  {hash && (
                    <div className="flex items-center gap-2.5 rounded-[12px] border border-border bg-secondary px-3 py-2.5 text-[12px]">
                      <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground">
                        SHA-256
                      </span>
                      <code
                        title={hash}
                        className="min-w-0 flex-1 truncate bg-transparent p-0 font-mono text-[11px] text-[var(--ink-2)]"
                      >
                        {hash}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(hash)}
                        data-kubai-trigger
                        className={cn(
                          "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95",
                          isCopied
                            ? "border-transparent bg-[var(--hex-accent)] text-[#171003] dark:text-[#171003]"
                            : "border-[var(--line-strong)] bg-card text-foreground hover:-translate-y-0.5 hover:border-transparent hover:bg-[var(--hex-accent)] hover:text-[#171003] hover:shadow-sm"
                        )}
                      >
                        {isCopied ? (
                          <Check size={13} strokeWidth={1.5} trigger="parent" />
                        ) : (
                          <Copy size={13} strokeWidth={1.5} trigger="parent" />
                        )}
                        <span>{isCopied ? "已复制" : "复制"}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
