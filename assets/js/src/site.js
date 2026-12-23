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
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      mobileMenu.hidden = open;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
        menuBtn.focus();
      }
    });
  }

  // Cmd/Ctrl + K search shortcut
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      const searchInput = document.getElementById('local-search-input');
      if (searchInput) {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
        return;
      }
      const searchLink = document.querySelector('[data-search-shortcut]');
      if (searchLink) {
        event.preventDefault();
        window.location.href = searchLink.href;
      }
    }
  });

  // Back to top button
  const b2t = document.getElementById('back-to-top');
  if (b2t) {
    const toggleB2T = () => {
      b2t.classList.toggle('is-visible', window.scrollY > 360);
    };
    window.addEventListener('scroll', toggleB2T, { passive: true });
    toggleB2T();
    b2t.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

    const codeCell = wrapper.querySelector('td.code pre, pre.highlight, pre');
    if (!codeCell) return;

    const bar = document.createElement('div');
    bar.className = 'code-window-bar';
    bar.innerHTML =
      '<div class="code-window-meta">' +
        '<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="code-lang">' + (lang || 'CODE') + '</span>' +
      '</div>' +
      '<button type="button" class="code-copy-btn" aria-label="코드 복사">복사</button>';

    const copyBtn = bar.querySelector('.code-copy-btn');
    copyBtn.addEventListener('click', async () => {
      const text = codeCell.innerText.replace(/\n$/, '');
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '복사됨 ✓';
        copyBtn.classList.add('is-copied');
        setTimeout(() => {
          copyBtn.textContent = '복사';
          copyBtn.classList.remove('is-copied');
        }, 1500);
      } catch {
        copyBtn.textContent = '복사 실패';
        setTimeout(() => { copyBtn.textContent = '복사'; }, 1500);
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
        setActive(current);
      };

      window.addEventListener('scroll', updateToc, { passive: true });
      updateToc();
    }
  }
}());
