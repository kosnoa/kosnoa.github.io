// Bookmarks use #/name[/pageN]. Split the path before decoding the name once.
(function () {
  const posts = document.getElementById('posts');
  const list = document.getElementById('collection-list');
  const heading = document.getElementById('collection-name');
  const count = document.getElementById('collection-count');
  const message = document.getElementById('collection-message');
  const directory = document.getElementById('collection-directory');
  const first = document.getElementById('collection-first');
  const problems = document.getElementById('collection-problems');
  const nav = document.querySelector('nav.pagination');
  const label = heading.textContent;
  const title = document.title;
  const entries = Array.from(list.children, post => ({
    post, groups: JSON.parse(post.dataset.groups || '[]')
  }));
  const size = Number(posts.dataset.pageSize) || entries.length || 1;
  const pattern = posts.dataset.pagePattern || '/page:num/';
  const escapeRegex = text => text.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&');
  const pagePath = pattern.replace(/^\/|\/$/g, '').split(':num').map(escapeRegex);
  const pageNumber = new RegExp('^' + pagePath.join('(\\d+)') + '$');

  function renderPagination(base, current, total) {
    nav.replaceChildren();
    nav.hidden = total <= 1;
    if (nav.hidden) return;

    function link(page, direction) {
      const anchor = document.createElement('a');
      anchor.href = base + (page === 1 ? '' : pattern.replace(':num', page));
      if (direction) {
        anchor.className = 'extend ' + direction;
        anchor.rel = direction;
        anchor.setAttribute('aria-label', direction === 'prev' ? '이전 페이지' : '다음 페이지');
        const icon = document.createElement('i');
        icon.className = 'fa fa-angle-' + (direction === 'prev' ? 'left' : 'right');
        icon.setAttribute('aria-hidden', 'true');
        anchor.append(icon);
      } else {
        anchor.className = 'page-number';
        anchor.textContent = page;
        anchor.setAttribute('aria-label', page + ' 페이지로 이동');
      }
      nav.append(anchor);
    }

    if (current > 1) link(current - 1, 'prev');
    for (let n = 1; n <= total; n++) {
      if (n === current) {
        const item = document.createElement('span');
        item.className = 'page-number current';
        item.setAttribute('aria-current', 'page');
        item.textContent = n;
        nav.append(item);
      } else if (n === 1 || n === total || Math.abs(n - current) === 1) {
        link(n);
      } else if (n === 2 || n === current + 2) {
        const gap = document.createElement('span');
        gap.className = 'space';
        gap.textContent = '…';
        nav.append(gap);
      }
    }
    if (current < total) link(current + 1, 'next');
  }

  function showPage(event) {
    if (location.hash === '#main') return;
    const path = location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
    if (directory && !path) {
      location.replace(directory.href);
      return;
    }
    const parts = path.split('/');
    const raw = directory ? parts.shift() : '';
    let name;
    try {
      name = decodeURIComponent(raw);
    } catch {
      name = raw;
    }
    const matches = entries.filter(entry => !directory || entry.groups.includes(name));
    const suffix = parts.join('/');
    const current = suffix ? Number(pageNumber.exec(suffix)?.[1]) : 1;
    const total = Math.ceil(matches.length / size);
    const valid = current >= 1 && current <= total;
    const base = directory ? '#/' + encodeURIComponent(name) : '#';
    const start = (current - 1) * size;

    heading.textContent = name || label;
    count.textContent = (name ? label + ' · ' : '') + matches.length + '편';
    document.title = (name ? name + ' · ' : '') + title;
    first.href = base;
    first.hidden = valid || !matches.length;
    if (problems) problems.hidden = name !== 'BOJ';
    if (!matches.length) message.textContent = '해당하는 글이 없습니다. 전체 목록에서 다시 선택해 주세요.';
    else if (!valid) message.textContent = '해당 페이지가 없습니다. 첫 페이지에서 다시 시작해 주세요.';
    else if (problems && name === 'BOJ') message.textContent = '예전 카테고리로 분류한 글입니다. 모든 풀이는 주제별 글에서 볼 수 있습니다.';
    else message.textContent = '';

    const visible = valid ? matches.slice(start, start + size) : [];
    list.replaceChildren(...visible.map(entry => entry.post));
    renderPagination(base, current, valid ? total : 0);
    if (event) {
      heading.parentElement.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener('hashchange', showPage);
  showPage();
}());
