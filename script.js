/* ==========================================================================
   星轨助手官网交互脚本
   功能：主题切换、顶栏状态与滚动进度、移动端菜单、滚动出现动画、导航高亮、
        星空粒子画布、首屏标题拆字入场、数字滚动、卡片聚光、横向滚动预览、页脚年份
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STORAGE_KEY = "theme";
  var THEME_COLORS = { dark: "#07020b", light: "#fbf5f9" };

  /* ---------- 主题切换 ---------- */
  var themeToggle = document.getElementById("themeToggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
    if (themeMeta) themeMeta.setAttribute("content", THEME_COLORS[theme] || THEME_COLORS.dark);
  }

  if (themeMeta) {
    themeMeta.setAttribute("content", THEME_COLORS[root.getAttribute("data-theme")] || THEME_COLORS.dark);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  /* ---------- 顶栏状态 + 滚动进度 ---------- */
  var header = document.getElementById("siteHeader");
  var progress = document.getElementById("scrollProgress");
  var scrollTicking = false;

  function updateScroll() {
    scrollTicking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScroll);
  }

  updateScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- 移动端菜单 ---------- */
  var menuToggle = document.getElementById("menuToggle");
  var nav = document.getElementById("primaryNav");

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开导航菜单");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    });

    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("open") && !nav.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------- 滚动出现动画 ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  revealEls.forEach(function (el) {
    var delay = el.getAttribute("data-delay");
    if (delay) el.style.setProperty("--d", delay);
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  /* ---------- 导航高亮当前区块 ---------- */
  if (nav && "IntersectionObserver" in window) {
    var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var targets = [];

    navLinks.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section) targets.push(section);
    });

    if (targets.length) {
      var sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var hash = "#" + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === hash);
          });
        });
      }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

      targets.forEach(function (section) {
        sectionObserver.observe(section);
      });
    }
  }

  /* ---------- 首屏标题拆字入场 ---------- */
  var splitEls = document.querySelectorAll("[data-split]");

  Array.prototype.forEach.call(splitEls, function (el) {
    if (reduceMotion) return;
    var text = (el.textContent || "").replace(/\s+/g, "");
    if (!text) return;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    Array.prototype.forEach.call(text, function (ch, i) {
      var span = document.createElement("span");
      span.className = "char";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--i", i);
      span.textContent = ch;
      el.appendChild(span);
    });
    el.classList.add("is-in");
  });

  /* ---------- 数字滚动 ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (!isFinite(target)) return;
    var start = null;
    var duration = 1300;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  if (counters.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) {
        el.textContent = String(parseInt(el.getAttribute("data-count"), 10));
      });
    } else {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          counterObserver.unobserve(entry.target);
          runCounter(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) {
        counterObserver.observe(el);
      });
    }
  }

  /* ---------- 卡片聚光 ---------- */
  var spots = Array.prototype.slice.call(document.querySelectorAll(".spotlight"));
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer && !reduceMotion) {
    spots.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - rect.left).toFixed(0) + "px");
        card.style.setProperty("--my", (e.clientY - rect.top).toFixed(0) + "px");
      });
      card.addEventListener("pointerleave", function () {
        card.style.removeProperty("--mx");
        card.style.removeProperty("--my");
      });
    });
  }

  /* ---------- 界面预览：粘性横向滚动 ---------- */
  (function initHscroll() {
    var section = document.getElementById("gallery");
    if (!section) return;
    var pin = section.querySelector(".hscroll-pin");
    var viewport = section.querySelector(".hscroll-viewport");
    var track = document.getElementById("hscrollTrack");
    var bar = document.getElementById("hscrollBar");
    if (!pin || !viewport || !track) return;

    var mqMobile = window.matchMedia("(max-width: 900px)");
    var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var dist = 0;
    var ticking = false;

    function isStatic() {
      return mqMobile.matches || mqReduce.matches;
    }

    function update() {
      ticking = false;
      if (isStatic()) return;
      var rect = section.getBoundingClientRect();
      var total = section.offsetHeight - pin.offsetHeight;
      if (total <= 0) return;
      var y = Math.min(Math.max(-rect.top, 0), total);
      var p = y / total;
      track.style.transform = "translate3d(" + (-p * dist).toFixed(2) + "px,0,0)";
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }

    function measure() {
      if (isStatic()) {
        section.classList.add("is-static");
        section.style.height = "";
        track.style.transform = "";
        if (bar) bar.style.transform = "scaleX(0)";
        return;
      }
      section.classList.remove("is-static");
      dist = Math.max(0, track.scrollWidth - viewport.clientWidth);
      section.style.height = Math.round(pin.offsetHeight + dist) + "px";
      update();
    }

    function onHScroll() {
      if (ticking || isStatic()) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    measure();
    window.addEventListener("scroll", onHScroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);

    Array.prototype.forEach.call(track.querySelectorAll("img"), function (img) {
      if (!img.complete) img.addEventListener("load", measure);
    });

    if (mqMobile.addEventListener) {
      mqMobile.addEventListener("change", measure);
      mqReduce.addEventListener("change", measure);
    } else if (mqMobile.addListener) {
      mqMobile.addListener(measure);
      mqReduce.addListener(measure);
    }
  })();

  /* ---------- 页脚年份 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- 星空粒子画布 ---------- */
  (function initStars() {
    var canvas = document.getElementById("stars");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0;
    var h = 0;
    var stars = [];
    var raf = null;
    var colors = ["255,255,255", "255,160,214", "196,160,255"];

    function build() {
      var count = Math.round(Math.min(130, Math.max(44, (w * h) / 17000)));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.3 + 0.35,
          a: Math.random() * 0.5 + 0.22,
          v: Math.random() * 0.16 + 0.03,
          p: Math.random() * Math.PI * 2,
          tw: Math.random() * 1.4 + 0.4,
          c: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw(0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var alpha = s.a * (0.6 + 0.4 * Math.sin((t / 1000) * s.tw + s.p));
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + s.c + "," + alpha.toFixed(3) + ")";
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick(t) {
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.y -= s.v;
        if (s.y < -3) {
          s.y = h + 3;
          s.x = Math.random() * w;
        }
      }
      draw(t || 0);
      raf = window.requestAnimationFrame(tick);
    }

    var visible = true;
    function start() {
      if (reduceMotion || raf !== null || !visible || document.hidden) return;
      raf = window.requestAnimationFrame(tick);
    }
    function stop() {
      if (raf !== null) {
        window.cancelAnimationFrame(raf);
        raf = null;
      }
    }

    resize();
    if (reduceMotion) return;

    document.addEventListener("visibilitychange", function () {
      visible = !document.hidden;
      if (visible) start();
      else stop();
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    });

    start();
  })();
})();
