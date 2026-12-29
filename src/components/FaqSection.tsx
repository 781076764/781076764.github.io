import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "需要先安装原版 Pengu Loader 吗？",
    a: "不需要。星轨助手是单文件一体化程序，已内置开源 Pengu Loader v1.1.6 核心（core.dll）与完整的客户端增强插件，复制单个 exe 到任意目录即可使用。如果电脑原本启用过原版 Pengu Loader，程序会自动备份原有配置，停用时可以选择一键恢复原版 Pengu 或彻底恢复纯净官方客户端。",
  },
  {
    q: "为什么需要管理员权限？",
    a: (
      <>
        启用功能时需要写入客户端启动挂钩（IFEO），并把运行时文件释放到{" "}
        <code>C:\ProgramData\LOL-Helper-AllInOne\runtime\</code>
        ，因此首次运行与启用需要管理员权限。启用完成后，启动器随游戏自动拉起时不会再弹出 UAC 提示。
      </>
    ),
  },
  {
    q: "移动或删除 exe 之后还能继续用吗？",
    a: (
      <>
        可以。核心、插件与配置都位于稳定目录，移动或删除 exe 不会影响已启用的功能，个人配置保留在{" "}
        <code>datastore</code> 中。不过之后要更新或停用时，需要重新运行对应版本的 exe。
      </>
    ),
  },
  {
    q: "如何更新到新版本？",
    a: "从本页下载新版单文件 exe 并运行，点击「一键启用 / 更新内置插件」即可完成更新，个人配置会继续保留。每个版本改了什么，可以在上方「更新日志」里查看；旧版本安装包不再提供下载。",
  },
  {
    q: "如何彻底停用并还原客户端？",
    a: "打开星轨助手，点击「一键停用 / 还原客户端」，可以选择恢复为原版 Pengu 或彻底恢复纯净官方客户端；如果还需要清理本地缓存，再点击「清理运行时缓存」。停用后客户端即恢复原状，随时可以重新启用。",
  },
  {
    q: "支持哪些游戏模式？",
    a: "重点是极地大乱斗与海克斯大乱斗：共享池助手、海克斯局内推荐、英雄排行榜、海斗战力与选人界面层级显示。同时包含自动接受对局、秒选 / 自动 Ban、对局分析弹窗、自动返回房间、赛后自动点赞、符文与召唤师技能记忆、战绩查询、自定义生涯背景、好友状态、段位伪装、通行证奖励领取与界面精简等常规模块，具体以面板里的开关为准。",
  },
  {
    q: "局内海克斯识别偶尔没识别出来怎么办？",
    a: "局内提示基于对游戏画面的 OCR 采样（约每 150ms 一次），识别到三张海克斯卡片后会在卡片下边框内侧弹出提示。如果画面缩放异常或识别结果与画面不符，可以打开面板的「浮窗设置」，用「识别窗口」「导入截图」重新识别，或直接手动填入三张海克斯名称查看推荐对比。",
  },
  {
    q: "胜率与评级数据从哪里来？",
    a: (
      <>
        海克斯与英雄胜率数据来自 <strong className="font-medium text-foreground">AramHex</strong>（作者 czgreat），遵循 CC BY-NC 4.0 许可，仅供非商业用途；评级与样本筛选由星轨整理，仅供娱乐与参考，不代表官方强度榜。
      </>
    ),
  },
  {
    q: "使用前需要了解什么？",
    a: "星轨助手是基于开源 Pengu Loader 的本地第三方客户端增强工具，并非官方产品。使用前请自行评估是否符合游戏用户协议及可能存在的账号风险，理性使用；未成年人请在监护人指导下使用。",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="border-t border-border py-[clamp(72px,8vw,112px)]">
      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-10">
        <header className="mb-10 grid grid-cols-1 items-end gap-4 md:mb-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:gap-16">
          <h2 className="text-[clamp(1.75rem,3vw,2.375rem)] font-bold leading-[1.25] text-foreground">
            常见问题
          </h2>
          <p className="max-w-[420px] text-[15px] leading-[1.75] text-[var(--ink-2)] lg:justify-self-end lg:pb-1">
            关于安装、启用、更新和还原的常见问题，点击展开查看。
          </p>
        </header>

        <Accordion type="single" collapsible defaultValue="faq-0" className="max-w-[840px] border-t border-border">
          {FAQS.map((item, i) => (
            <AccordionItem key={item.q} value={`faq-${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
