# 星轨助手官网 · 维护手册

星轨助手（英雄联盟客户端增强助手）的官网与下载页。纯静态 HTML / CSS / JS，零依赖零构建，推送到 GitHub 即自动发布到 GitHub Pages。首页同时承担「产品介绍 + 下载 + 更新日志」，版本数据来自 `updates/*.json`，安装包放在 `downloads/`。

本仓库的本地目录是 **`D:\星轨助手\网站\`**（与 `源码\`、`编译后文件\` 同级），下文所有命令都在该目录执行。

## 线上地址

| 内容 | 地址 |
| --- | --- |
| 官网首页（下载 / 更新日志） | https://lyz0613.cc.cd/ |
| 客户端读取的最新版本清单 | https://lyz0613.cc.cd/updates/latest.json |
| 更新日志数据源 | https://lyz0613.cc.cd/updates/releases.json |
| 当前安装包下载地址 | https://lyz0613.cc.cd/downloads/LOL星轨助手2.73.exe |
| GitHub 仓库（`main` 分支根目录发布） | https://github.com/781076764/781076764.github.io |
| 构建/发布记录 | https://github.com/781076764/781076764.github.io/actions |

> 自定义域名 `lyz0613.cc.cd` 由仓库根目录的 `CNAME` 绑定；旧的 `781076764.github.io` 地址会自动 301 跳转过来，仍然可用。旧地址 `/updates.html` 是一个立即跳转到首页的过渡页。

## 设计规范速查

改版方向：**墨蓝夜色里的海克斯仪表：一个下载入口，一块客户端面板，其余全部安静。** 改样式前先看这一节，新加的元素要落在同一套值上。

- **颜色**：只有一套墨蓝中性色（`--bg` / `--surface` / `--surface-2` / `--surface-3` / `--line` / `--line-strong`）和三个文字角色（`--ink` 主文字、`--ink-2` 正文、`--muted` 注释），强调色只有一个海克斯金 `--accent`（深色 `#d9a84e`，浅色 `#8a6314`）。`--pos` / `--warn` / `--neg` / `--info` 只用于更新日志标签和状态点。不要加渐变、光晕、彩色阴影、玻璃拟态。
- **字体**：正文 `Noto Sans SC`（400 / 500 / 700，自托管在 `assets/fonts/`），编号、版本号、元信息用 `JetBrains Mono`（400 / 500）。正文 15px / 1.7，小字不加字距，短标题 `text-wrap: balance`。
- **间距与圆角**：间距走 4px 网格（2px 只用于小控件内的微调）；圆角 `--r-xs 4` / `--r-sm 6` / `--r-md 10`（按钮、输入）/ `--r-lg 16`（卡片、面板）/ `--r-xl 20`。按钮统一 10px 圆角，导航按钮高 36px，首屏主按钮高 44px。
- **动效**：只用一条缓动 `--ease`（`cubic-bezier(0.22, 1, 0.36, 1)`）；出现动画只做 8px 上移 + 淡入，`data-delay` 控制 50ms 错开；只过渡颜色、透明度和 transform，不动画布局属性；`prefers-reduced-motion` 下全部关闭。
- **签名细节**：四角星芒（`.star-mark`、列表项小圆点、品牌图标、页脚 logo）。只此一个，不要再加别的装饰符号。
- **让内容发光的地方**：客户端真实截图（首屏 `assets/screenshots/panel.png` 产品图 + 预览区 8 张网格），以及功能首项里按真实客户端画的「大乱斗助手 · 共享池」示意面板。其余界面保持克制。

## 页面结构

`index.html` 自上而下：

