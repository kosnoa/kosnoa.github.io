const preview = document.getElementById('resume-preview');
const status = document.getElementById('resume-viewer-status');
const retry = document.getElementById('resume-retry');
const alternative = document.getElementById('resume-alternative');
const viewer = document.getElementById('resume-viewer');
const pdf = document.getElementById('resume-pdf');
const pages = document.getElementById('resume-pages');
const zoomOut = document.getElementById('resume-zoom-out');
const zoomIn = document.getElementById('resume-zoom-in');
const zoomLevel = document.getElementById('resume-zoom-level');
const fit = document.getElementById('resume-zoom-fit');
const maxZoom = 4;
let zoom = 1;

// Native disabled drops keyboard focus when the current button reaches its limit.
function setZoomLimit(button, atLimit) {
  button.setAttribute('aria-disabled', String(atLimit));
  button.tabIndex = atLimit ? -1 : 0;
}

function setZoom(nextZoom) {
  if (nextZoom < 1 || nextZoom > maxZoom) return;
  const center = (viewer.scrollLeft + viewer.clientWidth / 2) / zoom;
  const top = viewer.scrollTop / zoom;
  zoom = nextZoom;
  pages.style.width = (zoom * 100) + '%';
  zoomLevel.value = (zoom * 100) + '%';
  setZoomLimit(zoomOut, zoom === 1);
  setZoomLimit(zoomIn, zoom === maxZoom);
  fit.textContent = zoom === 1 ? '크게 읽기' : '화면 맞춤';
  viewer.scrollLeft = center * zoom - viewer.clientWidth / 2;
  viewer.scrollTop = top * zoom;
}

zoomOut.addEventListener('click', () => setZoom(zoom - 0.5));
zoomIn.addEventListener('click', () => setZoom(zoom + 0.5));
fit.addEventListener('click', () => setZoom(zoom === 1 ? 2.5 : 1));

// A focused, zoomed region should pan on the first keypress in WebKit too.
viewer.addEventListener('keydown', event => {
  if (event.target !== viewer || zoom === 1 || event.altKey || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.isComposing) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  viewer.scrollLeft += event.key === 'ArrowRight' ? 40 : -40;
});

// PDF.js measures text in PDF points. Keep its layer aligned even after rotation.
const resizeText = new ResizeObserver(entries => {
  for (const { target, contentRect } of entries) {
    target.style.setProperty('--text-scale', contentRect.width / Number(target.dataset.width));
  }
});

