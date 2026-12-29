export interface AssetInfo {
  url: string;
  mirrors?: string[];
  size?: number;
  sha256?: string;
  installer?: string;
  silentArgs?: string;
}

export interface LatestManifest {
  schema?: number;
  app?: string;
  channel?: string;
  version: string;
  releasedAt?: string;
  mandatory?: boolean;
  minSupported?: string;
  notesUrl?: string;
  notes?: string[];
  assets?: Record<string, AssetInfo>;
}

export interface ReleaseEntry {
  version: string;
  date?: string;
  mandatory?: boolean;
  minSupported?: string;
  changes?: string[];
  assets?: Record<string, AssetInfo>;
}

export interface ReleasesManifest {
  schema?: number;
  app?: string;
  releases?: ReleaseEntry[];
}

export type ChangeType = "feat" | "fix" | "perf" | "sec" | "misc";

export const ARCH_LABELS: Record<string, string> = {
  "windows-x64": "Windows x64",
  "windows-arm64": "Windows ARM64",
};

export const INSTALLER_LABELS: Record<string, string> = {
  nsis: "NSIS 安装包",
  inno: "Inno Setup 安装包",
  portable: "单文件版",
  zip: "压缩包",
};

const CHANGE_TYPES: Record<string, ChangeType> = {
  新增: "feat",
  修复: "fix",
  优化: "perf",
  安全: "sec",
  调整: "misc",
  移除: "misc",
  升级: "misc",
};

export async function fetchManifest<T>(file: string): Promise<T> {
  const res = await fetch(`updates/${file}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

export function safeUrl(url?: string): string {
  return /^https?:\/\//i.test(String(url || "")) ? String(url) : "#";
}

export function formatBytes(bytes?: number): string {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let value = n;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${i === 0 ? value : value.toFixed(1)} ${units[i]}`;
}

export function formatDate(value?: string): string {
  if (!value) return "";
  const raw = String(value);
  const d = new Date(raw.length <= 10 ? `${raw}T00:00:00` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

export function formatShortDate(value?: string): string {
  if (!value) return "";
  const raw = String(value);
  const d = new Date(raw.length <= 10 ? `${raw}T00:00:00` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function fileNameFromUrl(url: string): string {
  try {
    const u = new URL(url, window.location.href);
    return decodeURIComponent(u.pathname.split("/").pop() || "");
  } catch {
    return "";
  }
}

export function assetSubtitle(asset: AssetInfo, size: string): string {
  const label = (asset.installer && INSTALLER_LABELS[asset.installer]) || "单文件版";
  return size ? `${label} · ${size}` : label;
}

export function mirrorLabel(url: string): string {
  let host = "";
  try {
    host = new URL(url, window.location.href).hostname.toLowerCase();
  } catch {
    host = "";
  }
  if (host.startsWith("fastly.jsdelivr")) return "jsDelivr Fastly";
  if (host.startsWith("testingcf.jsdelivr")) return "jsDelivr CF";
  if (host.startsWith("cdn.jsdelivr")) return "jsDelivr";
  if (host.includes("github.io")) return "GitHub Pages";
  return host || "镜像";
}

export function releaseAnchorId(version: string): string {
  return `release-v${String(version || "").replace(/[^a-zA-Z0-9._-]/g, "-")}`;
}

export function parseChange(text?: string): { label: string; type: ChangeType; text: string } {
  const raw = String(text || "");
  const match = raw.match(/^(新增|修复|优化|安全|调整|移除|升级)[:：]\s*/);
  if (!match) return { label: "", type: "misc", text: raw };
  return {
    label: match[1],
    type: CHANGE_TYPES[match[1]] || "misc",
    text: raw.slice(match[0].length),
  };
}

export function extractHeadline(body: string): string {
  const clean = String(body || "").replace(/`/g, "").trim();
  let cut = clean.split(/[：。]/)[0].trim();
  if (cut.length > 20) {
    const noParen = cut
      .replace(/([A-Za-z0-9])[（(][^）)]*[）)]([\u4e00-\u9fa5])/g, "$1 $2")
      .replace(/[（(][^）)]*[）)]/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (noParen.length >= 6) cut = noParen;
  }
  return cut || clean || "版本维护更新";
}