1. `header#siteHeader` 固定顶栏：品牌（内联 SVG 星标 + 星轨助手 + ORBIT）、主导航 `nav#primaryNav`、右侧「下载」按钮与主题切换 `#themeToggle`。页面顶部有 2px 阅读进度条 `#scrollProgress`。
2. `#home` 首屏：左列 `.hero-copy`（元信息 `.hero-meta`、`h1.hero-title`、`.hero-tagline`、`.hero-desc`、`.hero-actions`），右列 `aside#download`（下载卡片，由 `updates.js` 渲染进 `#latestMount[data-variant="hero"]`）；下方 `.hero-visual` 是客户端面板实拍图 `figure.product-shot`。
3. `#features` 功能：`.section-head`（标题 + 导语）、`.metrics` 四个数字（17 / 6 / 3 / 0）、首项 `article.feature-lead`（左侧文案 + 右侧 `.pool-panel` 示意面板）、其余 5 项 `ol.module-list > li.module-row`。
4. `#gallery` 界面预览：`.gallery-grid` 两列 8 张 `figure.shot`，点击任意截图打开灯箱 `#lightbox`。
5. `#start` 三步上手：`.steps` 三条 `article.step-row` + `.notice` 提示条。
6. `#changelog` 更新日志：标题与导语 + `#changelogMount`（由 `updates.js` 渲染 `releases.json`）。
7. `#faq` 常见问题：`#faq details.faq-item`，第一项默认 `open`。
8. `footer.site-footer` 页脚：品牌、页脚链接、版权与 AramHex CC BY-NC 4.0 署名。**署名与「与官方无关」声明请保留。**

## 目录结构

```
D:\星轨助手\网站\          # 本仓库根目录（Git 仓库）
├── index.html            # 官网首页（结构见上节）
├── updates.html          # 旧地址兼容页：meta refresh + 脚本跳转到首页（保留 hash）
├── styles.css            # 设计令牌、自托管字体、重置、排版、顶栏、按钮、出现动画、移动菜单、提示、减弱动效
├── updates.css           # 页面区块：首屏与下载卡片、功能、共享池面板、预览网格、上手、更新日志、FAQ、页脚、灯箱、响应式
├── script.js             # 交互：主题切换、顶栏状态与阅读进度、移动菜单、滚动出现、导航高亮、页脚年份
├── updates.js            # 数据与交互：渲染 latest/releases、备用线路、更新标签、图片灯箱、复制按钮
├── updates/
│   ├── latest.json       # 给客户端和首页下载卡片读的「最新版本清单」
│   ├── releases.json     # 更新日志读的「历史版本数组」（倒序，第一项为最新）
│   ├── data-latest.json  # AramHex 数据快照的版本信息（由同步脚本写入）
│   └── hex-snapshot.json # AramHex 数据快照（由同步脚本写入，体积较大）
├── assets/
│   ├── fonts/            # 自托管字体：noto-sans-sc-{400,500,700}.woff2、jetbrains-mono-{400,500}.woff2
│   ├── star.png          # 品牌图标（128px 扁平星标：墨色圆角方块 + 浅色四角星）
│   ├── header.png        # 旧版星空横幅（备用素材，当前首页未引用）
│   └── screenshots/      # 界面预览截图（8 张，源文件来自软件目录 ui-work/preview）
├── downloads/
│   └── LOL星轨助手2.73.exe   # 当前提供下载的单文件版（5.1 MB）
├── scripts/
│   └── sync-hex-data.mjs # 定时同步 AramHex 数据快照的脚本（配合 .github/workflows/sync-hex-data.yml）
├── favicon.ico           # 站点图标（16 / 32 / 48 多尺寸，由新扁平星标生成）
├── CNAME                 # 自定义域名 lyz0613.cc.cd
├── .nojekyll             # 跳过 Jekyll，原样发布
├── .gitignore            # 忽略 .workbuddy/、_check/ 等
└── README.md             # 本手册
```

