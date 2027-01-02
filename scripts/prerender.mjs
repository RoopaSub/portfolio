// Puts the finished page into dist/index.html, so it shows at once and search engines read it without running scripts.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

const page = new URL('../dist/index.html', import.meta.url), server = new URL('../.ssr/', import.meta.url);
const { render } = await import(new URL('server.js', server));
const html = readFileSync(page, 'utf8'), place = '<div id="root"></div>';
if (!html.includes(place)) throw new Error('index.html has no empty #root to fill.');
writeFileSync(page, html.replace(place, () => `<div id="root">${render()}</div>`));
rmSync(server, { recursive: true });
