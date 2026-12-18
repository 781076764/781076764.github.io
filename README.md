# 星轨助手官网 · 维护手册

星轨助手（英雄联盟客户端增强助手）的官网与下载页。纯静态 HTML / CSS / JS，零依赖零构建，推送到 GitHub 即自动发布到 GitHub Pages。首页同时承担「产品介绍 + 下载 + 更新日志」，版本数据来自 `updates/*.json`，安装包放在 `downloads/`。

本仓库的本地目录是 **`D:\星轨助手\网站\`**（与 `源码\`、`编译后文件\` 同级），下文所有命令都在该目录执行。

## 线上地址

| 内容 | 地址 |
| --- | --- |
| 官网首页（下载 / 更新日志） | https://lyz0613.cc.cd/ |
| 客户端读取的最新版本清单 | https://lyz0613.cc.cd/updates/latest.json |
| 更新日志数据源 | https://lyz0613.cc.cd/updates/releases.json |
| 当前安装包下载地址 | https://lyz0613.cc.cd/downloads/LOL星轨助手2.20.exe |
| GitHub 仓库（`main` 分支根目录发布） | https://github.com/781076764/781076764.github.io |
| 构建/发布记录 | https://github.com/781076764/781076764.github.io/actions |

> 自定义域名 `lyz0613.cc.cd` 由仓库根目录的 `CNAME` 绑定；旧的 `781076764.github.io` 地址会自动 301 跳转过来，仍然可用。旧地址 `/updates.html` 是一个立即跳转到首页的过渡页。

## 目录结构

```
D:\星轨助手\网站\         # 本仓库根目录（Git 仓库）
├── index.html            # 官网首页：日蚀首屏（右侧下载卡片）/ 跑马灯 / 功能 Bento / 横向预览 / 快速上手 / 更新日志 / FAQ
├── updates.html          # 旧地址兼容页：meta refresh + 脚本跳转到首页（保留 hash）
├── styles.css            # 全局设计系统：明暗主题令牌、排版、导航、胶囊按钮、滚动进度、提示、通用动效
├── updates.css           # 页面区块样式：日蚀首屏、跑马灯、Bento 卡、粘性横向预览、灯箱、步骤、下载卡、更新日志、FAQ、页脚
├── script.js             # 交互：主题切换、菜单、出现动画、星空画布、标题拆字、数字滚动、聚光卡、横向预览驱动
├── updates.js            # 数据与交互：渲染 latest/releases、备用线路、首屏版本绑定、图片灯箱、复制
├── updates/
│   ├── latest.json       # 给客户端和首页下载卡片读的「最新版本清单」
│   └── releases.json     # 更新日志页读的「历史版本数组」（倒序，第一项为最新）
├── assets/
│   ├── star.png          # 品牌图标（导航 logo、favicon 回退）
│   ├── header.png        # 星空横幅（备用素材，当前首页未直接引用）
│   └── screenshots/      # 界面预览截图（8 张，源文件来自软件目录 ui-work/preview）
├── downloads/
│   └── LOL星轨助手2.20.exe   # 当前提供下载的单文件版（4.6 MB）
├── favicon.ico           # 站点图标
├── .nojekyll             # 跳过 Jekyll，原样发布
├── .gitignore            # 忽略 .workbuddy/、_check/ 等
└── README.md             # 本手册
```

素材来源（软件目录 `D:\星轨助手\`，只读取复制到 `D:\星轨助手\网站\`，未改动源码与成品）：

- 截图：`编译后文件/ui-work/preview/`（`bench.png → panel.png`、`hex-integrated.jpg → hex-recommend.jpg`、`hex-ranking.jpg`、`team.png`、`social.png`、`settings.png`、`dock.png`、`launcher.png`）
- 图标与横幅：`编译后文件/ui-work/art/star.png`、`star.ico → favicon.ico`、`header.png`
- 安装包：`编译后文件/LOL星轨助手2.20.exe`
- 文案来源：`D:\星轨助手\CHANGELOG.md` 与 `编译后文件/README.md`

## 日常修改速查

| 想改什么 | 改哪里 | 怎么找 |
| --- | --- | --- |
| 首屏大标题、副标题、简介、按钮文案 | `index.html` 首屏 `#home` | `h1.hero-title`、`p.hero-tagline`、`p.hero-desc`、`div.hero-actions`（标题由脚本拆字入场，文字直接写在 `h1` 里即可） |
| 首屏底部数据条（17 / 4.6 MB / v2.20 / 发布日期） | `index.html` `#home` | `hero-stats`（版本、体积、日期由 `latest.json` 自动填充）；功能区的数字改 `#features` 的 `.metrics [data-count]` |
| 首屏日蚀光环 | `updates.css` 第 1 节 + `index.html` 的 `div.eclipse` | 圆盘大小改 `.eclipse` 的 `width`；环的粗细与亮度改 `.eclipse` 的 `--rim`、`.eclipse-ring`、`.eclipse-bloom` |
| 首屏的版本 / 日期 / 体积 | `updates/latest.json` | 页面用 `data-bind="version" / "date" / "size"` 自动回填；HTML 里的默认值只是加载前兜底 |
| 功能特性 6 张卡片 | `index.html` `#features` | 每张是 `article.bento-card`：`header.b-head`（编号、图标 `<svg>`、`h3`）+ `p.b-copy` + 示意块（`pool-demo` / `hex-demo` / `tier-ladder` / `flow` / `runner-demo` / `tag-cloud`），`b-span-7` 与 `b-span-5` 控制宽度 |
| 跑马灯文字 | `index.html` 的 `div.marquee` | `.marquee-group` 整组复制两份保持首尾衔接，改文字时两份一起改 |
| 界面预览截图与说明 | `assets/screenshots/` + `index.html` `#gallery` | 换图保持文件名即可；或改 `figure.h-card` 里的 `img src/alt`、按钮 `data-caption`、`figcaption` 的 `.h-no` / 标题 / 副标题。电脑端由 `script.js` 驱动粘性横向滚动，屏幕 ≤900px 自动变为手指横向滑动 |
| 快速上手三步与提示条 | `index.html` `#start` | `article.step-row`（01/02/03）与 `div.notice`；注意第 1 步里写死的 exe 文件名要随版本改 |
| 常见问题 | `index.html` `#faq` | 每个问题是 `details.faq-item`，`summary` 写问题、`div.faq-body` 写答案；第一项带 `open` 默认展开 |
| 下载卡片 / 更新日志 | `updates/latest.json`、`updates/releases.json` | 页面自动渲染，不要在 HTML 里手改卡片 |
| 首屏右侧下载卡片 | `index.html` 首屏 `aside#download` + `updates.js` | 卡片宿主是 `#latestMount[data-variant="hero"]`，由 `renderLatest` 的 hero 分支渲染：徽章日期 → 标题 → 下载按钮 + 备用线路 → 更新说明（完整展开，不截断，不显示顶部横幅与 SHA-256 行）→ 环境说明；样式在 `updates.css` 搜 `首屏右侧下载卡片`，矮屏（高 ≤880px）自动压缩、≤800px 隐藏环境说明，中宽屏（981–1180px）右栏收窄至 480px |
| 主题色、渐变、字体 | `styles.css` 顶部 | `:root` 与 `html[data-theme="dark"` / `html[data-theme="light"]` 里的 `--accent`、`--accent-2`、`--gradient`、`--font-sans`；浅色主题下首屏文字反白规则在 `updates.css` 里搜 `浅色主题下日蚀` |
| 站点标题、描述、分享图 | `index.html` `<head>` | `title`、`description`、`og:*` |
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