素材来源（软件目录 `D:\星轨助手\`，只读取复制到 `D:\星轨助手\网站\`，未改动源码与成品）：

- 截图：`编译后文件/ui-work/preview/`（`bench.png → panel.png`、`hex-integrated.jpg → hex-recommend.jpg`、`hex-ranking.jpg`、`team.png`、`social.png`、`settings.png`、`dock.png`、`launcher.png`）
- 品牌图标：站点改用扁平单色星标（`assets/star.png`、`favicon.ico`），由改版时的星标 SVG 渲染生成，**不再跟随**软件目录的 `ui-work/art/star.png` / `star.ico`；`header.png` 仅作备用素材。
- 安装包：`编译后文件/LOL星轨助手2.73.exe`
- 文案来源：`D:\星轨助手\CHANGELOG.md` 与 `编译后文件/README.md`

## 日常修改速查

| 想改什么 | 改哪里 | 怎么找 |
| --- | --- | --- |
| 首屏标题、副标题、简介、按钮文案 | `index.html` 首屏 `#home` | `h1.hero-title`、`p.hero-tagline`（星芒图标 + 文字）、`p.hero-desc`、`div.hero-actions` |
| 首屏元信息（版本 / 体积 / 日期 / 系统要求） | `index.html` `.hero-meta` | 版本、体积、日期由 `latest.json` 自动回填，HTML 里的默认值只是加载前兜底 |
| 首屏版本 / 日期 / 体积 | `updates/latest.json` | 页面用 `data-bind="version" / "date" / "size"` 自动回填 |
| 首屏右侧下载卡片 | `index.html` 首屏 `aside#download` + `updates.js` | 卡片宿主是 `#latestMount[data-variant="hero"]`，由 `renderLatest` 的 hero 分支渲染：徽章（最新稳定版 / stable / 最低支持）与日期 → 标题与版本号 → 下载按钮 + 备用线路 → 更新说明（完整展开，不截断）→ 环境说明；样式在 `updates.css` 搜 `首屏下载卡片`，中宽屏（≤1120px）右栏收窄至 460px，≤980px 改为单列 |
| 首屏产品大图 | `index.html` `.hero-visual` + `assets/screenshots/panel.png` | `figure.product-shot > .product-shot-frame > img`，图注在 `figcaption`；`updates.css` 里 `.product-shot` 最大宽 1102px（图片原始宽 1100px） |
| 功能数据条（17 / 6 / 3 / 0） | `index.html` `#features` | `.metrics > .metric`，每项 `strong` 是数字、`span` 是说明、`em` 是补充 |
| 功能区首项与共享池示意面板 | `index.html` `#features` | `article.feature-lead`：左侧 `.feature-lead-copy`，右侧 `.pool-panel`（6 个 `.pool-cell`，状态类 `is-taken` / `is-snipe`，等级 `.tier-s` / `.tier-a` / `.tier-b`，状态 `.st-ok` / `.st-cd` / `.st-taken` / `.st-snipe`）；面板是示意，标了 `aria-hidden` |
| 其余 5 个功能模块 | `index.html` `ol.module-list` | 每项 `li.module-row`：`.module-index` 编号、`.module-main` 里 `h3` + `p`、`.module-tags` 右侧等宽小字 |
| 界面预览截图与图注 | `assets/screenshots/` + `index.html` `#gallery` | 换图保持文件名即可；或改 `figure.shot` 里按钮的 `data-lightbox` / `data-caption`、`img` 的 `src` / `alt`、`figcaption` 的 `strong` 与 `span`。网格两列（≤760px 单列），点击打开灯箱 |
| 快速上手三步与提示条 | `index.html` `#start` | `article.step-row`（`.step-no` 编号、`.step-main` 文案、`.step-chip` 右侧小标签）与 `div.notice`；注意第 1 步里写死的 exe 文件名要随版本改 |
| 常见问题 | `index.html` `#faq` | 每个问题是 `details.faq-item`，`summary` 写问题、`div.faq-body` 写答案；第一项带 `open` 默认展开 |
| 下载卡片 / 更新日志 | `updates/latest.json`、`updates/releases.json` | 页面自动渲染，不要在 HTML 里手改卡片或日志条目 |
| 主题色、字体、圆角、间距 | `styles.css` 顶部 | `:root` 与 `html[data-theme="dark"]` / `html[data-theme="light"]` 里的 `--accent`、`--ink*`、`--muted`、`--font-*`、`--r-*`；品牌星标的内联 SVG 在 `index.html` 顶栏与页脚，颜色取自 `.logo-tile` / `.logo-star` |
| 顶部导航与滚动高亮 | `index.html` `nav#primaryNav` + `script.js` | 每项 `href="#区块id"` 必须对应真实区块；`#download` 链接的高亮跟随首屏 `#home` |
| 网站图标与品牌图 | `assets/star.png`、`favicon.ico`、`index.html` `<head>` | `favicon.ico` 含 16 / 32 / 48 三个尺寸；`star.png` 为 128px，同时作为 `icon` 的 png 回退 |
| 站点标题、描述、分享图 | `index.html` `<head>` | `title`、`description`、`og:*`、`theme-color` |
| 页脚与数据署名 | `index.html` `<footer>` | 包含 AramHex（czgreat）CC BY-NC 4.0 署名与「与官方无关」声明，请保留 |

本地预览：

```bash
cd /d "D:\星轨助手\网站"
python -m http.server 8000
# 打开 http://localhost:8000/ ；直接双击 index.html 会因为浏览器限制读不到 JSON
```

修改 JSON 后先检查语法再刷新页面（`Ctrl + F5`）：

