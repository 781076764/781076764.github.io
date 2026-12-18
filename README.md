# 个人主页 + 软件更新页 · 维护手册

零依赖、零构建的静态站点：纯 HTML / CSS / JS 手写，推送到 GitHub 即自动发布到 GitHub Pages。这份 README 面向**以后回来改东西**：先看「日常更新三步走」和「高频改动速查」，发布软件版本看「发布新版本」，出问题看「常见问题」。

## 线上地址

| 内容 | 地址 |
| --- | --- |
| 个人主页 | https://781076764.github.io/ |
| 软件下载与更新日志页 | https://781076764.github.io/updates.html |
| 客户端读取的最新版本清单 | https://781076764.github.io/updates/latest.json |
| GitHub 仓库（`main` 分支根目录发布） | https://github.com/781076764/781076764.github.io |
| 构建/发布记录 | https://github.com/781076764/781076764.github.io/actions |

## 日常更新三步走

```bash
# 在项目根目录（本 README 所在目录）执行

# 1. 改完文件后先本地预览（见下方「本地预览」），确认没问题

# 2. 提交
git add -A
git commit -m "update: 更新项目经历"

# 3. 推送，1–2 分钟后自动发布
git push
```

发布后验证：打开对应页面强制刷新（`Ctrl + F5`），或命令行看状态码：

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://781076764.github.io/
curl -s -o /dev/null -w "%{http_code}\n" https://781076764.github.io/updates.html
curl -s "https://781076764.github.io/updates/latest.json?t=$(date +%s)"
```

> 不需要再动仓库的 Pages 设置，也不需要手动触发构建。若推送后 5 分钟仍没变化，去仓库的 **Actions** 页看 `pages build and deployment` 是否失败，或到 **Settings → Pages** 确认 Source 仍为 `Deploy from a branch` → `main` → `/ (root)`。

## 高频改动速查

所有页面文字都在 HTML 里直接改，不需要编译。用编辑器的全局搜索定位最快。

| 想改什么 | 改哪里 | 怎么找 |
| --- | --- | --- |
| 姓名、缩写、站点标题 | `index.html`、`updates.html` | 搜索 `林一舟`（导航、首屏、关于、联系、页脚、`<title>`、`og:*`）和 `LY`（导航 logo、首屏头像、更新页 logo）；标题里的 `L`/`N` 是 favicon 里的字母 |
| 首屏职位、简介、3 个数字 | `index.html` Hero 区 | 搜索 `hero-role`、`hero-desc`、`hero-stats` |
| 首屏右侧浮动标签 | `index.html` Hero 区末尾 | 搜索 `float-chip`（`chip-1/2/3`） |
| 关于我、右侧信息卡 | `index.html` `#about` | 搜索 `关于我`、`facts` |
| 技能分组与标签 | `index.html` `#skills` | 每张卡是 `article.skill-card`，标签是 `<span class="tag">`，增删即可 |
| 项目卡片 | `index.html` `#projects` | 复制一整块 `<article class="project-card" data-cat="...">…</article>`；`data-cat` 取 `web` / `oss` / `design`，对应筛选按钮的 `data-filter`；链接在 `a.proj-link` 的 `href` |
| 工作/学习经历 | `index.html` `#experience` | 每段是 `li.tl-item`，按时间倒序排，复制一整块修改 |
| 邮箱 | `index.html` | 搜索 `hello@example.com` 全部替换，共 4 处：信息卡文本、联系区「发送邮件」按钮、复制按钮的 `data-email`、社交栏邮箱图标；更新页无邮箱 |
| 社交图标链接 | `index.html` `#contact` | `div.socials` 里的 3 个 `<a>`（GitHub / 博客 / 邮箱） |
| 主题色、字体 | `styles.css` 顶部 | `:root` 里的 `--accent`、`--accent-2`、`--gradient`、`--font-sans`；浅色主题变量在 `html[data-theme="light"]` |
| 更新页文案、软件名 | `updates.html` | 搜索 `Nebula Desktop`；首页页脚入口是 `index.html` 里的 `href="updates.html"` |
| 首页导航增删项 | `index.html` 的 `nav#primaryNav` | 每项 `<a href="#区块id">文字</a>`，`#区块id` 必须与对应 `<section id="...">` 一致，否则滚动高亮不生效 |
| 项目卡片渐变图标字母 | `index.html` | 项目卡片里的 `<span class="proj-icon">N</span>`，改单个大写字母即可 |

