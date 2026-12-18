# 个人主页 · GitHub Pages

一个零依赖、零构建步骤的单页个人作品集站点，纯 HTML / CSS / JS 手写，直接推送到 GitHub 即可通过 GitHub Pages 上线。

## 文件结构

```
.
├── index.html            # 个人主页（所有文字、项目、经历都在这里改）
├── styles.css            # 全站公共样式（顶部的 CSS 变量可改主题色）
├── script.js             # 全站公共交互（主题切换、筛选、复制邮箱等）
├── updates.html          # 软件下载与更新日志页
├── updates.css           # 更新页专用样式
├── updates.js            # 更新页脚本（读取 JSON 并渲染）
├── updates/
│   ├── latest.json       # 给客户端读的「最新版本清单」
│   └── releases.json     # 给更新日志页读的「历史版本列表」
├── .nojekyll             # 告诉 GitHub Pages 不要用 Jekyll 处理，原样发布
└── README.md
```

## 本地预览

直接双击打开 `index.html` 即可。也可以起一个本地服务（推荐，行为与线上一致）：

```bash
# 方式一：Python
python -m http.server 8000
# 然后访问 http://localhost:8000

# 方式二：Node
npx serve .
```

更新日志页：启动本地服务后访问 `http://localhost:8000/updates.html`。它通过 `fetch` 读取 `updates/*.json`，**直接双击打开 `updates.html` 会因浏览器限制读不到数据**，请务必用 HTTP 服务预览。

## 上线前替换这些占位内容

示例人设为「林一舟」，全部是占位文字，替换成你自己的信息即可：

| 位置 | 内容 | 说明 |
| --- | --- | --- |
| `index.html` `<title>` / `og:*` | 站点标题、描述、分享链接 | 改 `og:url` 为上线后的真实地址 |
| 导航栏 + 首屏 + 页脚 | 姓名 `林一舟`、缩写 `LY` | 搜索 `林一舟` 全部替换 |
| Hero 区 | 职位、简介、3 个数字统计 | 第 1 屏 |
| 关于我 | 3 段简介 + 右侧信息卡 | 城市 / 状态 / 邮箱 / 爱好 |
| 技能 | 3 组标签 | 按你的技术栈增删 `.tag` |
| 项目 | 6 张卡片（标题、描述、标签、链接） | `href` 目前指向示例 GitHub，换成真实仓库或演示地址；`data-cat` 决定分类筛选 |
| 经历 | 3 条时间线 | 按时间倒序 |
| 联系 | 邮箱 `hello@example.com`（2 处） | `mailto:` 和 `data-email` 都要改 |
| 社交图标 | GitHub / 博客 / 邮箱 3 个链接 | 换成你的主页 |
| 更新页 | `updates.html`、`updates/*.json` | 软件名 `Nebula Desktop`、安装包链接、sha256 均为占位，见下一节 |

想改主题色：编辑 `styles.css` 顶部 `:root` 里的 `--accent`、`--accent-2`、`--gradient` 三个变量即可。

## 软件版本更新（Windows）

`updates.html` 是给用户看的下载与更新日志页，`updates/latest.json` 是给客户端程序读的清单。GitHub Pages 只负责托管静态文件，**检查、下载、校验、安装这四个动作由你的 Windows 客户端完成**。

### latest.json 字段说明

| 字段 | 含义 |
| --- | --- |
| `app` / `channel` | 软件名、发布渠道（`stable` / `beta`），客户端可用来区分渠道 |
| `version` | 最新版本号，建议严格使用 `主版本.次版本.修订号`（semver） |
| `releasedAt` | 发布时间（ISO 8601） |
| `mandatory` | 为 `true` 时所有旧版本都必须更新，客户端不可跳过 |
| `minSupported` | 低于此版本的客户端强制更新（即使 `mandatory` 为 `false`） |
| `notesUrl` | 更新日志页地址，客户端可放「查看详情」按钮 |
| `notes` | 当前版本的更新说明数组 |
| `assets.windows-x64` / `assets.windows-arm64` | 安装包信息：`url` 下载地址、`size` 字节数、`sha256` 校验值、`installer` 安装器类型（NSIS / Inno）、`silentArgs` 静默安装参数（NSIS 为 `/S`，Inno Setup 为 `/VERYSILENT`） |

`updates/releases.json` 结构相同，用 `releases` 数组按时间倒序存放多个版本，供 `updates.html` 渲染更新日志；页面里「最新」标签取数组第一项，建议与 `latest.json` 保持一致。

### 发布一个新版本

1. 构建安装包，并在 GitHub 仓库创建 Release（如标签 `v1.4.2`），把 exe 上传为 Release 附件。
2. 在 Windows PowerShell 里算出校验值和大小：

   ```powershell
   Get-FileHash .\NebulaDesktop-1.4.2-x64-setup.exe -Algorithm SHA256
   (Get-Item .\NebulaDesktop-1.4.2-x64-setup.exe).Length
   ```