```bash
python -m json.tool updates/latest.json > /dev/null && python -m json.tool updates/releases.json > /dev/null && echo "JSON OK"
```

改过 `styles.css` / `updates.css` / `script.js` / `updates.js` 后，记得把 `index.html` 里对应的 `?v=5` 数字加 1（共 4 处），否则 CDN 与浏览器最多会继续用约 4 小时的旧缓存。

## 发布新版本

发版 = **构建 → 替换 `downloads/` 里的 exe → 改两个 JSON → 改页面里写死的版本号 → 推送**。以下命令均在 `D:\星轨助手\网站\` 目录执行。

> 也可以直接用软件目录里的自动脚本：`D:\星轨助手\源码\一键发布更新.bat`（内部调用 `publish-website.ps1`）。它会替换 `downloads/` 安装包、计算 size 与 SHA-256、生成 `mirrors` 备用线路、更新 `updates/latest.json` 与 `updates/releases.json`，并同步 `index.html` 里的 `data-bind` 兜底版本号、`<code>LOL星轨助手x.xx.exe</code>` 与域名；加 `-Push` 或按脚本提示提交推送。新版首页保留了这些相同的写法，脚本不用改。下面是不用脚本时的手动步骤。

1. **构建**：在 `D:\星轨助手\源码\` 双击 `一键打包.bat`，或运行

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File D:\星轨助手\源码\build-all-in-one.ps1
   ```

   成品输出到 `D:\星轨助手\编译后文件\LOL星轨助手<版本号>.exe`。如果版本号有变，按 `CHANGELOG.md` 约定同步 `package.json` 的 `displayVersion` 与启动器徽章。

2. **替换安装包**：把新 exe 复制到本仓库 `downloads/`，删除旧 exe（仓库只保留当前版本；历史版本靠 `releases.json` 记录，不再提供下载）。

   ```bash
   cp "D:/星轨助手/编译后文件/LOL星轨助手2.74.exe" downloads/
   git rm -q "downloads/LOL星轨助手2.73.exe"   # 旧版本
   ```

3. **算真实哈希与大小**（PowerShell）：

   ```powershell
   Get-FileHash .\LOL星轨助手2.74.exe -Algorithm SHA256
   (Get-Item .\LOL星轨助手2.74.exe).Length
   ```

4. **更新 `updates/latest.json`**（完整示例，把版本号、日期、说明、哈希、大小换成真实值）：

   ```json
   {
     "schema": 1,
     "app": "星轨助手",
     "channel": "stable",
     "version": "2.74",
     "releasedAt": "2027-01-10T12:00:00+08:00",
     "mandatory": false,
     "minSupported": "2.0",
     "notesUrl": "https://lyz0613.cc.cd/",
     "notes": [
       "新增：……",
       "修复：……",
       "优化：……"
     ],
     "assets": {
       "windows-x64": {
         "url": "https://lyz0613.cc.cd/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.74.exe",
         "size": 5342208,
         "sha256": "<Get-FileHash 得到的 64 位十六进制>",
         "mirrors": [
           "https://fastly.jsdelivr.net/gh/781076764/781076764.github.io@main/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.74.exe"
         ],
         "installer": "portable",
         "silentArgs": ""
       }
     }
   }
   ```

   - `url` 里的中文文件名要做百分号编码。新版本号只需把 `2.73` 换成 `2.74`（其余 `LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B` 不变），也可以用命令生成：

     ```bash
     python -c "import urllib.parse;print('https://lyz0613.cc.cd/downloads/'+urllib.parse.quote('LOL星轨助手2.74.exe'))"
     ```

   - `notes` 每条以 `新增：` / `修复：` / `优化：` / `安全：` / `调整：` / `移除：` / `升级：` 开头时，页面会在句首渲染对应的小标签（标签只是配色区分，不加图标）。
   - `mirrors`（可选）是字符串数组，页面会在下载按钮下方渲染为「备用线路」行内链接；当前发布脚本会写入 jsDelivr 与 GitHub Pages 线路。
   - `installer` 可选 `portable`（单文件版，当前使用）、`nsis`、`inno`、`zip`，只影响页面文案。

5. **更新 `updates/releases.json`**：在 `releases` 数组**最前面**插入新版本记录（`version`、`date`、`mandatory`、`minSupported`、`changes`、`assets`）；上一版记录删掉 `assets`（页面会自动显示「旧版本安装包不再提供下载，请下载最新版本。」）。`latest.json` 的 `notes` 建议与数组第一项的 `changes` 保持一致。最新一条会渲染成高亮卡片（版本号用强调色 + 「最新」标记）。

