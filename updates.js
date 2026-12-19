(() => {
  const $ = selector => document.querySelector(selector);
  const snapshot = JSON.parse($('#release-cache').textContent).releases;
  const box = $('.changes');
  const curated = box.cloneNode(true);
  const local = location.protocol === 'file:';
  const create = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };

  // Use the release notes directly when a new build has no hand-written summary.
  function summarize(version, notes) {
    if (box.dataset.version === version) return;
    if (curated.dataset.version === version) {
      box.replaceChildren(...curated.cloneNode(true).children);
    } else {
      const items = notes.length ? notes : ['版本更新：详情请查看更新日志。'];
      box.replaceChildren(...items.slice(0, 3).map((note, index) => {
        const article = curated.children[index].cloneNode(true);
        const type = note.match(/^(新增|优化|修复|安全|调整|升级|移除)[:：]\s*/);
        const body = note.slice(type?.[0].length || 0);
        const heading = body.match(/^([^：]{1,16})：\s*/);
        const title = heading?.[1] || type?.[1] || '版本更新';
        const description = body.slice(heading?.[0].length || 0);
        article.querySelector('h3').textContent = title;
        article.querySelector('p').textContent = description.length > 62 ? description.slice(0, 60) + '…' : description;
        return article;
      }));
    }
    box.dataset.version = version;
  }

  function renderLatest(data) {
    const asset = data.assets?.['windows-x64'];
    if (!asset || !/^\d+(\.\d+)+$/.test(data.version) || !/^https:\/\//.test(asset.url)) return;
    const url = new URL(asset.url);
    const filename = decodeURIComponent(url.pathname.split('/').pop());
    // The site ships the same file under downloads/, including for offline preview.
    $('#download').href = url.pathname === '/downloads/' + encodeURIComponent(filename)
      && url.origin === new URL($('meta[property="og:url"]').content).origin
      ? './downloads/' + encodeURIComponent(filename) : url.href;
    $('#start code').textContent = filename;
    $('[data-bind="version"]').textContent = 'v' + data.version;
    $('[data-bind="size"]').textContent = (asset.size / 1048576).toFixed(1) + ' MB';
    const date = (data.releasedAt || data.date).slice(0, 10);
    $('time[data-bind]').dateTime = date;
    $('time[data-bind]').textContent = date.replaceAll('-', '.');
    $('#channel').textContent = data.mandatory ? '强制更新' : data.channel === 'beta' ? '最新测试版' : '最新稳定版';
    $('#edition').textContent = ({nsis:'安装包', inno:'安装包', zip:'压缩包'})[asset.installer] || '免安装';
    $('#hash').textContent = asset.sha256;
    const mirrors = (asset.mirrors || []).filter(link => /^https:\/\//.test(link));
    $('#routes').replaceChildren(...mirrors.map(link => {
      const host = new URL(link).hostname;
      const label = {
        'fastly.jsdelivr.net': 'jsDelivr Fastly',
        'testingcf.jsdelivr.net': 'jsDelivr CF',
        'cdn.jsdelivr.net': 'jsDelivr CDN',
        '781076764.github.io': 'GitHub Pages'
      }[host] || host;
      const a = create('a', label + ' ↗');
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    }));
    $('#mirrors strong').hidden = !mirrors.length;
    summarize(data.version, data.notes || data.changes || []);
  }

  function renderHistory(releases) {
    $('#history').replaceChildren(...releases.map((release, index) => {
      const details = document.createElement('details');
      const summary = create('summary', 'v' + release.version + (release.mandatory ? '　强制更新' : ''));
      summary.append(create('time', release.date));
      const list = document.createElement('ul');
      for (const change of release.changes) list.append(create('li', change));
      details.append(summary, list);
      details.open = index === 0;
      return details;
    }));
  }

  $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#hash').textContent);
      $('#feedback').textContent = '已复制';
    } catch {
      window.getSelection().selectAllChildren($('#hash'));
      $('#feedback').textContent = '已选中，请手动复制';
    }
  });
  $('#verify').addEventListener('close', () => $('#feedback').textContent = '');

  renderLatest(snapshot[0]);
  renderHistory(snapshot);
  if (local) return;
  async function load(name, render) {
    try {
      const response = await fetch('updates/' + name + '.json', {cache: 'no-store'});
      if (!response.ok) throw Error(response.status);
      render(await response.json());
    } catch (error) {
      console.warn('使用内置版本记录', name, error);
    }
  }
  load('latest', renderLatest);
  load('releases', data => renderHistory(data.releases));
})();
