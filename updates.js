/* ==========================================================================
   更新日志 / 下载页脚本
   数据来源：updates/latest.json（最新版本）、updates/releases.json（历史版本）
   ========================================================================== */
(function () {
  "use strict";

  var DATA_BASE = "updates/";
  var latestMount = document.getElementById("latestMount");
  var changelogMount = document.getElementById("changelogMount");
  var toast = document.getElementById("toast");
  var toastTimer = null;

  /* ---------- 图标 ---------- */
  var WIN_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5.4 10.4 4.4v7H3V5.4zM11.4 4.2 21 3v8.4h-9.6V4.2zM3 12.6h7.4v7L3 18.6v-6zM11.4 12.6H21V21l-9.6-1.3v-7.1z"></path></svg>';
  var DOWN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"></path></svg>';
  var SHIELD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3z"></path><path d="m9 12 2 2 4-4"></path></svg>';
  var REFRESH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4"></path><path d="M21 3v6h-6"></path></svg>';

  /* ---------- 工具函数 ---------- */
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function safeUrl(url) {
    return /^https?:\/\//i.test(String(url || "")) ? url : "#";
  }

  function formatBytes(bytes) {
    var n = Number(bytes);
    if (!isFinite(n) || n <= 0) return "";
    var units = ["B", "KB", "MB", "GB"];
    var i = 0;
    while (n >= 1024 && i < units.length - 1) {
      n /= 1024;
      i++;
    }
    return (i === 0 ? n : n.toFixed(1)) + " " + units[i];
  }

  function formatDate(value) {
    if (!value) return "";
    var raw = String(value);
    var d = new Date(raw.length <= 10 ? raw + "T00:00:00" : raw);
    if (isNaN(d.getTime())) return raw;
    return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日";
  }

  var ARCH_LABELS = {
    "windows-x64": "Windows x64",
    "windows-arm64": "Windows ARM64"
  };

  var CHANGE_TYPES = {
    "新增": "feat",
    "修复": "fix",
    "优化": "perf",
    "安全": "sec",
    "调整": "misc",
    "移除": "misc",
    "升级": "misc"
  };

  /* 把「新增：xxx」渲染成 彩色标签 + 正文 */
  function renderChange(text) {
    var raw = String(text || "");
    var match = raw.match(/^(新增|修复|优化|安全|调整|移除|升级)[:：]\s*/);
    if (!match) return esc(raw);
    var type = CHANGE_TYPES[match[1]] || "misc";
    return '<span class="cl-tag cl-' + type + '">' + esc(match[1]) + "</span>" + esc(raw.slice(match[0].length));
  }

  function renderChanges(list) {
    return (list || []).map(function (line) {
      return "<li>" + renderChange(line) + "</li>";
    }).join("");
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  function showError(mount, title, detail) {
    mount.innerHTML = '<div class="state-card state-error"><strong>' + esc(title) + "</strong>" + esc(detail) + "</div>";
  }

  function fetchJson(file) {
    var url = DATA_BASE + file + "?t=" + Date.now();
    return fetch(url, { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  /* ---------- 渲染最新版本卡片 ---------- */
  function renderLatest(data) {
    if (!latestMount) return;
    if (!data || !data.version) {
      showError(latestMount, "版本清单格式不正确", "updates/latest.json 缺少 version 字段。");
      return;
    }

    var assets = data.assets || {};
    var assetKeys = Object.keys(assets);

    var downloads = assetKeys.map(function (key, index) {
      var asset = assets[key] || {};
      var label = ARCH_LABELS[key] || key;
      var size = formatBytes(asset.size);
      var sub = (asset.installer ? String(asset.installer).toUpperCase() + " 安装包" : "安装包") + (size ? " · " + size : "");
      var hash = String(asset.sha256 || "");
      var primary = index === 0 ? " dl-btn-primary" : "";

      return [
        '<div class="dl-item">',
        '  <a class="dl-btn' + primary + '" href="' + esc(safeUrl(asset.url)) + '" target="_blank" rel="noopener noreferrer">',
        '    <span class="dl-icon" aria-hidden="true">' + WIN_ICON + "</span>",
        '    <span class="dl-text"><strong>' + esc(label) + "</strong><small>" + esc(sub) + "</small></span>",
        '    <span class="dl-arrow" aria-hidden="true">' + DOWN_ICON + "</span>",
        "  </a>",
        hash ? '  <div class="dl-hash"><span class="hash-label">SHA-256</span><code title="' + esc(hash) + '">' + esc(hash) + '</code><button class="copy-btn" type="button" data-copy="' + esc(hash) + '">复制</button></div>' : "",
        "</div>"
      ].join("");
    }).join("");

    var meta = [
      "<span>" + WIN_ICON + "Windows 10 1809+（64 位）</span>",
      "<span>" + SHIELD_ICON + "下载后可核对 SHA-256</span>",
      "<span>" + REFRESH_ICON + "客户端支持自动检查更新</span>"
    ].join("");

    var badges = [
      '<span class="pill pill-live"><span class="pill-dot" aria-hidden="true"></span>' + (data.mandatory ? "强制更新版本" : "最新稳定版") + "</span>",
      data.channel ? '<span class="pill pill-muted">' + esc(data.channel) + "</span>" : "",
      data.minSupported ? '<span class="pill pill-muted">最低支持 v' + esc(data.minSupported) + "</span>" : ""
    ].join("");

    latestMount.innerHTML = [
      '<article class="latest-card">',
      '  <div class="latest-main">',
      '    <div class="latest-meta">' + badges + '<span class="latest-date">发布于 ' + esc(formatDate(data.releasedAt)) + "</span></div>",
      '    <h2 class="latest-title">' + esc(data.app || "") + ' <span class="ver grad-text">v' + esc(data.version) + "</span></h2>",
      '    <ul class="change-list">' + renderChanges(data.notes) + "</ul>",
      "  </div>",
      '  <aside class="download-panel" aria-label="下载安装包">',
      "    <h3>下载安装包</h3>",
      downloads || '<div class="state-card">清单中暂无可用安装包。</div>',
      '    <div class="dl-meta">' + meta + "</div>",
      "  </aside>",
      "</article>"
    ].join("");
  }

  /* ---------- 渲染历史版本 ---------- */
  function renderChangelog(data) {
    if (!changelogMount) return;
    var list = data && Array.isArray(data.releases) ? data.releases : [];

    if (!list.length) {
      changelogMount.innerHTML = '<div class="state-card">暂无历史版本记录。</div>';
      return;
    }

    changelogMount.innerHTML = list.map(function (release, index) {
      var assets = release.assets || {};
      var links = Object.keys(assets).map(function (key) {
        var asset = assets[key] || {};
        var label = ARCH_LABELS[key] || key;
        var size = formatBytes(asset.size);
        return (
          '<a class="rd-link" href="' + esc(safeUrl(asset.url)) + '" target="_blank" rel="noopener noreferrer">' +
          DOWN_ICON + "<span>" + esc(label) + "</span>" + (size ? "<small>" + esc(size) + "</small>" : "") +
          "</a>"
        );
      }).join("");

      var badges = [];
      if (index === 0) badges.push('<span class="pill pill-live"><span class="pill-dot" aria-hidden="true"></span>最新</span>');
      if (release.mandatory) badges.push('<span class="pill pill-warn">强制更新</span>');

      return [
        '<article class="release-item' + (index === 0 ? " is-latest" : "") + '">',
        '  <div class="release-side">',
        '    <span class="release-ver">v' + esc(release.version) + "</span>",
        '    <span class="release-date">' + esc(formatDate(release.date)) + "</span>",
        badges.length ? '    <div class="release-badges">' + badges.join("") + "</div>" : "",
        "  </div>",
        '  <div class="release-body">',
        '    <ul class="change-list compact">' + renderChanges(release.changes) + "</ul>",
        links ? '    <div class="release-downloads">' + links + "</div>" : "",
        "  </div>",
        "</article>"
      ].join("\n");
    }).join("\n");
  }

  /* ---------- 加载数据 ---------- */
  if (latestMount) {
    fetchJson("latest.json").then(renderLatest).catch(function (err) {
      showError(
        latestMount,
        "无法读取版本清单",
        "请确认 updates/latest.json 存在，并通过 HTTP(S) 访问（直接双击本地文件会被浏览器拦截）。" + (err && err.message ? "错误：" + err.message : "")
      );
    });
  }

  if (changelogMount) {
    fetchJson("releases.json").then(renderChangelog).catch(function (err) {
      showError(
        changelogMount,
        "无法读取更新日志",
        "请确认 updates/releases.json 存在，并通过 HTTP(S) 访问。" + (err && err.message ? "错误：" + err.message : "")
      );
    });
  }

  /* ---------- 复制文本 ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand("copy")) resolve();
        else reject(new Error("copy failed"));
      } catch (e) {
        reject(e);
      }
      document.body.removeChild(ta);
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-copy]") : null;
    if (!btn) return;
    var text = btn.getAttribute("data-copy") || "";
    if (!text) return;

    copyText(text).then(function () {
      if (btn.classList.contains("copy-btn")) {
        var original = btn.textContent;
        btn.textContent = "已复制";
        btn.classList.add("copied");
        setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove("copied");
        }, 1800);
      }
      showToast("已复制到剪贴板");
    }).catch(function () {
      showToast("复制失败，请手动选择文本复制");
    });
  });

  /* ---------- 复制清单地址 ---------- */
  var manifestBtn = document.getElementById("copyManifestUrl");
  if (manifestBtn) {
    var manifestUrl = new URL("updates/latest.json", window.location.href).href;
    manifestBtn.setAttribute("data-url", manifestUrl);
    manifestBtn.addEventListener("click", function () {
      copyText(manifestUrl).then(function () {
        showToast("已复制清单地址：" + manifestUrl);
      }).catch(function () {
        showToast("复制失败，请手动复制地址栏路径 /updates/latest.json");
      });
    });
  }
})();