function linkLabel(url) {
  if (url.protocol === 'mailto:') return '이메일 보내기';
  let path = url.pathname;
  try {
    path = decodeURIComponent(path).replace(/\s+/g, ' ');
  } catch {
    // Keep the original path if a PDF contains an invalid escape sequence.
  }
  const problem = path.match(/\/백준\/[^/]+\/([^/]+)\//);
  if (url.hostname === 'github.com' && problem) return 'GitHub · 백준 ' + problem[1];
  return url.hostname + path.replace(/\/$/, '');
}

function addLinks(sheet, viewport, annotations) {
  for (const annotation of annotations) {
    if (annotation.subtype !== 'Link' || !annotation.url || !annotation.rect) continue;
    const url = new URL(annotation.url);
    if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) continue;
    const [left, bottom, right, top] = annotation.rect;
    const [x1, y1] = viewport.convertToViewportPoint(left, bottom);
    const [x2, y2] = viewport.convertToViewportPoint(right, top);
    const link = document.createElement('a');
    link.href = url.href;
    link.className = 'resume-link';
    link.lang = 'ko';
    if (url.protocol !== 'mailto:') {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    link.setAttribute('aria-label', linkLabel(url) + (link.target ? ' (새 창)' : ''));
    link.style.left = (100 * Math.min(x1, x2) / viewport.width) + '%';
    link.style.top = (100 * Math.min(y1, y2) / viewport.height) + '%';
    link.style.width = (100 * Math.abs(x2 - x1) / viewport.width) + '%';
    link.style.height = (100 * Math.abs(y2 - y1) / viewport.height) + '%';
    sheet.append(link);
  }
}

// Offer the same destinations at a usable size without moving the PDF annotations.
function showLinkList() {
  const details = preview.querySelector('.resume-links');
  const list = details.querySelector('ul');
  const seen = new Set();
  list.replaceChildren();
  for (const link of pages.querySelectorAll('.resume-link')) {
    if (seen.has(link.href)) continue;
    seen.add(link.href);
    const item = document.createElement('li');
    const copy = link.cloneNode(false);
    copy.removeAttribute('class');
    copy.removeAttribute('style');
    copy.textContent = linkLabel(link);
    item.append(copy);
    list.append(item);
  }
  details.querySelector('span').textContent = seen.size + '개';
  details.hidden = !seen.size;
}

async function renderPage(page, TextLayer, total) {
  const sheet = document.createElement('div');
  sheet.className = 'resume-sheet';
  sheet.setAttribute('role', 'group');
  sheet.setAttribute('aria-label', 'Page ' + page.pageNumber + ' of ' + total);
  const original = page.getViewport({ scale: 1 });
  sheet.dataset.width = original.width;

  // Keep the memory cap for high-density mobile displays.
  const width = Math.max(960, Math.min(viewer.parentElement.clientWidth * maxZoom, 1600));
  const viewport = page.getViewport({ scale: width / original.width });
  const scale = Math.min(window.devicePixelRatio || 1, 2,
    Math.sqrt(8000000 / (viewport.width * viewport.height)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width * scale);
  canvas.height = Math.floor(viewport.height * scale);
  canvas.setAttribute('aria-hidden', 'true');
  sheet.append(canvas);
  await page.render({ canvas, viewport, transform: [scale, 0, 0, scale, 0, 0] }).promise;

  const text = document.createElement('div');
  text.className = 'resume-text';
  sheet.append(text);
  const layer = new TextLayer({
    textContentSource: await page.getTextContent(), container: text, viewport: original
  });
  await layer.render();
  addLinks(sheet, original, await page.getAnnotations());
  return sheet;
}

async function showResume(event) {
  // WebKit can activate Retry without focusing it. Respect any later focus move.
  let focusResult = event?.currentTarget === retry;
  const cancelFocus = () => { focusResult = false; };
  if (focusResult) document.addEventListener('focusin', cancelFocus);
  status.textContent = 'PDF를 불러오는 중입니다.';
  retry.hidden = alternative.hidden = true;
  preview.setAttribute('aria-busy', 'true');
  let task;
  let phase = 'file';
  try {
    const response = await fetch(pdf.href, { signal: AbortSignal.timeout(15000) });
    if (response.status === 404 || response.status === 410) {
      status.textContent = '이력서 파일을 찾을 수 없습니다. 경력 요약을 읽거나 다른 이력서를 선택해 주세요.';
      document.querySelector('.resume-meta h2').textContent = '영문 PDF 없음';
      const other = document.querySelector('.resume-page .topics a:not([aria-current])').cloneNode(true);
      other.append(' 이력서');
      const actions = pdf.parentElement;
      const replacingFocus = actions.contains(document.activeElement);
      alternative.hidden = false;
      actions.replaceChildren(alternative, other);
      if (focusResult || replacingFocus) alternative.focus();
      return;
    }
    if (!response.ok) throw new Error('PDF ' + response.status);
    const data = await response.arrayBuffer();
    phase = 'render';
    const { getDocument, GlobalWorkerOptions, TextLayer } = await import('../../lib/pdfjs/pdf.min.mjs');
    GlobalWorkerOptions.workerSrc = new URL('../../lib/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    task = getDocument({ data });
    const doc = await task.promise;
    const fragment = document.createDocumentFragment();
    for (let number = 1; number <= doc.numPages; number++) {
      const page = await doc.getPage(number);
      fragment.append(await renderPage(page, TextLayer, doc.numPages));
      page.cleanup();
    }
    pages.replaceChildren(fragment);
    showLinkList();
    for (const sheet of pages.children) resizeText.observe(sheet);
    viewer.hidden = false;
    setZoom(1);
    preview.classList.add('is-ready');
    status.textContent = '';
    if (focusResult) viewer.focus({ preventScroll: true });
  } catch (error) {
    console.warn('Unable to load resume preview.', error);
    if (phase === 'file') {
      status.textContent = 'PDF를 불러오지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.';
      retry.hidden = false;
      if (focusResult) retry.focus({ preventScroll: true });
    } else {
      status.textContent = '미리보기를 표시할 수 없습니다. 위의 ‘원본 열기’로 PDF를 확인해 주세요.';
      if (focusResult) pdf.focus();
    }
  } finally {
    document.removeEventListener('focusin', cancelFocus);
    preview.removeAttribute('aria-busy');
    if (task) await task.destroy();
  }
}

retry.addEventListener('click', showResume);
showResume();