## 本地预览

```bash
# 方式一：Python（推荐）
python -m http.server 8000
# 浏览器打开 http://localhost:8000/ 和 http://localhost:8000/updates.html

# 方式二：Node
npx serve .
```

- 首页 `index.html` 可以直接双击打开；**更新页 `updates.html` 必须通过 HTTP 服务访问**，因为它用 `fetch` 读取 `updates/*.json`，用 `file://` 双击打开会被浏览器拦截并显示「无法读取版本清单」。
- 改完 JSON 后先用 `python -m json.tool updates/latest.json` 检查语法，再刷新页面（`Ctrl + F5` 跳过缓存）。
- 本地预览服务器只用于看效果，不需要提交或关闭远程任何东西。

## 发布软件新版本（Windows）

客户端读 `updates/latest.json` 检查更新；`updates.html` 读 `updates/latest.json` 显示最新版本卡、读 `updates/releases.json` 显示历史版本列表。所以**发布一个版本 = 上传安装包到 GA Release + 改两个 JSON + 推送**。

1. 构建安装包，在软件仓库创建 Release（标签如 `v1.4.2`），把 exe 上传为附件。安装包不要放进本仓库（Pages 站点建议不超过 1GB，Release 单文件上限 2GB 且不占站点配额）。
2. 在 Windows PowerShell 算出真实哈希与大小（**当前 JSON 里的 sha256 是占位值，必须替换**）：

   ```powershell
   Get-FileHash .\NebulaDesktop-1.4.2-x64-setup.exe -Algorithm SHA256
   (Get-Item .\NebulaDesktop-1.4.2-x64-setup.exe).Length
   Get-FileHash .\NebulaDesktop-1.4.2-arm64-setup.exe -Algorithm SHA256
   (Get-Item .\NebulaDesktop-1.4.2-arm64-setup.exe).Length
   ```

3. 改 `updates/latest.json`：

   ```json
   {
     "schema": 1,
     "app": "Nebula Desktop",
     "channel": "stable",
     "version": "1.4.3",
     "releasedAt": "2027-01-10T10:00:00+08:00",
     "mandatory": false,
     "minSupported": "1.2.0",
     "notesUrl": "https://781076764.github.io/updates.html",
     "notes": [
       "新增：……",
       "修复：……",
       "优化：……"
     ],
     "assets": {
       "windows-x64": {
         "url": "https://github.com/781076764/<软件仓库>/releases/download/v1.4.3/<安装包文件名>.exe",
         "size": 48213248,
         "sha256": "<Get-FileHash 得到的 64 位十六进制>",
         "installer": "nsis",
         "silentArgs": "/S"
       }
     }
   }
   ```

   `notes` 每条以 `新增：` / `修复：` / `优化：` / `安全：` / `调整：` 开头时，更新页会自动加彩色标签；其他前缀按普通文本显示。

4. 在 `updates/releases.json` 的 `releases` 数组**最前面**插入一条新版本记录（字段：`version`、`date`（`YYYY-MM-DD`）、`mandatory`、`minSupported`、`changes`、`assets`），与 `latest.json` 保持一致。页面里的「最新」标签取数组第一项；历史版本只留最近几个即可，更早的删掉或只留记录。

5. 提交推送（消息建议带版本号）：

   ```bash
   python -m json.tool updates/latest.json > /dev/null && python -m json.tool updates/releases.json > /dev/null && echo "JSON OK"
   git add updates && git commit -m "release: v1.4.3" && git push
   ```

6. 线上验证：

   ```bash
   curl -s "https://781076764.github.io/updates/latest.json?t=$(date +%s)"
   ```

   确认返回的是新版本号、真实 sha256 和可访问的 URL，再打开 `https://781076764.github.io/updates.html` 强制刷新检查。

### 强制更新怎么设

- **单个版本强制**：把该版本（`latest.json` 和 `releases.json` 中）的 `mandatory` 设为 `true`，客户端不得跳过。
- **某条线以下全部强制**：把 `minSupported` 调高（如 `"1.3.0"`），本地版本低于它的客户端即使 `mandatory: false` 也必须更新。
- 客户端判定逻辑：`本地版本 < version` 才提示；`本地版本 < minSupported` 或 `mandatory === true` 时隐藏「稍后 / 忽略」。

