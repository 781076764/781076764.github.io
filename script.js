(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }

  function themeLabel() {
    $('.theme').ariaLabel = $('.theme').title = root.dataset.theme === 'dark' ? '切换亮色主题' : '切换暗色主题';
  }
  themeLabel();
  $('.theme').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('theme', root.dataset.theme);
    themeLabel();
  };

  const menu = $('.menu');
  const more = $('#more');
  function toggle(button, show) {
    button.setAttribute('aria-expanded', show);
    if (button === more) $('#mirrors').hidden = !show;
    else $('nav').classList.toggle('open', show);
  }
  document.addEventListener('click', event => {
    for (const button of [menu, more]) {
      toggle(button, button.contains(event.target) && button.getAttribute('aria-expanded') !== 'true');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      for (const button of [menu, more]) {
        if (button.getAttribute('aria-expanded') === 'true') {
          toggle(button, false);
          button.focus();
        }
      }
    }
  });

  const slides = [
    ['panel.png', '大乱斗助手 · 共享池设置'],
    ['hex-recommend.jpg', '海克斯推荐 · 三张卡牌的评级与胜率对比'],
    ['hex-ranking.jpg', '英雄排行榜 · 评级、胜率与样本场次'],
    ['team.png', '组队与对局 · 对局分析、自动返回与赛后点赞'],
    ['social.png', '社交与资料 · 好友状态与生涯背景'],
    ['settings.png', '其他设置 · 语言、快捷键与入口位置'],
    ['dock.png', '边缘星标 · 面板入口与自动接受浮层'],
    ['launcher.png', '启动器 · 内置插件与运行状态']
  ];
  let slide = 0;
  function displaySlide(offset = 0) {
    slide = (slide + offset + slides.length) % slides.length;
    const [src, caption] = slides[slide];
    $('#screen').src = $('#original').href = 'assets/screenshots/' + src;
    $('#screen').alt = $('#caption').textContent = caption;
    $('#count').textContent = (slide + 1) + ' / ' + slides.length;
  }
  $('.prev').onclick = () => displaySlide(-1);
  $('.next').onclick = () => displaySlide(1);
  $('#gallery').onkeydown = event => {
    if (event.key === 'ArrowLeft') displaySlide(-1);
    if (event.key === 'ArrowRight') displaySlide(1);
  };
  let startX;
  $('#screen').ontouchstart = event => startX = event.touches[0].clientX;
  $('#screen').ontouchend = event => {
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 45) displaySlide(dx < 0 ? 1 : -1);
  };

  // Preserve links from the previous single-page site.
  const aliases = { features: 'gallery', updates: 'changelog' };
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('header').append($('#dismiss').content.cloneNode(true));
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!$('dialog[open]')) history.replaceState(null, '', location.pathname + location.search);
      animateIfVisible();
    });
  }
  function route() {
    const name = location.hash.slice(1);
    const target = document.getElementById(aliases[name] || name);
    const current = $('dialog[open]');
    if (current && current !== target) current.close();
    if (target instanceof HTMLDialogElement && !target.open) {
      if (target.id === 'gallery') displaySlide();
      target.showModal();
      target.scrollTop = 0;
      animateIfVisible();
    }
  }
  window.addEventListener('hashchange', route);

  const sky = $('.sky');
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = $('.motion');
  const particles = Array.from({length: 175}, () => ({
    x: Math.random(), y: Math.random(), size: .3 + Math.random() * 1.1,
    phase: Math.random() * 6.28, speed: .3 + Math.random()
  }));
  let width, height, frame, last, elapsed = 0, visible = true;
  function resize() {
    const density = Math.min(devicePixelRatio, 1.5);
    width = sky.clientWidth;
    height = sky.clientHeight;
    canvas.width = width * density;
    canvas.height = height * density;
    ctx.setTransform(density, 0, 0, density, 0, 0);
  }
  new ResizeObserver(resize).observe(sky);
  function streak(x, y, dx, dy, alpha) {
    const color = ctx.createLinearGradient(x - dx, y - dy, x, y);
    color.addColorStop(0, 'transparent');
    color.addColorStop(.8, '#ffc27088');
    color.addColorStop(1, '#fff8df');
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - dx, y - dy);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = '#fff7d4';
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  function paint(now) {
    frame = requestAnimationFrame(paint);
    const dt = now - last;
    if (dt < 30) return;
    last = now;
    elapsed += Math.min(dt, 65) / 1000;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      const phase = elapsed * p.speed + p.phase;
      const ember = p.y > .52;
      const x = p.x * width + Math.sin(phase * .6) * (ember ? 14 : 3);
      const y = ember ? (.48 + (p.y - .48 + 1 - (phase * .016) % .5) % .5) * height : p.y * height;
      ctx.globalAlpha = (.52 + .45 * Math.sin(phase * 2)) * (ember ? .9 : .65);
      ctx.fillStyle = ember ? '#ffbf5c' : '#fff3d5';
      ctx.beginPath();
      ctx.arc(x, y, p.size * (ember ? 1.15 : .72), 0, Math.PI * 2);
      ctx.fill();
    }
    // Brief meteors and glints following the planet's diagonal ring.
    for (const [delay, x, y] of [[0, .56, .04], [4.4, .37, .08], [8.5, .49, .17]]) {
      const f = ((elapsed + delay) % 12) / 1.45;
      if (f < 1) streak((x - .18*f)*width, (y + .21*f)*height, -94, 45, Math.sin(f*Math.PI)*.85);
    }
    for (const [delay, offset] of [[0, 0], [3, .035]]) {
      const f = ((elapsed + delay) % 6.2) / 4.6;
      if (f >= 1) continue;
      const x = .315 + .7*f;
      const y = .7 - .38*f - .2*f*f + offset;
      streak(width*x, height*y, width*.048, -height*.069*(.38 + .4*f), Math.sin(f*Math.PI)*.94);
    }
  }
  function animateIfVisible() {
    cancelAnimationFrame(frame);
    if (!root.classList.contains('paused') && visible && !document.hidden && !$('dialog[open]')) {
      last = performance.now();
      frame = requestAnimationFrame(paint);
    }
  }
  function setMotion(on) {
    root.classList.toggle('paused', !on);
    root.classList.toggle('animating', on);
    motion.ariaLabel = motion.title = on ? '暂停动效' : '开启动效';
    if (!on) sky.style.transform = '';
    animateIfVisible();
  }
  motion.onclick = () => {
    const on = root.classList.contains('paused');
    save('motion', on ? 'on' : 'off');
    setMotion(on);
  };
  reduced.onchange = () => setMotion(!reduced.matches);
  document.addEventListener('visibilitychange', animateIfVisible);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    animateIfVisible();
  }).observe($('.hero'));
  $('.hero').onpointermove = event => {
    if (event.pointerType !== 'mouse' || root.classList.contains('paused')) return;
    const dx = 14 * (event.clientX / innerWidth - .5);
    const dy = 10 * (event.clientY / innerHeight - .5);
    sky.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
  };
  $('.hero').onpointerleave = () => sky.style.transform = '';
  resize();
  setMotion(!reduced.matches && !root.classList.contains('paused'));
  route();
})();
