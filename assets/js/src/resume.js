const status = document.getElementById('resume-viewer-status');
const viewer = document.getElementById('resume-viewer');
const pdf = document.getElementById('resume-pdf');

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
      // Retain enough detail for pinch zoom without allocating an oversized canvas.
      const viewport = page.getViewport({ scale: Math.max(viewer.clientWidth, 960) / original.width });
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
      viewer.appendChild(canvas);
      viewer.hidden = false;
      page.cleanup();
    }
    status.hidden = true;
  } catch (error) {
    console.warn('Unable to load resume preview.', error);
    status.textContent = '미리보기를 불러오지 못했습니다. ‘원본 열기’를 눌러 PDF를 확인해 주세요.';
    status.hidden = false;
  }
}

showResume();