## 发布新版本

发版 = **构建 → 替换 `downloads/` 里的 exe → 改两个 JSON → 改页面里写死的版本号 → 推送**。以下命令均在 `D:\星轨助手\网站\` 目录执行。

> 也可以直接用软件目录里的自动脚本：`D:\星轨助手\源码\一键发布更新.bat`（内部调用 `publish-website.ps1`）。它会替换 `downloads/` 安装包、计算 size 与 SHA-256、生成 `mirrors` 备用线路、更新 `updates/latest.json` 与 `updates/releases.json`，并同步 `index.html` 里的 `data-bind` 兜底版本号、`<code>LOL星轨助手x.xx.exe</code>` 与域名；加 `-Push` 或按脚本提示提交推送。下面是不用脚本时的手动步骤。

1. **构建**：在 `D:\星轨助手\源码\` 双击 `一键打包.bat`，或运行

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File D:\星轨助手\源码\build-all-in-one.ps1
   ```

   成品输出到 `D:\星轨助手\编译后文件\LOL星轨助手<版本号>.exe`。如果版本号有变，按 `CHANGELOG.md` 约定同步 `package.json` 的 `displayVersion` 与启动器徽章。

2. **替换安装包**：把新 exe 复制到本仓库 `downloads/`，删除旧 exe（仓库只保留当前版本；历史版本靠 `releases.json` 记录，不再提供下载）。

   ```bash
   cp "D:/星轨助手/编译后文件/LOL星轨助手2.21.exe" downloads/
   git rm -q "downloads/LOL星轨助手2.20.exe"   # 旧版本
   ```

3. **算真实哈希与大小**（PowerShell）：

   ```powershell
   Get-FileHash .\LOL星轨助手2.21.exe -Algorithm SHA256
   (Get-Item .\LOL星轨助手2.21.exe).Length
   ```

