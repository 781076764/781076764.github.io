import { useEffect, useState } from "react";
import { fetchManifest, type LatestManifest, type ReleasesManifest } from "@/lib/releases";

export interface SiteData {
  latest: LatestManifest | null;
  releases: ReleasesManifest | null;
  latestError: string | null;
  releasesError: string | null;
  loading: boolean;
}

export function useSiteData(): SiteData {
  const [state, setState] = useState<SiteData>({
    latest: null,
    releases: null,
    latestError: null,
    releasesError: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      fetchManifest<LatestManifest>("latest.json"),
      fetchManifest<ReleasesManifest>("releases.json"),
    ]).then(([latestRes, releasesRes]) => {
      if (!active) return;

      const latest =
        latestRes.status === "fulfilled" && latestRes.value?.version ? latestRes.value : null;
      const latestError =
        latestRes.status === "rejected"
          ? latestRes.reason instanceof Error
            ? latestRes.reason.message
            : "无法读取版本清单"
          : !latest
            ? "updates/latest.json 缺少 version 字段"
            : null;

      const releases = releasesRes.status === "fulfilled" ? releasesRes.value : null;
      const releasesError =
        releasesRes.status === "rejected"
          ? releasesRes.reason instanceof Error
            ? releasesRes.reason.message
            : "无法读取更新日志"
          : null;

      setState({ latest, releases, latestError, releasesError, loading: false });
    });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
