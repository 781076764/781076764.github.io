# 星轨助手官网 · 维护手册

星轨助手（英雄联盟客户端增强助手）的官网与下载页。纯静态 HTML / CSS / JS，零依赖零构建，推送到 GitHub 即自动发布到 GitHub Pages。首页同时承担「产品介绍 + 下载 + 更新日志」，版本数据来自 `updates/*.json`，安装包放在 `downloads/`。

本仓库的本地目录是 **`D:\星轨助手\网站\`**（与 `源码\`、`编译后文件\` 同级），下文所有命令都在该目录执行。

## 线上地址

| 内容 | 地址 |
| --- | --- |
| 官网首页（下载 / 更新日志） | https://781076764.github.io/ |
| 客户端读取的最新版本清单 | https://781076764.github.io/updates/latest.json |
| 更新日志数据源 | https://781076764.github.io/updates/releases.json |
| 当前安装包下载地址 | https://781076764.github.io/downloads/LOL星轨助手2.11.exe |
| GitHub 仓库（`main` 分支根目录发布） | https://github.com/781076764/781076764.github.io |
| 构建/发布记录 | https://github.com/781076764/781076764.github.io/actions |

> 旧地址 `/updates.html` 仍然可用，它是一个立即跳转到首页的过渡页。

## 目录结构

```
D:\星轨助手\网站\         # 本仓库根目录（Git 仓库）
├── index.html            # 官网首页：首屏 / 功能特性 / 界面预览 / 快速上手 / 下载 / 更新日志 / FAQ
├── updates.html          # 旧地址兼容页：meta refresh + 脚本跳转到首页（保留 hash）
├── styles.css            # 公共样式：主题变量、导航、按钮、首屏基础布局、页脚、动效
├── updates.css           # 官网专属样式：首屏截图、功能卡、预览墙、灯箱、步骤卡、下载卡、更新日志、FAQ
├── script.js             # 公共交互：主题切换、移动菜单、滚动出现动画、导航高亮
├── updates.js            # 官网数据与交互：渲染 latest/releases、首屏版本绑定、图片灯箱、复制
├── updates/
│   ├── latest.json       # 给客户端和首页下载卡片读的「最新版本清单」
│   └── releases.json     # 更新日志页读的「历史版本数组」（倒序，第一项为最新）
├── assets/
│   ├── star.png          # 品牌图标（导航 logo、favicon 回退）
│   ├── header.png        # 星空横幅（下载卡片顶部背景）
│   └── screenshots/      # 界面预览截图（8 张，源文件来自软件目录 ui-work/preview）
├── downloads/
│   └── LOL星轨助手2.11.exe   # 当前提供下载的单文件版（4.6 MB）
├── favicon.ico           # 站点图标
├── .nojekyll             # 跳过 Jekyll，原样发布
├── .gitignore            # 忽略 .workbuddy/、_check/ 等
└── README.md             # 本手册
```

素材来源（软件目录 `D:\星轨助手\`，只读取复制到 `D:\星轨助手\网站\`，未改动源码与成品）：

- 截图：`编译后文件/ui-work/preview/`（`bench.png → panel.png`、`hex-integrated.jpg → hex-recommend.jpg`、`hex-ranking.jpg`、`team.png`、`social.png`、`settings.png`、`dock.png`、`launcher.png`）
- 图标与横幅：`编译后文件/ui-work/art/star.png`、`star.ico → favicon.ico`、`header.png`
- 安装包：`编译后文件/LOL星轨助手2.11.exe`
- 文案来源：`D:\星轨助手\CHANGELOG.md` 与 `编译后文件/README.md`

## 日常修改速查

| 想改什么 | 改哪里 | 怎么找 |
| --- | --- | --- |
| 首屏大标题、副标题、简介、按钮文案 | `index.html` 首屏 `#home` | `hero-copy` 里的 `h1`、`hero-role`、`hero-desc`、`hero-cta` |
| 首屏统计数字 `17` | `index.html` `#home` | `hero-stats`（另外两项由 `latest.json` 自动填充） |
| 首屏的版本 / 日期 / 体积 | `updates/latest.json` | 页面用 `data-bind="version" / "date" / "size"` 自动回填；HTML 里的默认值只是加载前兜底 |
| 功能特性 6 张卡片 | `index.html` `#features` | 每张是 `article.feature-card`：图标 `<svg>` + `h3` + `p`，复制整块即可增删 |
| 界面预览截图与说明 | `assets/screenshots/` + `index.html` `#gallery` | 换图保持文件名即可；或改 `figure.gallery-item` 里的 `img src/alt`、按钮 `data-caption`、`figcaption` |
| 快速上手三步与提示条 | `index.html` `#start` | `article.step-card`（01/02/03）与 `div.notice`；注意第 1 步里写死的 exe 文件名要随版本改 |
| 常见问题 | `index.html` `#faq` | 每个问题是 `details.faq-item`，`summary` 写问题、`div.faq-body` 写答案；第一项带 `open` 默认展开 |
| 下载卡片 / 更新日志 | `updates/latest.json`、`updates/releases.json` | 页面自动渲染，不要在 HTML 里手改卡片 |
| 下载区标题与说明 | `index.html` `#download` 的 `section-head` | 搜索 `获取星轨助手` |
| 主题色、渐变、字体 | `styles.css` 顶部 | `:root` 的 `--accent`、`--accent-2`、`--gradient`、`--font-sans` |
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

