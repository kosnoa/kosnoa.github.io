// Use the existing tag archive links until this inline filter is available.
(function () {
  const directory = document.getElementById('tag-directory');
  const results = document.getElementById('tag-results');
  const links = Array.from(directory.querySelectorAll('[data-tag]'));
  const days = results.querySelectorAll('.shelf');
  const posts = Array.from(results.querySelectorAll('[data-tags]'), element => ({
    element,
    tags: JSON.parse(element.dataset.tags)
  }));
  const heading = document.getElementById('tag-heading');
  const reset = heading.querySelector('a');
  const title = heading.querySelector('strong');
  const count = heading.querySelector('span');

  function selectTag() {
    let name;
    try {
      if (location.hash.startsWith('#/')) name = decodeURIComponent(location.hash.slice(2).replace(/\/+$/, ''));
    } catch {
      // A malformed bookmark should still show the full list.
    }
    const selected = links.find(link => link.dataset.tag === name);
    const unknown = !selected && location.hash.startsWith('#/') && location.hash.length > 2;
    document.getElementById('tag-message').hidden = !unknown;
    links.forEach(link => {
      if (link === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    let total = 0;
    posts.forEach(({element, tags}) => {
      element.hidden = !!selected && !tags.includes(name);
      if (!element.hidden) total++;
    });
    days.forEach(day => {
      day.hidden = !day.querySelector('li:not([hidden])');
    });
    title.textContent = selected ? '#' + name : '전체 글';
    count.textContent = total + '편';
    reset.hidden = !selected && !unknown;
    if (!selected) return;
    if (selected.matches(':focus-visible')) results.focus({preventScroll: true});
    if (heading.getBoundingClientRect().bottom + 150 > innerHeight) {
      directory.scrollIntoView();
      if (heading.getBoundingClientRect().bottom + 100 > innerHeight) results.scrollIntoView();
    }
  }

  links.forEach(link => { link.href = link.hash; });
  window.addEventListener('hashchange', selectTag);
  results.classList.add('is-filterable');
  selectTag();
}());
