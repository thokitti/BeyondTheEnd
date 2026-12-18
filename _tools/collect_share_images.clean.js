(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  await sleep(2500);
  window.__oaiUrls = new Map();
  const collect = () => {
    for (const img of document.querySelectorAll('img')) {
      const src = img.currentSrc || img.src || '';
      if (src.includes('files.oaiusercontent.com')) {
        const m = src.match(/file-[A-Za-z0-9]+/);
        if (m) window.__oaiUrls.set(m[0], src);
      }
    }
  };
  let scroller = document.scrollingElement;
  for (const el of document.querySelectorAll('div')) {
    if (el.scrollHeight > (scroller?.scrollHeight || 0) + 500) scroller = el;
  }
  scroller.scrollTop = 0;
  await sleep(200);
  collect();
  for (let y = 0; y <= scroller.scrollHeight + 2500; y += 280) {
    scroller.scrollTop = y;
    await sleep(160);
    collect();
  }
  for (const el of document.querySelectorAll('button, img')) {
    const label = (el.getAttribute('aria-label') || el.alt || '').toLowerCase();
    if (el.tagName === 'IMG' || /image|generated|photo|picture/.test(label)) {
      try { el.click(); await sleep(180); collect(); } catch (e) {}
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }
  }
  return JSON.stringify({
    title: document.title,
    count: window.__oaiUrls.size,
    ids: [...window.__oaiUrls.keys()],
    urls: Object.fromEntries(window.__oaiUrls)
  });
})()