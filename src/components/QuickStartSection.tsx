import { Info } from "kubai-icons-react/line";
import { Card } from "@/components/ui/card";
import type { LatestManifest } from "@/lib/releases";

export function QuickStartSection({ latest }: { latest: LatestManifest | null }) {
  const version = latest?.version || "2.80";

  const steps = [
    {
      no: "01",
      title: "运行程序",
      body: (
        <>
          下载 <code>LOL星轨助手{version}.exe</code> 并双击运行。首次启用需要管理员权限，用于写入客户端启动挂钩。
        </>
      ),
      chip: "双击运行",
    },
    {
      no: "02",
      title: "一键启用",
      body: "在启动器里点击「一键启用 / 更新内置插件」，核心与插件会释放到稳定目录，之后移动或删除 exe 都不影响使用。",
      chip: "一键完成",
    },
    {
      no: "03",
      title: "呼出面板",
      body: (
        <>
          点击「热重启 LOL 界面（免重登）」或直接启动客户端；在客户端边缘点击星标，或按 <code>F1</code> 打开面板。
        </>
      ),
      chip: "星标 / F1",
    },
  ];

  return (
    <section id="start" className="border-t border-border py-[clamp(72px,8vw,112px)]">
      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-10">
        <header className="mb-10 grid grid-cols-1 items-end gap-4 md:mb-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:gap-16">
          <h2 className="text-[clamp(1.75rem,3vw,2.375rem)] font-bold leading-[1.25] text-foreground">
            三步完成上手
          </h2>
          <p className="max-w-[420px] text-[15px] leading-[1.75] text-[var(--ink-2)] lg:justify-self-end lg:pb-1">
            绿色单文件运行，不需要安装原版 Pengu Loader，也不需要额外携带任何文件夹。
          </p>
        </header>

        <div className="border-t border-border">
          {steps.map((step) => (
            <article
              key={step.no}
              className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-x-4 gap-y-1.5 border-b border-border py-6 lg:grid-cols-[48px_minmax(0,1fr)_auto] lg:gap-x-10"
            >
              <span
                aria-hidden="true"
                className="font-mono text-[13px] font-medium leading-[1.85] text-muted-foreground"
              >
                {step.no}
              </span>
              <div>
                <h3 className="mb-1 text-[17px] font-medium leading-[1.5] text-foreground">
                  {step.title}
                </h3>
                <p className="max-w-[760px] text-[14px] leading-[1.75] text-[var(--ink-2)]">
                  {step.body}
                </p>
              </div>
              <span className="col-start-2 font-mono text-[12px] leading-[1.6] whitespace-nowrap text-muted-foreground lg:col-start-3 lg:pt-1">
                {step.chip}
              </span>
            </article>
          ))}
        </div>

        <Card className="mt-6 flex gap-3 p-5 md:p-6">
          <span className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true">
            <Info size={18} strokeWidth={1.5} trigger="none" />
          </span>
          <p className="text-[13.5px] leading-[1.75] text-[var(--ink-2)]">
            运行时与插件位于 <code>C:\ProgramData\LOL-Helper-AllInOne\runtime\</code>，个人配置保留在{" "}
            <code>datastore</code> 中，移动或删除 exe 不会影响已启用的功能。需要停用时打开程序点击「一键停用 / 还原客户端」，可一键恢复原版 Pengu 或纯净官方客户端；想彻底清理本地缓存，再点「清理运行时缓存」即可。
          </p>
        </Card>
      </div>
    </section>
  );
}
