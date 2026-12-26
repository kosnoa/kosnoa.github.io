(function () {
  const STORAGE_KEY = 'kosnoa-theme';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  function resolveTheme(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    return media.matches ? 'dark' : 'light';
  }

  function applyTheme(pref, persist) {
    const normalized = (pref === 'light' || pref === 'dark' || pref === 'system') ? pref : 'system';
    root.dataset.themePref = normalized;
    root.dataset.theme = resolveTheme(normalized);
    if (persist) {
      try {
        if (normalized === 'system') localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, normalized);
      } catch {}
    }
    document.querySelectorAll('[data-theme-option]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeOption === normalized));
    });
  }

  // Sync theme buttons on load
  const initialPref = root.dataset.themePref || 'system';
  applyTheme(initialPref, false);

  document.querySelectorAll('[data-theme-option]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeOption, true));
  });
  const themeSwitch = document.querySelector('.theme-switch');
  if (themeSwitch) themeSwitch.hidden = false;

  media.addEventListener('change', () => {
    if ((root.dataset.themePref || 'system') === 'system') {
      applyTheme('system', false);
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      applyTheme(event.newValue || 'system', false);
    }
  });

  // Mobile navigation drawer
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('site-mobile-menu');
  if (menuBtn && mobileMenu) {
    const drawer = menuBtn.closest('details');
    const mobileWidth = window.matchMedia('(max-width: 767px)');
    function syncMenu() {
      menuBtn.setAttribute('aria-expanded', String(drawer.open));
      menuBtn.setAttribute('aria-label', drawer.open ? '메뉴 닫기' : '메뉴 열기');
    }

    function closeMenu() {
      mobileMenu.scrollTop = 0;
      drawer.open = false;
    }

    drawer.addEventListener('toggle', syncMenu);
    drawer.classList.add('is-enhanced');
    syncMenu();
    mobileMenu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    function closeOutside(event) {
      if (drawer.open && !drawer.contains(event.target)) closeMenu();
    }
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    mobileWidth.addEventListener('change', closeMenu);
    window.addEventListener('pageshow', closeMenu);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.open) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // Search and taxonomy pages store their state in the fragment.
  const skip = document.querySelector('.home-skip');
  const main = document.getElementById('main');
  if (skip && main) {
    skip.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: 'start' });
    });
  }

  // Preserve native editing and IME shortcuts inside input fields.
  const searchLinks = document.querySelectorAll('[data-search-shortcut]');
  const apple = /mac|iphone|ipad|ipod/i.test(navigator.userAgentData?.platform || navigator.platform);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229 ||
        event.altKey || event.shiftKey || !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== 'k' || event.target.isContentEditable ||
        event.target.matches?.('input, textarea, select')) return;
    const input = document.getElementById('local-search-input');
    if (input && input.getClientRects().length) {
      event.preventDefault();
      input.focus();
      input.select();
    } else if (!input && searchLinks.length) {
      event.preventDefault();
      window.location.href = searchLinks[0].href;
    }
  });
  searchLinks.forEach(link => {
    const key = link.querySelector('kbd');
    key.textContent = apple ? '⌘K' : 'Ctrl+K';
    key.hidden = false;
    link.setAttribute('aria-keyshortcuts', 'Meta+K Control+K');
  });

  // Back to top button
  const b2t = document.getElementById('back-to-top');
  if (b2t) {
    const toggleB2T = () => {
      const visible = window.scrollY > 360;
      b2t.classList.toggle('is-visible', visible);
      b2t.disabled = !visible;
    };
    window.addEventListener('scroll', toggleB2T, { passive: true });
    toggleB2T();
    b2t.addEventListener('click', () => {
      const brand = document.querySelector('.site-brand');
      if (brand) brand.focus({ preventScroll: true });
      // CSS scroll-behavior respects prefers-reduced-motion.
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }

  // Enhance article code blocks with language label & copy button
  const langNames = {
    cpp: 'C++', 'c++': 'C++', c: 'C',
    js: 'JavaScript', javascript: 'JavaScript',
    ts: 'TypeScript', typescript: 'TypeScript',
    py: 'Python', python: 'Python',
    html: 'HTML', css: 'CSS', scss: 'SCSS',
    sh: 'Shell', bash: 'Bash', zsh: 'Zsh',
    json: 'JSON', yaml: 'YAML', yml: 'YAML',
    md: 'Markdown', markdown: 'Markdown',
    sql: 'SQL', ruby: 'Ruby', liquid: 'Liquid', plaintext: 'Text'
  };

  document.querySelectorAll('.article-page .post-body div.highlighter-rouge, .article-page .post-body figure.highlight, .article-page .post-body > div.highlight').forEach((wrapper) => {
    if (wrapper.dataset.codeEnhanced || wrapper.closest('[data-code-enhanced]')) return;
    wrapper.dataset.codeEnhanced = 'true';

    let lang = '';
    for (const cls of wrapper.classList) {
      if (cls.startsWith('language-')) {
        const raw = cls.slice('language-'.length).toLowerCase();
        lang = langNames[raw] || raw.toUpperCase();
        break;
      }
    }

    // The line-number gutter precedes the code in document order.
    const codeCell = wrapper.querySelector('td.code pre') ||
      wrapper.querySelector('pre.highlight') || wrapper.querySelector('pre');
    if (!codeCell || codeCell.closest('.gutter')) return;

    const bar = document.createElement('div');
    bar.className = 'code-window-bar';
    bar.innerHTML =
      '<div class="code-window-meta">' +
        '<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="code-lang"></span>' +
      '</div>' +
      '<span class="code-copy-status" role="status"></span>' +
      '<button type="button" class="code-copy-btn" aria-label="코드 복사">복사</button>';

    bar.querySelector('.code-lang').textContent = lang || 'CODE';
    const copyBtn = bar.querySelector('.code-copy-btn');
    const copyStatus = bar.querySelector('.code-copy-status');
    let clearStatus;
    copyBtn.addEventListener('click', async () => {
      clearTimeout(clearStatus);
      copyStatus.textContent = '';
      copyBtn.classList.remove('is-copied');
      try {
        await navigator.clipboard.writeText(codeCell.textContent.replace(/\n$/, ''));
        copyStatus.textContent = '복사됨 ✓';
        copyBtn.classList.add('is-copied');
        clearStatus = setTimeout(() => {
          copyStatus.textContent = '';
          copyBtn.classList.remove('is-copied');
        }, 2500);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(codeCell);
        const last = document.createTreeWalker(codeCell, NodeFilter.SHOW_TEXT).lastChild();
        if (last?.data.endsWith('\n')) range.setEnd(last, last.length - 1);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copyStatus.textContent = '선택한 코드를 직접 복사해 주세요.';
      }
    });

    const target = wrapper.querySelector('.highlight') || wrapper;
    target.prepend(bar);
  });

  // Desktop sticky TOC active heading scrollspy
  const tocRail = document.querySelector('.article-toc-rail');
  if (tocRail) {
    const tocLinks = Array.from(tocRail.querySelectorAll('a[href^="#"]'));
    const headings = tocLinks
      .map((link) => {
        const id = decodeURIComponent(link.getAttribute('href').slice(1));
        return { link, el: document.getElementById(id) };
      })
      .filter((item) => item.el);

    if (headings.length) {
      const setActive = (activeLink) => {
        tocLinks.forEach((link) => {
          if (link === activeLink) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      };

      const updateToc = () => {
        const threshold = 110;
        let current = headings[0].link;
        for (const item of headings) {
          if (item.el.getBoundingClientRect().top <= threshold) {
            current = item.link;
          } else {
            break;
          }
        }
        const scroller = document.scrollingElement;
        if (scroller && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1) {
          // Several anchors can share the same final scroll position on tall screens.
          const target = headings.find((item) => item.el.matches(':target'));
          const inset = target ? parseFloat(getComputedStyle(target.el).scrollMarginTop) || 0 : 0;
          if (target && target.el.getBoundingClientRect().top >= inset - 1) {
            current = target.link;
          } else if (scroller.scrollTop > 0) {
            current = headings[headings.length - 1].link;
          }
        }
        setActive(current);
      };

      window.addEventListener('scroll', updateToc, { passive: true });
      window.addEventListener('resize', updateToc);
      window.addEventListener('hashchange', updateToc);
      updateToc();
    }
  }
}());
