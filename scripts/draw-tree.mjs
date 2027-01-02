// Draws public/tree.svg and public/tree-dark.svg: a tree growing out of an open book, no two leaves placed alike.
// Run `npm run draw` after changing anything here.
import { writeFileSync } from 'node:fs';

let seed = 27;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const between = (a, b) => a + rnd() * (b - a);
const n = v => v.toFixed(1);

const ink = '#0c3330';
const leafColours = ['#0f5f52', '#0f5f52', '#0f5f52', '#1d8467', '#1d8467', '#1d8467', '#56ab5f', '#56ab5f'];
const wood = [], back = [], front = [];

function leaf(x, y, angle, size, layer) {
  const colour = leafColours[Math.floor(rnd() * leafColours.length)];
  layer.push(`<use href="#l" fill="${colour}" transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${size.toFixed(2)})"/>`);
}

function branch(x, y, angle, length, width, depth) {
  const rad = angle * Math.PI / 180;
  const ex = x + Math.cos(rad) * length, ey = y + Math.sin(rad) * length;
  const bend = between(-0.16, 0.16) * length;
  const mx = (x + ex) / 2 - Math.sin(rad) * bend, my = (y + ey) / 2 + Math.cos(rad) * bend;
  const end = width * 0.68;
  const px = -Math.sin(rad), py = Math.cos(rad);
  const a = width / 2, b = end / 2, m = (a + b) / 2;
  wood.push(`M${n(x + px * a)} ${n(y + py * a)}Q${n(mx + px * m)} ${n(my + py * m)} ${n(ex + px * b)} ${n(ey + py * b)}A${n(b)} ${n(b)} 0 0 0 ${n(ex - px * b)} ${n(ey - py * b)}Q${n(mx - px * m)} ${n(my - py * m)} ${n(x - px * a)} ${n(y - py * a)}Z`);
  if (depth <= 3) {
    const count = depth === 0 ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const t = between(0.2, 1.1);
      leaf(x + (ex - x) * t + between(-20, 20), y + (ey - y) * t + between(-20, 20), angle + between(-75, 75), between(1.5, 2.5), rnd() < 0.4 ? back : front);
    }
  }
  if (depth === 0) return;
  const spread = between(23, 33);
  const kids = depth > 3 ? [-spread * 1.15, spread * 0.1, spread * 1.15] : [-spread, spread];
  for (const turn of kids) {
    let next = angle + turn + between(-7, 7);
    if (next > 8) next = 8 - rnd() * 14;      // keep the outer limbs from drooping
    if (next < -188) next = -188 + rnd() * 14;
    branch(ex, ey, next, length * between(0.72, 0.84), end, depth - 1);
  }
}
branch(500, 790, -91, 185, 66, 5);


// The book: flat pages and one thick line, as the Full colour look draws things.
const book = `<g fill="#fffdf2" stroke="${ink}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
<path d="M120 800Q320 730 500 812Q680 730 880 800V872Q680 806 500 884Q320 806 120 872Z"/><path d="M500 812V884" fill="none"/>
<path d="M190 818Q300 782 410 812M590 812Q700 782 810 818" fill="none" stroke-width="7"/></g>
<path d="M424 826Q470 800 463 730H537Q530 800 576 826L500 848Z" fill="${ink}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 900">
<defs><g id="l"><path d="M0 0C5-13 22-17 38 0C22 17 5 13 0 0Z"/><path d="M5 0H27" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/></g></defs>
<g>${back.join('')}</g><path d="${wood.join('')}" fill="${ink}"/><g>${front.join('')}</g>${book}
</svg>`;
writeFileSync(new URL('../public/tree.svg', import.meta.url), svg);

// On the dark green page the trunk and lines turn yellow, and the leaves lighten.
writeFileSync(new URL('../public/tree-dark.svg', import.meta.url), svg
  .replaceAll(ink, '#ffc640').replaceAll('#0f5f52', '#1f8a70').replaceAll('#1d8467', '#3aa97c').replaceAll('#56ab5f', '#8fd07a').replaceAll('#fffdf2', '#0f3a36'));
console.log(`${back.length + front.length} leaves`);