4. **更新 `updates/latest.json`**（完整示例，把版本号、日期、说明、哈希、大小换成真实值）：

   ```json
   {
     "schema": 1,
     "app": "星轨助手",
     "channel": "stable",
     "version": "2.21",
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
         "url": "https://lyz0613.cc.cd/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.21.exe",
         "size": 4844032,
         "sha256": "<Get-FileHash 得到的 64 位十六进制>",
         "mirrors": [
           "https://fastly.jsdelivr.net/gh/781076764/781076764.github.io@main/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.21.exe"
         ],
         "installer": "portable",
         "silentArgs": ""
       }
     }
   }
   ```

   - `url` 里的中文文件名要做百分号编码。新版本号只需把 `2.20` 换成 `2.21`（其余 `LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B` 不变），也可以用命令生成：

     ```bash
     python -c "import urllib.parse;print('https://lyz0613.cc.cd/downloads/'+urllib.parse.quote('LOL星轨助手2.21.exe'))"
     ```

   - `notes` 每条以 `新增：` / `修复：` / `优化：` / `安全：` / `调整：` 开头时，页面会自动加彩色标签。
   - `mirrors`（可选）是字符串数组，页面会在下载按钮下方渲染为「备用线路」小链接；当前发布脚本会写入 jsDelivr 与 GitHub Pages 线路。
   - `installer` 可选 `portable`（单文件版，当前使用）、`nsis`、`inno`、`zip`，只影响页面文案。

5. **更新 `updates/releases.json`**：在 `releases` 数组**最前面**插入新版本记录（`version`、`date`、`mandatory`、`minSupported`、`changes`、`assets`）；上一版记录删掉 `assets`（页面会自动显示「旧版本安装包不再提供下载」）。`latest.json` 的 `notes` 建议与数组第一项的 `changes` 保持一致。

6. **改页面里写死的版本号**：在 `index.html` 搜索 `2.20`——
   - 快速上手第 1 步里的 `LOL星轨助手2.20.exe` → 新文件名；
   - 首屏 `data-bind` 的兜底默认值（`v2.20`、`2026年12月19日`、`4.6 MB`）→ 新值（可选，JS 加载成功后会被 `latest.json` 覆盖）。

7. **检查并推送**：

   ```bash
   python -m json.tool updates/latest.json > /dev/null && python -m json.tool updates/releases.json > /dev/null && echo "JSON OK"
   git add -A
   git commit -m "release: v2.21"
   git push
   ```

8. **线上验证**（推送后等 1–2 分钟）：

   ```bash
   curl -s "https://lyz0613.cc.cd/updates/latest.json?t=$(date +%s)"
   curl -s -o /dev/null -w "%{http_code} %{size_download}\n" "https://lyz0613.cc.cd/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.21.exe"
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
| `version` | 最新版本号，不带 `v` 前缀（当前 `2.20`，对应 exe `LOL星轨助手2.20.exe`） |
| `releasedAt` | 发布时间（ISO 8601，带时区），页面显示为「发布于 2026年12月19日」 |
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
- 版本号自 2.20 起为两位小数（如 `2.20`、`2.21`）；旧的两段式写法（`2.1`、`2.11`）仍保留在 `releases.json` 历史记录里。
- 升级完成后插件与运行时文件由启动器同步，个人配置保留在 `datastore` 中不受影响。

## 常见问题

**首页下载卡片 / 更新日志显示「无法读取版本清单 / 无法读取更新日志」？**
- 用了 `file://` 双击打开，或 JSON 语法错误。用 `python -m json.tool` 查报错行号（常见：末尾多逗号、中文引号）。
- 确认 `updates/latest.json`、`updates/releases.json` 路径和大小写没变。

**下载按钮 404？**
- 看 `url` 里的版本号与 `downloads/` 里的文件名是否一致（注意 `.exe` 后的百分号编码）。
- 确认 exe 已 `git add` 并推送；新 exe 超过 GitHub 100MB 硬限制时不能放仓库（当前 4.6MB 没问题），需改用 GitHub Releases 并在 `url` 里填 Release 附件地址。
- 用浏览器直接打开 `url` 验证，或在 PowerShell 里 `curl.exe -I <url>` 看状态码。

**推送后页面没变化？**
- 等 1–2 分钟，去仓库 **Actions** 看 `pages build and deployment` 是否通过。
- 浏览器缓存：`Ctrl + F5`；清单缓存：请求带 `?t=时间戳`。
- `git status`、`git log --oneline -3` 确认改动已提交推送。

**想换截图或增删预览图？**
- 新截图建议 16:10、宽度 1000–1200px、压缩到 300KB 以内，放进 `assets/screenshots/`。
- 在 `index.html` `#gallery` 里复制/修改一个 `figure.h-card`：按钮 `data-caption` 是灯箱说明，`img` 的 `alt` 是替代文本，下面 `figcaption` 里 `.h-no` 是序号，`strong` 是标题、`small` 是副标题。

**想改导航或删掉某个区块？**
- 导航在 `index.html` 的 `nav#primaryNav`，每项 `href="#区块id"` 必须与对应 `<section id="...">` 一致，否则滚动高亮不生效。
- 删除区块时，把导航里对应链接一并删掉。

**样式错乱？**
- 必须保留 `styles.css` 在 `updates.css` 之前加载且顺序不变；`updates.css` 依赖 `styles.css` 的变量和基础类。主题切换按 `html[data-theme="dark"|"light"]`，偏好存在 `localStorage.theme`。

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
