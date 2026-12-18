/* ==========================================================================
   星轨助手官网脚本
   数据来源：updates/latest.json（最新版本）、updates/releases.json（历史版本）
   功能：渲染下载卡片与更新日志、首屏版本信息绑定、图片灯箱、复制文本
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
  var CUBE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5V8z"></path><path d="m3 8 9 5 9-5M12 13v8"></path></svg>';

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

  var INSTALLER_LABELS = {
    nsis: "NSIS 安装包",
    inno: "Inno Setup 安装包",
    portable: "单文件版",
    zip: "压缩包"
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

  function assetSubtitle(asset, size) {
    var label = INSTALLER_LABELS[asset.installer] || "安装包";
    return label + (size ? " · " + size : "");
  }

  /* ---------- 备用下载线路 ---------- */
  function mirrorLabel(url) {
    var host = "";
    try {
      host = new URL(url, location.href).hostname.toLowerCase();
    } catch (e) {
      host = "";
    }
    if (host.indexOf("fastly.jsdelivr") === 0) return "jsDelivr Fastly";
    if (host.indexOf("testingcf.jsdelivr") === 0) return "jsDelivr CF";
    if (host.indexOf("cdn.jsdelivr") === 0) return "jsDelivr";
    if (host.indexOf("github.io") >= 0) return "GitHub Pages";
    return host || "镜像";
  }

  function renderMirrors(asset) {
    var list = Array.isArray(asset.mirrors)
      ? asset.mirrors.filter(function (u) {
          return /^https?:\/\//i.test(String(u || ""));
        })
      : [];
    if (!list.length) return "";
    return (
      '  <div class="dl-mirrors"><span class="hash-label">备用线路</span>' +
      list
        .map(function (url) {
          return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(mirrorLabel(url)) + "</a>";
        })
        .join("") +
      "</div>"
    );
  }

  /* 把「新增：xxx」渲染成彩色标签 + 正文 */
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

  /* ---------- 首屏 / 页面里的版本信息绑定 ---------- */
  function bindLatest(data) {
    var assets = data.assets || {};
    var firstKey = Object.keys(assets)[0];
    var firstAsset = firstKey ? assets[firstKey] : null;
    var sizeText = firstAsset ? formatBytes(firstAsset.size) : "";

    Array.prototype.forEach.call(document.querySelectorAll("[data-bind]"), function (el) {
      var key = el.getAttribute("data-bind");
      if (key === "version") el.textContent = "v" + data.version;
      else if (key === "version-num") el.textContent = data.version;
      else if (key === "date") el.textContent = formatDate(data.releasedAt);
      else if (key === "size" && sizeText) el.textContent = sizeText;
      else if (key === "app" && data.app) el.textContent = data.app;
    });

    if (firstAsset) {
      var url = safeUrl(firstAsset.url);
      Array.prototype.forEach.call(document.querySelectorAll('[data-bind-href="download"]'), function (link) {
        link.setAttribute("href", url);
      });
    }

    if (Array.isArray(data.notes) && data.notes.length) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-bind-list="notes"]'), function (list) {
        list.innerHTML = renderChanges(data.notes);
      });
    }
  }

  /* ---------- 渲染最新版本卡片 ---------- */
  function renderLatest(data) {
    if (!latestMount) return;
    if (!data || !data.version) {
      showError(latestMount, "版本清单格式不正确", "updates/latest.json 缺少 version 字段。");
      return;
    }

    bindLatest(data);

    var assets = data.assets || {};
    var assetKeys = Object.keys(assets);

    var downloads = assetKeys.map(function (key, index) {
      var asset = assets[key] || {};
      var label = ARCH_LABELS[key] || key;
      var size = formatBytes(asset.size);
      var hash = String(asset.sha256 || "");
      var primary = index === 0 ? " dl-btn-primary" : "";

      return [
        '<div class="dl-item">',
        '  <a class="dl-btn' + primary + '" href="' + esc(safeUrl(asset.url)) + '" target="_blank" rel="noopener noreferrer">',
        '    <span class="dl-icon" aria-hidden="true">' + WIN_ICON + "</span>",
        '    <span class="dl-text"><strong>' + esc(label) + "</strong><small>" + esc(assetSubtitle(asset, size)) + "</small></span>",
        '    <span class="dl-arrow" aria-hidden="true">' + DOWN_ICON + "</span>",
        "  </a>",
        hash ? '  <div class="dl-hash"><span class="hash-label">SHA-256</span><code title="' + esc(hash) + '">' + esc(hash) + '</code><button class="copy-btn" type="button" data-copy="' + esc(hash) + '">复制</button></div>' : "",
        renderMirrors(asset),
        "</div>"
      ].join("");
    }).join("");

    var meta = [
      "<span>" + WIN_ICON + "Windows 10 / 11（64 位）</span>",
      "<span>" + SHIELD_ICON + "核对 SHA-256 校验值</span>",
      "<span>" + CUBE_ICON + "内置 Pengu 核心 · 单文件免安装</span>"
    ].join("");

    var badges = [
      '<span class="pill pill-live"><span class="pill-dot" aria-hidden="true"></span>' + (data.mandatory ? "强制更新版本" : "最新稳定版") + "</span>",
      data.channel ? '<span class="pill pill-muted">' + esc(data.channel) + "</span>" : "",
      data.minSupported ? '<span class="pill pill-muted">最低支持 v' + esc(data.minSupported) + "</span>" : ""
    ].join("");

    var dateLine = '<span class="latest-date">发布于 ' + esc(formatDate(data.releasedAt)) + "</span>";
    var downloadsBlock = downloads || '<div class="state-card">清单中暂无可用安装包。</div>';
    var heroMode = latestMount.getAttribute("data-variant") === "hero";

    if (heroMode) {
      /* 首屏右侧紧凑卡片：下载按钮、校验值与备用线路在上，更新说明在下 */
      latestMount.innerHTML = [
        '<article class="latest-card latest-card-hero">',
        '  <div class="latest-banner" aria-hidden="true"></div>',
        '  <div class="latest-body">',
        '    <div class="latest-meta">' + badges + dateLine + "</div>",
        '    <h2 class="latest-title">' + esc(data.app || "") + ' <span class="ver grad-text">v' + esc(data.version) + "</span></h2>",
        '    <div class="download-panel" aria-label="下载">',
        downloadsBlock,
        "    </div>",
        '    <div class="latest-notes">',
        '      <div class="latest-notes-head"><span class="latest-notes-title">更新说明</span><a class="latest-notes-more" href="#changelog">全部记录 →</a></div>',
        '      <ul class="change-list compact">' + renderChanges(data.notes) + "</ul>",
        "    </div>",
        '    <div class="dl-meta">' + meta + "</div>",
        "  </div>",
        "</article>"
      ].join("");

      var notesList = latestMount.querySelector(".latest-notes .change-list");
      if (notesList) {
        var syncNotesFade = function () {
          notesList.classList.toggle("is-overflow", notesList.scrollHeight > notesList.clientHeight + 2);
        };
        syncNotesFade();
        window.addEventListener("resize", syncNotesFade);
      }
      return;
    }

    latestMount.innerHTML = [
      '<article class="latest-card">',
      '  <div class="latest-banner" aria-hidden="true"></div>',
      '  <div class="latest-body">',
      '    <div class="latest-main">',
      '      <div class="latest-meta">' + badges + dateLine + "</div>",
      '      <h2 class="latest-title">' + esc(data.app || "") + ' <span class="ver grad-text">v' + esc(data.version) + "</span></h2>",
      '      <ul class="change-list">' + renderChanges(data.notes) + "</ul>",
      "    </div>",
      '    <aside class="download-panel" aria-label="下载">',
      "      <h3>下载单文件版</h3>",
      downloadsBlock,
      '      <div class="dl-meta">' + meta + "</div>",
      "    </aside>",
      "  </div>",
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

      var footer = links
        ? '    <div class="release-downloads">' + links + "</div>"
        : '    <p class="release-note">旧版本安装包不再提供下载，请下载最新版本。</p>';

      return [
        '<article class="release-item' + (index === 0 ? " is-latest" : "") + '">',
        '  <div class="release-side">',
        '    <span class="release-ver">v' + esc(release.version) + "</span>",
        '    <span class="release-date">' + esc(formatDate(release.date)) + "</span>",
        badges.length ? '    <div class="release-badges">' + badges.join("") + "</div>" : "",
        "  </div>",
        '  <div class="release-body">',
        '    <ul class="change-list compact">' + renderChanges(release.changes) + "</ul>",
        footer,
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

  /* ---------- 图片灯箱 ---------- */
  var lightboxEl = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxClose = document.getElementById("lightboxClose");
  var lastFocus = null;

  function openLightbox(trigger) {
    if (!lightboxEl || !lightboxImg) return;
    var img = trigger.querySelector("img");
    if (!img) return;
    lastFocus = trigger;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || "";
    if (lightboxCaption) {
      lightboxCaption.textContent = trigger.getAttribute("data-caption") || img.alt || "";
    }
    lightboxEl.classList.add("show");
    lightboxEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightboxEl || !lightboxEl.classList.contains("show")) return;
    lightboxEl.classList.remove("show");
    lightboxEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    var trigger = target.closest("[data-lightbox]");
    if (trigger) {
      openLightbox(trigger);
      return;
    }

    if (!lightboxEl) return;
    if (target.closest("#lightboxClose") || target === lightboxEl) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });
})();