### latest.json 字段说明

| 字段 | 含义 |
| --- | --- |
| `schema` | 清单格式版本，当前为 `1`，结构不兼容变更时递增 |
| `app` / `channel` | 软件名；发布渠道（`stable` / `beta`），可供客户端区分 |
| `version` | 最新版本号，严格使用 `主版本.次版本.修订号`（semver），不要带 `v` 前缀 |
| `releasedAt` | 发布时间（ISO 8601，带时区） |
| `mandatory` | `true` 时所有旧版本都必须更新 |
| `minSupported` | 低于此版本强制更新 |
| `notesUrl` | 更新日志页地址 |
| `notes` | 更新说明数组，显示在最新版本卡片里 |
| `assets.<平台>` | 安装包信息：`url` 下载地址、`size` 字节数、`sha256` 校验值、`installer`（`nsis` / `inno`）、`silentArgs`（NSIS `/S`，Inno `/VERYSILENT /NORESTART`） |

### 客户端接入要点（给写客户端时对照）

- 请求清单用 `GET .../updates/latest.json?t=<当前毫秒时间戳>`，绕开 GitHub Pages 约 10 分钟的 CDN 缓存；启动检查一次，之后每 24 小时一次，失败静默重试。
- 下载到 `%TEMP%`，算 SHA-256 与清单 `sha256` 比对，不一致就删文件报错；更严格可对安装包做代码签名（signtool）并验签。
- 安装：静默参数执行安装器，等进程退出后重启自身；需管理员权限时提权；升级前提醒保存工作。
- 当前**还没有**客户端检查更新代码，只有清单与下载页。以后要写客户端（C# / C++ / Python / Electron 等）时按上面三步实现即可。

### 发版检查清单

- [ ] 安装包已上传到 Release，浏览器直接点 `url` 能下载
- [ ] `latest.json` 的 `version`、`releasedAt`、`notes` 已更新
- [ ] `size`、`sha256` 已替换为 `Get-FileHash` / `Length` 的真实结果（不是示例值）
- [ ] `releases.json` 顶部已插入同一条记录，`version` 与 `latest.json` 一致
- [ ] 两个 JSON 语法合法（`python -m json.tool` 通过）
- [ ] 已 `git push`，且 `latest.json?t=时间戳` 拉到的已是新版本

## 文件地图与数据流

```
.
├── index.html          # 个人主页：Hero / 关于 / 技能 / 项目 / 经历 / 联系
├── updates.html        # 软件下载与更新日志页（标题、导航、接入说明）
├── styles.css          # 全站公共样式：CSS 变量、导航、按钮、卡片、动画、响应式
├── updates.css         # 更新页专用样式（最新版本卡、下载按钮、哈希行、更新日志）
├── script.js           # 全站公共交互：主题切换、移动菜单、滚动出现、导航高亮、筛选、复制邮箱
├── updates.js          # 更新页：读取两份 JSON、渲染卡片/日志、复制哈希与清单地址
├── updates/
│   ├── latest.json     # 客户端读的最新版本清单
│   └── releases.json   # 更新日志页读的历史版本数组（倒序，第一项为最新）
├── .nojekyll           # 跳过 Jekyll，原样发布静态文件
├── .gitignore          # 忽略 .workbuddy/、_check/、系统文件
└── README.md           # 本手册
```

```
index.html   ── styles.css ── script.js
updates.html ── styles.css + updates.css ── script.js + updates.js ── fetch ── updates/latest.json
                                                                              └─ updates/releases.json
```

- 主题偏好存在 `localStorage.theme`（`dark` / `light`），首屏前由 `<head>` 内联脚本同步，避免闪烁。
- `script.js` 与 `updates.js` 都在页面底部加载，`script.js` 在前。`updates.html` 复用 `script.js`，其中菜单、筛选、复制邮箱等逻辑对不存在的元素已做空值保护。
- 更新页里动态生成的按钮用 `data-copy="文本"` 标记（哈希复制、清单地址复制），由 `updates.js` 统一委托处理。
- 修改类名或删除元素前，先全局搜索一下是否被 JS 选中（`getElementById` / `querySelector`），例如 `themeToggle`、`menuToggle`、`primaryNav`、`siteHeader`、`latestMount`、`changelogMount`、`copyEmail`、`toast`、`year`。