6. **改页面里写死的版本号**：在 `index.html` 搜索 `2.73`（或 `v2.73`）——
   - 快速上手第 1 步里的 `LOL星轨助手2.73.exe` → 新文件名；
   - 首屏 `data-bind` 的兜底默认值（`v2.73`、`2026年12月26日`、`5.1 MB`）→ 新值（可选，JS 加载成功后会被 `latest.json` 覆盖）。

7. **检查并推送**：

   ```bash
   python -m json.tool updates/latest.json > /dev/null && python -m json.tool updates/releases.json > /dev/null && echo "JSON OK"
   git add -A
   git commit -m "release: v2.74"
   git push
   ```

8. **线上验证**（推送后等 1–2 分钟）：

   ```bash
   curl -s "https://lyz0613.cc.cd/updates/latest.json?t=$(date +%s)"
   curl -s -o /dev/null -w "%{http_code} %{size_download}\n" "https://lyz0613.cc.cd/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.74.exe"
   ```

   确认清单是新版本、安装包返回 200 且大小一致；再打开首页强制刷新，看下载卡片与更新日志是否更新。

### 强制更新怎么设

- 单个版本强制：把该版本（`latest.json` 与 `releases.json` 中）的 `mandatory` 设为 `true`，下载卡片与更新日志会显示「强制更新」标识。
- 某条线以下全部强制：把 `minSupported` 调高（如 `"2.10"`），本地版本低于它的客户端必须更新。
- 站点只负责展示标识；真正的强制逻辑要在客户端里实现（见下一节）。

### 发版检查清单

- [ ] 新 exe 已放进 `downloads/`，旧 exe 已删除
- [ ] `latest.json` 的 `version`、`releasedAt`、`notes`、`url` 已更新
- [ ] `size`、`sha256` 是 `Get-FileHash` / `Length` 的真实结果
- [ ] `releases.json` 顶部已插入同一条记录，旧记录已去掉 `assets`
- [ ] `index.html` 里写死的 exe 文件名（及可选的首屏兜底值）已更新
- [ ] 两个 JSON 合法，已推送，线上 `latest.json?t=` 与安装包地址验证通过

## latest.json 字段说明

| 字段 | 含义 |
| --- | --- |
| `schema` | 清单格式版本，当前为 `1` |
| `app` / `channel` | 软件名 `星轨助手`；渠道 `stable` / `beta` |
| `version` | 最新版本号，不带 `v` 前缀（当前 `2.73`，对应 exe `LOL星轨助手2.73.exe`） |
| `releasedAt` | 发布时间（ISO 8601，带时区），页面显示为「发布于 2026年12月26日」 |
| `mandatory` | `true` 时所有旧版本都必须更新 |
| `minSupported` | 低于此版本强制更新（当前 `2.0`） |
| `notesUrl` | 更新日志页地址（指向首页，当前为 `https://lyz0613.cc.cd/`） |
| `notes` | 当前版本的更新说明数组，显示在下载卡片里 |
| `assets.windows-x64` | `url` 下载地址（百分号编码中文文件名）、`mirrors` 备用线路数组（可选）、`size` 字节数、`sha256` 校验值、`installer`（`portable` / `nsis` / `inno` / `zip`）、`silentArgs` |

`updates/releases.json` 顶层是 `{ "schema": 1, "app": "星轨助手", "releases": [ ... ] }`，每条记录的 `assets` 可省略。

## 客户端自动更新

自 **v2.20** 起，启动器已内置自动检查更新与无缝自更新（实现代码在软件仓库 `D:\星轨助手\源码\`，不在本站仓库）：

- 启动后异步读取线上清单，优先访问 `https://lyz0613.cc.cd/updates/latest.json`，并自动降级到 jsDelivr（fastly / testingcf / cdn）与 `781076764.github.io`，大陆网络下不阻塞启动。
- 清单字段保持不变：`version`、`releasedAt`、`notes`、`mandatory`、`minSupported`、`assets.windows-x64.{url,size,sha256}`；发版时照常更新 `latest.json` 即可，网站不需要额外改动。
- 版本号自 2.20 起为两位小数（如 `2.20`、`2.21`、`2.73`）；旧的两段式写法（`2.1`、`2.11`）仍保留在 `releases.json` 历史记录里。
- 升级完成后插件与运行时文件由启动器同步，个人配置保留在 `datastore` 中不受影响。

