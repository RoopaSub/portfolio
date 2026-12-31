// Shows the video or picture in /greeting, if there is one. See greeting/README.md.
const files = import.meta.glob('/greeting/*.{mp4,MP4,jpg,JPG,jpeg,JPEG,png,PNG,webp}', { eager: true, query: '?url', import: 'default' });
const [path, asset] = Object.entries(files)[0] ?? [];
const url = `${asset}?v=2`; // v=2 steps past a bad copy the CDN stored under the plain address

if (path) {
  const file = path.split('/').pop(), title = file.replace(/\.\w+$/, ''), video = /\.mp4$/i.test(file);

  const bar = document.createElement('button');
  bar.type = 'button';
  bar.className = 'greeting-bar';
  bar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg><strong></strong><span></span>';
  bar.querySelector('strong').textContent = title;
  bar.querySelector('span').textContent = video ? 'Watch' : 'Open';
  document.querySelector('.side').prepend(bar);

  const box = document.createElement('dialog');
  box.className = 'greeting';
  box.setAttribute('aria-label', title);
  const media = document.createElement(video ? 'video' : 'img');
  if (video) Object.assign(media, { controls: true, playsInline: true, preload: 'none' }); else media.alt = title;
  const row = document.createElement('div');
  const save = Object.assign(document.createElement('a'), { href: url, download: file, textContent: 'Download' });
  const share = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Share', hidden: true });
  const close = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Close' });
  row.append(save, share, close);
  box.append(media, row);
  document.body.append(box);

  // On phones, Share opens WhatsApp, Instagram and the rest with the file attached.
  let ready;
  async function prepare() {
    if (ready || !navigator.canShare) return;
    try {
      const blob = await (await fetch(url)).blob(), data = { files: [new File([blob], file, { type: blob.type })] };
      if (navigator.canShare(data)) { ready = data; share.hidden = false; }
    } catch { /* Download still works. */ }
  }
  share.addEventListener('click', () => navigator.share(ready).catch(() => {}));
  bar.addEventListener('click', () => {
    if (!media.src) media.src = url;
    box.showModal();
    if (video) { media.currentTime = 0; media.play().catch(() => {}); }
    prepare();
  });
  close.addEventListener('click', () => box.close());
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  box.addEventListener('close', () => { if (video) media.pause(); });
}