## 待替换占位内容

以下是为演示填的占位数据，发布自己的真实信息/软件前逐项替换：

| 位置 | 占位内容 | 替换为 | 状态 |
| --- | --- | --- | --- |
| `index.html` | 姓名 `林一舟`、缩写 `LY`、`title`、`og:title` | 你的名字、缩写 | 待替换 |
| `index.html` | `og:url` | `https://781076764.github.io/` | 已设置 |
| `index.html` | 职位、简介、3 个统计、关于我、信息卡、技能、6 个项目、3 段经历、社交链接 `github.com/your-username` | 你的真实内容 | 待替换 |
| `index.html` | 邮箱 `hello@example.com`（4 处，搜索全部替换） | 你的邮箱 | 待替换 |
| `updates.html` | 软件名 `Nebula Desktop`（`<title>`、文案） | 你的软件名 | 待替换 |
| `updates/latest.json`、`updates/releases.json` | `app: "Nebula Desktop"`、示例更新说明 | 你的软件名和真实更新说明 | 待替换 |
| 两份 JSON 的 `url` | `github.com/your-username/your-app/releases/...` | 你的仓库 Release 附件地址 | 待替换 |
| 两份 JSON 的 `sha256` / `size` | 按示例文件名算出的哈希与示例大小 | `Get-FileHash` 与文件长度 | 待替换 |
| `updates/latest.json` | `notesUrl` | 已设为线上更新页地址；换域名后同步改 | 已设置 |

## 常见问题

**推送后页面没变化？**
1. 等 1–2 分钟，Pages 重新构建需要时间；去仓库 **Actions** 看 `pages build and deployment` 是否绿色通过。
2. 浏览器缓存：`Ctrl + F5` 强制刷新，或用无痕窗口。
3. 清单 JSON 有 CDN 缓存（约 10 分钟）：请求时带 `?t=时间戳` 立即读到最新。
4. 确认改动真的提交了：`git status`、`git log --oneline -3`。

**更新页显示「无法读取版本清单 / 无法读取更新日志」？**
- 多半是用 `file://` 双击打开的，改用本地 HTTP 服务或线上地址访问。
- 或者 JSON 语法错了：跑 `python -m json.tool updates/latest.json` 看报错行号（常见是末尾多逗号、中文引号、漏了转义）。
- 文件被重命名或移走：路径必须是 `updates/latest.json`、`updates/releases.json`（区分大小写）。

**下载按钮 404？**
- Release 附件的标签（`v1.4.2`）、文件名、`url` 三者拼写不一致；在浏览器直接打开 `url` 验证。
- Release 被删、被改为草稿，或软件仓库不是公开仓库。
- 浏览器下载的 `url` 用了 `your-username/your-app` 占位没替换。

**更新页样式乱了？**
- `updates.html` 必须同时按顺序引入 `styles.css` 和 `updates.css`；`updates.css` 依赖 `styles.css` 顶部定义的 CSS 变量（`--card`、`--border`、`--gradient` 等），不要单独删掉或改名。

**改了主题色但更新页没跟上？**
- 两个页面共用 `styles.css` 的变量，改 `:root` 即可；更新页 `updates.css` 里有少量固定的半透明色（标签、下载面板渐变），按需搜索 `rgba(108, 140, 255` 微调。

**想回滚到某个版本？**

```bash
git log --oneline -10          # 找到目标提交
git revert <提交号>            # 生成一个反向提交（推荐，保留历史）
git push
# 或者本地临时看旧版本：git checkout <提交号> -- index.html
```

**如何绑定自定义域名？**
1. 域名服务商处添加 CNAME 记录指向 `781076764.github.io`。
2. 仓库根目录新建 `CNAME` 文件，内容只写域名（如 `www.yourdomain.com`），提交推送。
3. 仓库 **Settings → Pages → Custom domain** 填该域名并 Save，DNS 校验通过后勾选 **Enforce HTTPS**。
4. 换域名后记得同步改 `index.html` 的 `og:url`、`updates/latest.json` 的 `notesUrl` 和本文档里的地址。