1. **构建**：在 `D:\星轨助手\源码\` 双击 `一键打包.bat`，或运行

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File D:\星轨助手\源码\build-all-in-one.ps1
   ```

   成品输出到 `D:\星轨助手\编译后文件\LOL星轨助手<版本号>.exe`。如果版本号有变，按 `CHANGELOG.md` 约定同步 `package.json` 的 `displayVersion` 与启动器徽章。

2. **替换安装包**：把新 exe 复制到本仓库 `downloads/`，删除旧 exe（仓库只保留当前版本；历史版本靠 `releases.json` 记录，不再提供下载）。

   ```bash
   cp "D:/星轨助手/编译后文件/LOL星轨助手2.12.exe" downloads/
   git rm -q "downloads/LOL星轨助手2.11.exe"   # 旧版本
   ```

3. **算真实哈希与大小**（PowerShell）：

   ```powershell
   Get-FileHash .\LOL星轨助手2.12.exe -Algorithm SHA256
   (Get-Item .\LOL星轨助手2.12.exe).Length
   ```

4. **更新 `updates/latest.json`**（完整示例，把版本号、日期、说明、哈希、大小换成真实值）：

   ```json
   {
     "schema": 1,
     "app": "星轨助手",
     "channel": "stable",
     "version": "2.12",
     "releasedAt": "2027-01-10T12:00:00+08:00",
     "mandatory": false,
     "minSupported": "2.0",
     "notesUrl": "https://781076764.github.io/",
     "notes": [
       "新增：……",
       "修复：……",
       "优化：……"
     ],
     "assets": {
       "windows-x64": {
         "url": "https://781076764.github.io/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.12.exe",
         "size": 4844032,
         "sha256": "<Get-FileHash 得到的 64 位十六进制>",
         "installer": "portable",
         "silentArgs": ""
       }
     }
   }
   ```

   - `url` 里的中文文件名要做百分号编码。新版本号只需把 `2.11` 换成 `2.12`（其余 `LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B` 不变），也可以用命令生成：

     ```bash
     python -c "import urllib.parse;print('https://781076764.github.io/downloads/'+urllib.parse.quote('LOL星轨助手2.12.exe'))"
     ```

   - `notes` 每条以 `新增：` / `修复：` / `优化：` / `安全：` / `调整：` 开头时，页面会自动加彩色标签。
   - `installer` 可选 `portable`（单文件版，当前使用）、`nsis`、`inno`、`zip`，只影响页面文案。