## 常见问题

**首页下载卡片 / 更新日志显示「无法读取版本清单 / 无法读取更新日志」？**
- 用了 `file://` 双击打开，或 JSON 语法错误。用 `python -m json.tool` 查报错行号（常见：末尾多逗号、中文引号）。
- 确认 `updates/latest.json`、`updates/releases.json` 路径和大小写没变。

**下载按钮 404？**
- 看 `url` 里的版本号与 `downloads/` 里的文件名是否一致（注意 `.exe` 后的百分号编码）。
- 确认 exe 已 `git add` 并推送；新 exe 超过 GitHub 100MB 硬限制时不能放仓库（当前 5.1 MB 没问题），需改用 GitHub Releases 并在 `url` 里填 Release 附件地址。
- 用浏览器直接打开 `url` 验证，或在 PowerShell 里 `curl.exe -I <url>` 看状态码。

**推送后页面没变化？**
- 等 1–2 分钟，去仓库 **Actions** 看 `pages build and deployment` 是否通过。
- 浏览器缓存：`Ctrl + F5`；清单缓存：请求带 `?t=时间戳`；CSS / JS 缓存：把 `index.html` 里的 `?v=` 数字加 1。
- `git status`、`git log --oneline -3` 确认改动已提交推送。

**想换截图或增删预览图？**
- 新截图建议 16:10、宽度 1000–1200px、压缩到 300KB 以内，放进 `assets/screenshots/`。
- 在 `index.html` `#gallery` 里复制/修改一个 `figure.shot`：按钮 `.shot-open` 的 `data-lightbox` 是灯箱大图地址、`data-caption` 是灯箱说明，`img` 的 `alt` 是替代文本，下面 `figcaption` 里 `strong` 是标题、`span` 是副标题。首屏产品图在 `#home` 的 `figure.product-shot`。
- 灯箱和 `updates.js` 里的截图列表不绑定具体张数，增删 `figure.shot` 即可。

**字体没加载 / 生僻字显示成系统字体？**
- `assets/fonts/` 里的 5 个 woff2 是子集化字体：Noto Sans SC 覆盖站点文案 + 常用汉字（GB2312 一级字），JetBrains Mono 只含拉丁字符。出现子集之外的生僻字会回退到系统字体，属正常现象。
- 需要补字时，从 Noto CJK 官方仓库取 `NotoSansSC-{Regular,Medium,Bold}.otf`，用 fonttools 重新子集化：
  `python -m fontTools.subset NotoSansSC-Regular.otf --text-file=chars.txt --flavor=woff2 --layout-features='*' --output-file=assets/fonts/noto-sans-sc-400.woff2`（`chars.txt` 至少包含 `index.html` 与 `updates.js` 里出现的全部汉字，再加 ASCII 与常用标点）。
- 字体走本地路径，不依赖 Google Fonts，国内可正常加载。

**想改导航或删掉某个区块？**
- 导航在 `index.html` 的 `nav#primaryNav`，每项 `href="#区块id"` 必须与对应 `<section id="...">` 一致，否则滚动高亮不生效。
- 删除区块时，把导航里对应链接一并删掉。

**样式错乱？**
- 必须保留 `styles.css` 在 `updates.css` 之前加载且顺序不变；`updates.css` 依赖 `styles.css` 的变量和基础类。主题切换按 `html[data-theme="dark"|"light"]`，偏好存在 `localStorage.theme`。
- 新增样式尽量复用 `styles.css` 顶部的令牌（颜色、圆角、间距 4px 网格、`--ease` 缓动）。

**回滚到上一个版本？**

```bash
git log --oneline -10
git revert <提交号>     # 推荐：生成反向提交，保留历史
git push
```

**想绑定自定义域名？**
1. 域名服务商处添加 CNAME 记录指向 `781076764.github.io`。
2. 仓库根目录新建 `CNAME` 文件，内容只写域名（如 `www.yourdomain.com`），提交推送。
3. 仓库 **Settings → Pages → Custom domain** 填域名并 Save，校验通过后勾选 **Enforce HTTPS**。
4. 同步修改：`updates/latest.json` 的 `url`、`notesUrl`，`updates/releases.json` 的 `url`，`index.html` 的 `og:url` / `og:image`，以及本手册里的地址。
