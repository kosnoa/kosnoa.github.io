(function () {
  const controls = document.getElementById('search-controls');
  const form = controls.querySelector('form');
  const input = form.querySelector('input');
  const clear = document.getElementById('search-clear');
  const examples = controls.querySelectorAll('.topics a');
  const error = document.getElementById('search-error');
  const all = document.getElementById('all-stories');
  const results = document.getElementById('search-results');
  const heading = document.getElementById('search-heading');
  const posts = Array.from(all.querySelectorAll('.story'), link => ({
    link,
    title: link.textContent.trim().normalize()
  }));
  const labels = { title: '제목', project: '프로젝트', tag: '태그', category: '카테고리', content: '본문' };
  let loading = false;
  let saveTimer;

  // Keep the rendered titles and URLs usable even if the full-text index fails.
  async function loadIndex() {
    loading = true;
    error.hidden = true;
    render();
    try {
      const response = await fetch(form.dataset.index, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Search index unavailable');
      const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
      const index = new Map();
      for (const entry of xml.querySelectorAll('search > entry')) {
        const fields = {};
        for (const name of ['project', 'tag', 'category', 'content']) {
          fields[name] = Array.from(entry.querySelectorAll(name), el => el.textContent.trim()).join(' · ').normalize();
        }
        index.set(entry.querySelector('url').textContent, fields);
      }
      if (xml.querySelector('parsererror') || posts.some(post => !index.has(post.link.getAttribute('href')))) {
        throw new Error('Incomplete search index');
      }
      for (const post of posts) Object.assign(post, index.get(post.link.getAttribute('href')));
    } catch {
      error.hidden = false;
    } finally {
      loading = false;
      render();
    }
  }

  // Every word must match. The last field needed determines the group.
  function match(post, words) {
    let remaining = words;
    for (const key of Object.keys(labels)) {
      if (!post[key]) continue;
      const text = post[key].toLowerCase();
      const missing = remaining.filter(word => !text.includes(word));
      if (!missing.length) return { key, position: text.indexOf(remaining[0]) };
      remaining = missing;
    }
  }

  function excerpt(text, position) {
    // Stop at paragraph and sentence boundaries, including the ends of code lines.
    const before = text.slice(0, position).split(/\n|[.!?]\s/).pop();
    const after = text.slice(position).match(/^.*?(?:[.!?](?=\s)|$)/m)[0];
    const left = before.length > 52 ? '…' + before.slice(-38) : before;
    const right = after.length > 100 ? after.slice(0, 92) + '…' : after;
    return (left + right).trim();
  }

  function highlight(element, text, pattern) {
    element.replaceChildren();
    text.split(pattern).forEach((part, i) => {
      if (i % 2) {
        const mark = document.createElement('mark');
        mark.textContent = part;
        element.append(mark);
      } else {
        element.append(part);
      }
    });
  }

  function render() {
    const query = input.value.trim().normalize().toLowerCase();
    clear.hidden = !input.value;
    all.hidden = !!query;
    results.hidden = !query;
    results.replaceChildren();
    for (const example of examples) {
      if (example.textContent.toLowerCase() === query) example.setAttribute('aria-current', 'true');
      else example.removeAttribute('aria-current');
    }

    const groups = new Map();
    let count = query ? 0 : posts.length;
    if (query) {
      const words = query.split(/\s+/);
      const literal = words.map(word => word.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&'));
      const pattern = new RegExp('(' + literal.join('|') + ')', 'iu');
      for (const post of posts) {
        const found = match(post, words);
        if (!found) continue;
        const item = document.createElement('li');
        const link = post.link.cloneNode(true);
        for (const part of link.children) highlight(part, part.textContent.normalize(), pattern);
        item.append(link);
        if (found.key === 'content') {
          const line = document.createElement('p');
          line.className = 'match-text';
          highlight(line, excerpt(post.content, found.position), pattern);
          item.append(line);
        }
        if (!groups.has(found.key)) groups.set(found.key, document.createElement('ul'));
        groups.get(found.key).append(item);
        count++;
      }
      for (const key of Object.keys(labels)) {
        if (!groups.has(key)) continue;
        const shelf = document.createElement('div');
        shelf.className = 'shelf';
        const name = document.createElement('h4');
        name.textContent = labels[key];
        shelf.append(name, groups.get(key));
        results.append(shelf);
      }
      if (!count && !loading) {
        const message = document.createElement('p');
        message.textContent = '일치하는 글이 없습니다. 단어를 줄이거나 다른 검색어를 입력해 보세요.';
        results.append(message);
      }
    }
    heading.querySelector('strong').textContent = query ? '검색 결과' : '전체 글';
    heading.querySelector('span').textContent = query && loading ? '검색 중…' : count + '편';
  }

  function restore() {
    clearTimeout(saveTimer);
    input.value = (new URLSearchParams(location.hash.slice(1)).get('q') || '').slice(0, input.maxLength);
  }

  function saveQuery() {
    clearTimeout(saveTimer);
    const query = input.value.trim();
    const hash = query ? '#' + new URLSearchParams({ q: query }).toString().replace(/\+/g, '%20') : '';
    if (hash !== location.hash) history.replaceState(history.state, '', location.pathname + location.search + hash);
  }

  function update() {
    render();
    // WebKit limits history changes. Only delay the URL, never the results.
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveQuery, 180);
  }

  function showResults() {
    if (heading.getBoundingClientRect().bottom + 200 > innerHeight) form.scrollIntoView();
  }

  input.addEventListener('input', event => { if (!event.isComposing) update(); });
  input.addEventListener('compositionend', update);
  input.addEventListener('blur', saveQuery);
  clear.addEventListener('click', () => {
    input.value = '';
    render();
    saveQuery();
    input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing) clear.click();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    saveQuery();
    if (input.value.trim()) {
      heading.focus({ preventScroll: true });
      showResults();
    } else input.focus();
  });
  error.querySelector('button').addEventListener('click', loadIndex);
  window.addEventListener('hashchange', () => {
    restore();
    render();
    if (input.value) showResults();
  });
  controls.hidden = false;
  restore();
  if (!input.value && window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  loadIndex();
}());