5. **更新 `updates/releases.json`**：在 `releases` 数组**最前面**插入新版本记录（`version`、`date`、`mandatory`、`minSupported`、`changes`、`assets`）；上一版记录删掉 `assets`（页面会自动显示「旧版本安装包不再提供下载」）。`latest.json` 的 `notes` 建议与数组第一项的 `changes` 保持一致。

6. **改页面里写死的版本号**：在 `index.html` 搜索 `2.11`——
   - 快速上手第 1 步里的 `LOL星轨助手2.11.exe` → 新文件名；
   - 首屏 `data-bind` 的兜底默认值（`v2.11`、`2026年12月18日`、`4.6 MB`）→ 新值（可选，JS 加载成功后会被 `latest.json` 覆盖）。

7. **检查并推送**：

   ```bash
   python -m json.tool updates/latest.json > /dev/null && python -m json.tool updates/releases.json > /dev/null && echo "JSON OK"
   git add -A
   git commit -m "release: v2.12"
   git push
   ```

8. **线上验证**（推送后等 1–2 分钟）：

   ```bash
   curl -s "https://781076764.github.io/updates/latest.json?t=$(date +%s)"
   curl -s -o /dev/null -w "%{http_code} %{size_download}\n" "https://781076764.github.io/downloads/LOL%E6%98%9F%E8%BD%A8%E5%8A%A9%E6%89%8B2.12.exe"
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
| `version` | 最新版本号，不带 `v` 前缀（当前 `2.11`，对应 exe `LOL星轨助手2.11.exe`） |
| `releasedAt` | 发布时间（ISO 8601，带时区），页面显示为「发布于 2026年12月18日」 |
| `mandatory` | `true` 时所有旧版本都必须更新 |
| `minSupported` | 低于此版本强制更新（当前 `2.0`） |
| `notesUrl` | 更新日志页地址（指向首页） |
| `notes` | 当前版本的更新说明数组，显示在下载卡片里 |
| `assets.windows-x64` | `url` 下载地址（百分号编码中文文件名）、`size` 字节数、`sha256` 校验值、`installer`（`portable` / `nsis` / `inno` / `zip`）、`silentArgs` |

`updates/releases.json` 顶层是 `{ "schema": 1, "app": "星轨助手", "releases": [ ... ] }`，每条记录的 `assets` 可省略。

## 客户端自动更新（尚未实现）

站点已经把客户端需要的东西准备好了：`updates/latest.json` 可被程序直接读取，安装包与 sha256 公开可下载。以后要在启动器里加入检查更新，按下面的逻辑实现即可（目前软件 `D:\星轨助手\` 目录里的代码还没有这段）：

- 请求 `GET https://781076764.github.io/updates/latest.json?t=<毫秒时间戳>`，加时间戳绕开 GitHub Pages 约 10 分钟的 CDN 缓存；启动时检查一次，之后每 24 小时一次，失败静默重试。
- 比较版本号（`2.11` 这种两段式按数字逐段比较：`2.12 > 2.11`，`2.9 < 2.11`）；低于 `minSupported` 或 `mandatory` 为 `true` 时不得跳过。
- 下载到 `%TEMP%`，计算 SHA-256 与清单 `sha256` 比对，不一致删除并报错；一致后以管理员权限运行 `LOL星轨助手<新版本>.exe`，或直接提示用户下载。
- 升级完成后提醒用户点击「一键启用 / 更新内置插件」，配置保留在 `datastore` 中不受影响。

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
- 在 `index.html` `#gallery` 里复制/修改一个 `figure.gallery-item`：按钮 `data-caption` 是灯箱说明，`img` 的 `alt` 是替代文本，下面 `figcaption` 是卡片标题与副标题。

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
