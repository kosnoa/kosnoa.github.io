// Run against a local Jekyll server. The Playwright module and Chrome are test-only.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

const origin = new URL(process.argv[2] || 'http://127.0.0.1:4000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname), 'Use a local build');
const mobile = { width: 390, height: 844 };
const desktop = { width: 1440, height: 1200 };

async function testThemeFallback(page) {
  const theme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  await page.route('**/site.js*', route => route.abort());
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  assert.equal(await page.isVisible('.theme-switch'), false);
  assert.equal(await theme(), 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  assert.equal(await theme(), 'dark');
  await page.reload();
  await page.emulateMedia({ colorScheme: 'light' });
  assert.equal(await theme(), 'light');

  // A saved manual choice must still override the system before site.js runs.
  await page.evaluate(() => localStorage.setItem('kosnoa-theme', 'dark'));
  await page.reload();
  assert.equal(await theme(), 'dark');
  await page.unroute('**/site.js*');
  await page.reload();
  await page.click('[data-theme-option="system"]');
  assert.equal(await theme(), 'light');
  assert.equal(await page.evaluate(() => localStorage.getItem('kosnoa-theme')), null);
}

async function testResumeRetry(page) {
  const retry = page.locator('#resume-retry');
  const failOnce = () => page.route('**/*.pdf', route =>
    route.fulfill({ status: 503, body: '' }), { times: 1 });

  await failOnce();
  await page.goto('/resume/developer/');
  await retry.waitFor();
  assert.equal(await page.isVisible('.resume-links'), false);
  // Reproduce a WebKit tap in Chrome: activate the button without focusing it.
  await page.focus('#main');
  await retry.evaluate(button => button.addEventListener('mousedown', event => {
    event.preventDefault();
  }, { once: true }));
  await retry.tap();
  await page.waitForSelector('#resume-preview.is-ready');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'resume-viewer');
  assert.ok(await page.isVisible('.resume-links summary'));

  for (const missing of [false, true]) {
    await failOnce();
    await page.goto('/resume/education/');
    await retry.waitFor();
    // Respect a focus move during the fetch, unless that very link is replaced.
    await page.route('**/*.pdf', async route => {
      await page.focus('#resume-pdf');
      if (missing) await route.fulfill({ status: 404, body: '' });
      else await route.continue();
    }, { times: 1 });
    await retry.press('Enter');
    await page.waitForSelector(missing ? '#resume-alternative' : '#resume-preview.is-ready');
    assert.equal(await page.evaluate(() => document.activeElement.id),
      missing ? 'resume-alternative' : 'resume-pdf');
  }
}

async function test(browser) {
  const errors = [];
  const context = await browser.newContext({
    baseURL: origin.origin, viewport: mobile, reducedMotion: 'reduce', hasTouch: true
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'www.googletagmanager.com') errors.push('Analytics on a local host');
    return url.origin === origin.origin ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async text => {
        if (window.denyCopy) throw new Error('Denied');
        window.copied = text;
      }
    } });
  });

  await testThemeFallback(page);
  await page.goto('/');
  await page.tap('#mobile-menu-toggle');
  await page.tap('#site-mobile-menu a[href="/#projects"]');
  await page.waitForSelector('#projects:target');
  assert.equal(await page.isVisible('#site-mobile-menu'), false);
  assert.ok(await page.evaluate(() =>
    document.querySelector('#projects-title').getBoundingClientRect().top >=
    document.querySelector('#header').getBoundingClientRect().bottom));

  await page.goto('/search/#q=C++');
  await page.waitForFunction(() => document.querySelector('#search-heading span').textContent.endsWith('편'));
  assert.equal(await page.inputValue('#local-search-input'), 'C++');
  const results = page.locator('#search-results a.story');
  const before = [page.url(), await results.count()];
  assert.ok(before[1] > 0);
  await page.focus('.home-skip');
  await page.keyboard.press('Enter');
  assert.deepEqual([page.url(), await results.count()], before);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  await page.fill('#local-search-input', '소수경로');
  assert.ok((await results.first().getAttribute('href')).includes('BOJ_1963'));

  const shortcuts = page.locator('#profile-shortcuts a:visible');
  const profilePaths = ['/resume/developer/', '/resume/education/', '/about/'];
  for (const query of ['이력서', '고승우', 'Seungwoo Ko', 'kosnoa']) {
    await page.fill('#local-search-input', query);
    assert.deepEqual(await shortcuts.evaluateAll(links => links.map(link => link.pathname)), profilePaths);
    assert.equal(await page.innerText('#search-heading span'), '바로가기 3개 · 글 ' + await results.count() + '편');
    assert.equal(await page.isVisible('#search-results > p'), false);
  }
  await page.fill('#local-search-input', '이력서');
  await page.press('#local-search-input', 'Enter');
  assert.ok(await page.$eval('#search-heading', el =>
    el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'));
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.pathname), profilePaths[0]);
  await page.reload();
  await shortcuts.first().waitFor();
  await page.click('#search-clear');
  assert.equal(await shortcuts.count(), 0);
  assert.ok(await page.isVisible('#all-stories'));

  await page.route('**/search.xml', route => route.fulfill({ status: 503, body: '' }));
  await page.reload();
  await page.waitForSelector('#search-error');
  await page.fill('#local-search-input', '교육용 이력서');
  assert.equal(await shortcuts.count(), 3);
  await page.fill('#local-search-input', '큐');
  assert.equal(await shortcuts.count(), 0);
  const retrySearch = page.locator('#search-error button');
  await retrySearch.press('Enter');
  await retrySearch.waitFor();
  assert.ok(await retrySearch.evaluate(button => button === document.activeElement));
  await page.unroute('**/search.xml');
  await page.route('**/search.xml', async route => {
    await page.focus('#local-search-input');
    await route.fulfill({ status: 503, body: '' });
  }, { times: 1 });
  await retrySearch.press('Enter');
  await retrySearch.waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'local-search-input');
  await page.focus('#main');
  await retrySearch.evaluate(button => button.addEventListener('mousedown', event => {
    event.preventDefault();
  }, { once: true }));
  await retrySearch.tap();
  await page.waitForSelector('#search-results .match-text');
  assert.equal(await page.inputValue('#local-search-input'), '큐');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'search-heading');

  await page.goto('/tags/');
  await page.press('[data-tag="C++"]', 'Enter');
  await page.press('#tag-heading a', 'Enter');
  await page.waitForSelector('#tag-heading a', { state: 'hidden' });
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tag-directory');
  await page.keyboard.press('Tab');
  assert.ok(await page.$eval('#tag-directory a', link => link === document.activeElement));

  await page.goto('/tag/#/C++');
  const links = page.locator('.posts-collapse article a.post-title-link');
  const raw = await links.allTextContents();
  assert.ok(raw.length > 0);
  await page.goto('/tag/#/C%2B%2B');
  assert.deepEqual(await links.allTextContents(), raw);
  await page.goto('/tag/#/%E0%A4%A');
  await page.waitForSelector('#collection-message:not(:empty)');
  assert.ok(await page.isVisible('#collection-directory'));

  await page.goto('/algorithm/c++/2023/01/08/BFS_(Breadth-First-Search)/');
  const source = fs.readFileSync('_posts/2023-01-08-BFS_(Breadth-First-Search).md', 'utf8');
  const expected = source.replace(/\r\n/g, '\n').match(/\x60{3}cpp\n([\s\S]*?)\n\x60{3}/)[1];
  await page.click('.code-copy-btn');
  assert.equal(await page.evaluate(() => window.copied), expected);
  await page.evaluate(() => { window.denyCopy = true; });
  await page.click('.code-copy-btn');
  assert.equal(await page.evaluate(() => getSelection().toString()), expected);

  for (const version of ['developer', 'education']) {
    await page.goto('/resume/' + version + '/');
    await page.waitForSelector('#resume-preview.is-ready');
    assert.notEqual(await page.evaluate(() => document.activeElement.id), 'resume-viewer');
    assert.ok(await page.$eval('#resume-viewer', el => el.scrollWidth === el.clientWidth));
    assert.ok(await page.locator('.resume-link').count() > 0);
    const linkMenu = page.locator('.resume-links summary');
    await linkMenu.press('Enter');
    const targets = page.locator('.resume-links a');
    const destinations = links => [...new Set(links.map(a => a.href))];
    assert.deepEqual(await targets.evaluateAll(destinations),
      await page.locator('.resume-link').evaluateAll(destinations));
    assert.ok(await targets.evaluateAll(links => links.every(a =>
      a.getBoundingClientRect().height >= 44 && a.textContent && !/%[a-f0-9]{2}/i.test(a.textContent))));
    await page.keyboard.press('Tab');
    assert.ok(await targets.first().evaluate(a => a === document.activeElement));
    await linkMenu.tap();
    assert.equal(await targets.first().isVisible(), false);
    for (const [direction, limit] of [['in', '400%'], ['out', '100%']]) {
      const button = page.locator('#resume-zoom-' + direction);
      await button.focus();
      for (let i = 0; i < 7; i++) await page.keyboard.press('Enter');
      assert.equal(await page.innerText('#resume-zoom-level'), limit);
      assert.ok(await button.isDisabled());
      assert.ok(await button.evaluate(el => el === document.activeElement));
    }
    await page.click('#resume-zoom-fit');
    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await page.innerText('#resume-zoom-level'), '250%');
    await page.setViewportSize(mobile);
  }

  await testResumeRetry(page);
  await page.setViewportSize(desktop);
  await page.goto('/개발/2026/12/06/exam-check-rules/');
  const last = page.locator('.article-toc-rail a').last();
  await last.click();
  await page.waitForFunction(() => {
    const link = document.querySelector('.article-toc-rail a[aria-current="true"]');
    return link && link.hash === location.hash && !!document.querySelector('h2:target');
  });
  assert.equal(await last.getAttribute('aria-current'), 'true');
  await page.click('#back-to-top');
  await page.waitForSelector('#back-to-top:disabled', { state: 'attached' });
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains('site-brand')), true);
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await test(browser);
    console.log('Blog UI checks passed');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
