const status = document.getElementById('resume-viewer-status');
const viewer = document.getElementById('resume-viewer');
const pdf = document.getElementById('resume-pdf');
const pages = document.getElementById('resume-pages');
const controls = document.getElementById('resume-zoom');
const zoomOut = document.getElementById('resume-zoom-out');
const zoomIn = document.getElementById('resume-zoom-in');
const zoomLevel = document.getElementById('resume-zoom-level');
const help = document.getElementById('resume-viewer-help');
const maxZoom = 4;
let zoom = window.matchMedia('(max-width: 639px)').matches ? 2.5 : 1;

function setZoom(nextZoom) {
  const center = (viewer.scrollLeft + viewer.clientWidth / 2) / zoom;
  const top = viewer.scrollTop / zoom;
  zoom = Math.max(1, Math.min(maxZoom, nextZoom));
  pages.style.width = `${zoom * 100}%`;
  zoomLevel.value = `${zoom * 100}%`;
  zoomOut.disabled = zoom === 1;
  zoomIn.disabled = zoom === maxZoom;
  help.textContent = zoom > 1
    ? '이력서를 좌우로 밀어서 읽을 수 있습니다.'
    : '+ 버튼으로 글씨를 확대할 수 있습니다.';
  viewer.scrollLeft = center * zoom - viewer.clientWidth / 2;
  viewer.scrollTop = top * zoom;
}

zoomOut.addEventListener('click', () => setZoom(zoom - 0.5));
zoomIn.addEventListener('click', () => setZoom(zoom + 0.5));
document.getElementById('resume-zoom-fit').addEventListener('click', () => setZoom(1));
setZoom(zoom);

async function showResume() {
  status.hidden = false;
  try {
    // Serve PDF.js locally so previews work on every hostname and touch device.
    const { getDocument, GlobalWorkerOptions } = await import('../../lib/pdfjs/pdf.min.mjs');
    GlobalWorkerOptions.workerSrc = new URL('../../lib/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    const pdfDocument = await getDocument({ url: pdf.href }).promise;

    for (let number = 1; number <= pdfDocument.numPages; number++) {
      const page = await pdfDocument.getPage(number);
      const original = page.getViewport({ scale: 1 });
      // Render once with detail for zooming, while limiting mobile canvas memory.
      const renderWidth = Math.max(960, Math.min(viewer.parentElement.clientWidth * maxZoom, 1600));
      const viewport = page.getViewport({ scale: renderWidth / original.width });
      const outputScale = Math.min(window.devicePixelRatio || 1, 2,
        Math.sqrt(8000000 / (viewport.width * viewport.height)));
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.setAttribute('role', 'img');
      const text = await page.getTextContent();
      canvas.setAttribute('aria-label', `${viewer.dataset.title} ${number}/${pdfDocument.numPages}: ${text.items.map(item => item.str).join(' ')}`);
      await page.render({
        canvas,
        viewport,
        transform: [outputScale, 0, 0, outputScale, 0, 0]
      }).promise;
      pages.appendChild(canvas);
      viewer.hidden = false;
      page.cleanup();
    }
    status.hidden = true;
    controls.hidden = false;
    help.hidden = false;
  } catch (error) {
    console.warn('Unable to load resume preview.', error);
    status.textContent = '미리보기를 불러오지 못했습니다. ‘원본 열기’를 눌러 PDF를 확인해 주세요.';
    status.hidden = false;
  }
}

showResume();