3. 把 `updates/latest.json` 的 `version`、`releasedAt`、`notes`、`assets` 改成新版本（`url` 换成本次 Release 附件地址，`sha256` 和 `size` 换成第 2 步算出的真实值）。
4. 往 `updates/releases.json` 的 `releases` 数组**最前面**插入一条新版本记录。
5. `git add . && git commit -m "release: v1.4.2" && git push`，1–2 分钟后 Pages 更新；客户端下一次检查即可看到新版本。

### 客户端接入要点

- **请求清单**：`GET https://<用户名>.github.io/updates/latest.json?t=<当前毫秒时间戳>`。加时间戳是为了绕过 GitHub Pages 约 10 分钟的 CDN 缓存；建议每次启动检查一次，之后每 24 小时一次，失败静默重试。
- **比较版本**：拉到的 `version` 大于本地版本才提示；本地版本低于 `minSupported` 或 `mandatory` 为 `true` 时禁止跳过。提供「忽略此版本」时把版本号存到本地配置，下次遇到相同版本不再提示。
- **下载与校验**：下载到 `%TEMP%` 目录，先 `Get-FileHash`/`SHA256` 或 Win32 `BCrypt` 计算哈希，与清单里的 `sha256` 不一致就删除文件并报错，一致才执行安装器。更严格的做法是给安装包做代码签名（Authenticode / signtool），并由客户端验签，这样即使清单被篡改也无法推送恶意包。
- **安装**：静默安装用 `Process.Start("setup.exe", "/S")`（NSIS）或 `/VERYSILENT /NORESTART`（Inno Setup），等待进程退出后重启自身；安装器需要管理员权限时加 `runas`。升级前记得让用户保存当前工作。

> 注意：公开仓库上的 Pages 站点人人可访问，安装包和清单都是公开的。如需灰度发布、下载统计或仅限授权用户下载，需要引入 Cloudflare Worker / 对象存储签名 URL 等动态服务。

## 部署到 GitHub Pages

### 1. 在 GitHub 新建仓库

- **个人主页（推荐，地址最短）**：仓库名必须是 `你的用户名.github.io`，例如 `linyizhou.github.io`。上线后访问 `https://你的用户名.github.io/`。
- **项目主页**：仓库名任意，例如 `portfolio`。上线后访问 `https://你的用户名.github.io/portfolio/`。

创建时不要勾选 README / .gitignore / License，保持空仓库。

### 2. 推送代码

仓库默认的 Git 身份尚未配置，先设置一次（只需一次）：

```bash
git config --global user.name "你的名字"
git config --global user.email "你注册 GitHub 的邮箱"
```

然后在本目录执行（把 `<用户名>` 和 `<仓库名>` 换成你的）：

```bash
git init -b main
git add .
git commit -m "init: personal homepage"
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

> HTTPS 推送时需要输入 GitHub 用户名和 **Personal Access Token（PAT）**，不是登录密码。  
> 在 GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens 生成，权限勾选该仓库的 `Contents: Read and write`。  
> 也可以改用 SSH：`git remote add origin git@github.com:<用户名>/<仓库名>.git`。

### 3. 开启 Pages

1. 打开仓库的 **Settings → Pages**。
2. **Build and deployment → Source** 选择 `Deploy from a branch`。
3. **Branch** 选择 `main`，目录选择 `/ (root)`，点击 **Save**。
4. 等待 1–2 分钟，页面顶部会显示 `Your site is live at https://...`。

### 4. 之后更新站点

改完文件后：

```bash
git add .
git commit -m "update: 更新项目经历"
git push
```

推送后 1–2 分钟自动重新发布，不需要再动 Pages 设置。

## 可选：绑定自定义域名

1. 在域名服务商处添加一条 CNAME 记录，指向 `你的用户名.github.io`。
2. 仓库根目录新建一个名为 `CNAME` 的文件，内容只写域名，例如 `www.yourdomain.com`。
3. 在 Settings → Pages → Custom domain 填入该域名并保存，等待 DNS 校验通过后勾选 **Enforce HTTPS**。

## 常见问题

- **页面 404**：确认仓库名拼写正确（`用户名.github.io`）、Pages 的 Branch 选了 `main` 和 `/ (root)`，并等 1–2 分钟。
- **样式没生效**：检查 `styles.css`、`script.js` 是否与 `index.html` 在同一目录且已提交推送（`git status` 查看）。
- **改了没更新**：浏览器缓存，强制刷新（Ctrl + F5）或等 Actions 里的 `pages build and deployment` 跑完。
