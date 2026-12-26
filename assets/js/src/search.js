(function () {
  const controls = document.getElementById('search-controls');
  const form = controls.querySelector('form');
  const input = form.querySelector('input');
  const clear = document.getElementById('search-clear');
  const examples = controls.querySelectorAll('.topics a');
  const error = document.getElementById('search-error');
  const retry = error.querySelector('button');
  const share = controls.querySelector('.search-share');
  const shareAddress = share.querySelector('input');
  const shareStatus = share.querySelector('[role="status"]');
  const all = document.getElementById('all-stories');
  const results = document.getElementById('search-results');
  const heading = document.getElementById('search-heading');
  const shortcuts = document.getElementById('profile-shortcuts');
  const profileQueries = new Set([
    '이력서', '개발자이력서', '개발자용이력서', '교육이력서', '교육용이력서', 'resume', 'résumé', 'cv',
    '고승우', '고승우소개', '고승우이력서', '자기소개', 'kosnoa', 'seungwooko', 'koseungwoo'
  ]);
  const posts = Array.from(all.querySelectorAll('.story'), link => ({
    link,
    title: link.textContent.trim().normalize(),
    problem: link.querySelector('.problem')?.textContent.normalize()
  }));
  const labels = { title: '제목', project: '프로젝트', tag: '태그', category: '카테고리', content: '본문' };
  let request;
  let saveTimer;

  // Keep the rendered titles and URLs usable even if the full-text index fails.
  async function loadIndex(event) {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    const timeout = setTimeout(() => controller.abort(), 4000);
    // A WebKit tap can activate Retry without focusing it. Respect later focus moves.
    let focusResult = event?.currentTarget === retry;
    const cancelFocus = () => { focusResult = false; };
    if (focusResult) document.addEventListener('focusin', cancelFocus);
    error.hidden = true;
    render();
    try {
      const response = await fetch(form.dataset.index, { cache: 'no-cache', signal: controller.signal });
      if (!response.ok) throw new Error('Search index unavailable');
      const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
      if (request !== controller) return;
      const index = new Map();
      for (const entry of xml.querySelectorAll('search > entry')) {
        if (!entry.querySelector('content')) throw new Error('Missing post content');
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
      if (request === controller) error.hidden = false;
    } finally {
      clearTimeout(timeout);
      document.removeEventListener('focusin', cancelFocus);
      if (request === controller) {
        request = null;
        render();
        if (focusResult) {
          if (error.hidden) focusResults();
          else retry.focus();
        }
      }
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

  // Prefer literal matches. Only expand known variants, never strip punctuation from code.
  function alternativeQuery(query) {
    const problem = posts.find(post => post.problem?.toLowerCase().replace(/\s+/g, '') === query);
    if (problem) return problem.problem;
    return query.replace(/(^|\s)(boj|백준)(\d+)(?=$|\s)/gi, '$1$2 $3')
      .replace(/(^|\s)j-pop(?=$|\s)/gi, '$1JPOP');
  }

  function find(query) {
    const words = query.toLowerCase().split(/\s+/);
    return posts.map(post => ({ post, found: match(post, words) })).filter(item => item.found);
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
    // Profile links are independent of the article index and its result count.
    const shortcutCount = shortcuts && profileQueries.has(query.replace(/\s+/g, '')) ? shortcuts.childElementCount : 0;
    if (shortcuts) shortcuts.hidden = !shortcutCount;
    clear.hidden = !input.value;
    all.hidden = !!query;
    share.hidden = !query;
    shareStatus.textContent = '';
    shareAddress.hidden = true;
    results.hidden = !query;
    results.replaceChildren();
    for (const example of examples) {
      if (example.textContent.toLowerCase() === query) example.setAttribute('aria-current', 'true');
      else example.removeAttribute('aria-current');
    }

    const groups = new Map();
    let count = query ? 0 : posts.length;
    if (query) {
      let term = query;
      let matches = find(term);
      if (!matches.length) {
        term = alternativeQuery(query);
        if (term !== query) matches = find(term);
        if (matches.length) {
          const note = document.createElement('p');
          const suggestion = document.createElement('a');
          suggestion.href = queryHash(term);
          suggestion.textContent = term;
          note.append('‘', suggestion, '’ 검색 결과를 보여 드립니다.');
          results.append(note);
        }
      }
      const words = term.split(/\s+/);
      const literal = words.map(word => word.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&'));
      const pattern = new RegExp('(' + literal.join('|') + ')', 'iu');
      for (const { post, found } of matches) {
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
        const name = document.createElement('h3');
        name.textContent = labels[key];
        shelf.append(name, groups.get(key));
        results.append(shelf);
      }
      if (!count && !request && !shortcutCount) {
        const message = document.createElement('p');
        message.textContent = error.hidden
          ? '일치하는 글이 없습니다. 단어를 줄이거나 다른 검색어를 입력해 보세요.'
          : '제목과 문제명에서 찾지 못했습니다. 위에서 본문 검색을 다시 시도해 주세요.';
        results.append(message);
      }
    }
    heading.querySelector('strong').textContent = !query ? '전체 글' : error.hidden ? '검색 결과' : '제목·문제명 검색 결과';
    const articleCount = query && request ? '검색 중…' : count + '편';
    heading.querySelector('span').textContent = shortcutCount
      ? '바로가기 ' + shortcutCount + '개 · 글 ' + articleCount
      : articleCount;
  }

  function restore() {
    clearTimeout(saveTimer);
    // Treat raw C++ as a token. Older links still use a single + for a space.
    const params = location.hash.slice(1).replace(/(^q=|&q=|\+|%20)(c)\+\+(?=$|[+&]|%20)/gi, '$1$2%2B%2B');
    input.value = (new URLSearchParams(params).get('q') || '').slice(0, input.maxLength);
  }

  function queryHash(query) {
    return query ? '#' + new URLSearchParams({ q: query }).toString().replace(/\+/g, '%20') : '';
  }

  function saveQuery() {
    clearTimeout(saveTimer);
    const hash = queryHash(input.value.trim());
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

  function focusResults() {
    if (!input.value.trim()) return input.focus();
    heading.focus({ preventScroll: true });
    showResults();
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
    focusResults();
  });
  retry.addEventListener('click', loadIndex);
  share.querySelector('button').addEventListener('click', async () => {
    const query = input.value.trim();
    const address = location.origin + location.pathname + queryHash(query);
    try {
      await navigator.clipboard.writeText(address);
      if (input.value.trim() === query) shareStatus.textContent = '검색 주소를 복사했어요.';
    } catch {
      if (input.value.trim() !== query) return;
      shareAddress.value = address;
      shareAddress.hidden = false;
      shareAddress.select();
      shareStatus.textContent = '선택한 주소를 직접 복사해 주세요.';
    }
  });
  window.addEventListener('hashchange', () => {
    restore();
    render();
    if (input.value) showResults();
  });
  document.getElementById('search-help').hidden = true;
  controls.hidden = false;
  restore();
  if (!input.value && window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  loadIndex();
}());
