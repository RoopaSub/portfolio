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

const leafColours = ['#8a3b52', '#8a3b52', '#a9546b', '#a9546b', '#a9546b', '#c57f90', '#c57f90', '#c57f90', '#dca9b3', '#dca9b3', '#edcdd2'];
const wood = [], light = [], back = [], front = [];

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
  if (width > 9) light.push(`M${n(x - px * a * 0.55)} ${n(y - py * a * 0.55)}Q${n(mx - px * m * 0.55)} ${n(my - py * m * 0.55)} ${n(ex - px * b * 0.55)} ${n(ey - py * b * 0.55)}`);
  if (depth <= 3) {
    const count = depth === 0 ? 7 : 4;
    for (let i = 0; i < count; i++) {
      const t = between(0.2, 1.1);
      leaf(x + (ex - x) * t + between(-20, 20), y + (ey - y) * t + between(-20, 20), angle + between(-75, 75), between(0.7, 1.35), rnd() < 0.4 ? back : front);
    }
  }
  if (depth === 0) return;
  const spread = between(21, 31);
  const kids = depth > 4 ? [-spread * 1.15, spread * 0.1, spread * 1.15] : [-spread, spread];
  for (const turn of kids) {
    let next = angle + turn + between(-7, 7);
    if (next > 8) next = 8 - rnd() * 14;      // keep the outer limbs from drooping
    if (next < -188) next = -188 + rnd() * 14;
    branch(ex, ey, next, length * between(0.72, 0.84), end, depth - 1);
  }
}
branch(500, 842, -91, 205, 58, 6);

const birds = [[118, 170, 1], [178, 128, 0.7], [902, 120, 0.8]]
  .map(([x, y, s]) => `<path d="M-30-8Q-14-22 0 0Q14-22 30-8Q14-13 0 9Q-14-13-30-8Z" fill="#fff" transform="translate(${x} ${y}) scale(${s})"/>`).join('');

const book = `
<path d="M150 938Q330 890 500 934Q670 890 850 938L862 968Q670 926 500 972Q330 926 138 968Z" fill="#8a3b52"/>
<path d="M150 926Q330 868 500 926L500 958Q330 906 142 954Z" fill="#e2dde4"/>
<path d="M850 926Q670 868 500 926L500 958Q670 906 858 954Z" fill="#cbc5d2"/>
<path d="M168 912Q340 838 500 916L500 946Q330 890 150 940Z" fill="#fff"/>
<path d="M832 912Q660 838 500 916L500 946Q670 890 850 940Z" fill="#f8f5f7"/>
<path d="M500 916Q470 896 425 884L440 924Q475 932 500 946Z" fill="#e2dde4"/>
<g fill="none" stroke="#bdb6c6" stroke-width="4" stroke-linecap="round"><path d="M205 912Q300 878 400 890"/><path d="M200 926Q300 890 385 902"/><path d="M795 912Q700 878 600 890"/><path d="M800 926Q700 890 615 902"/></g>
<path d="M418 900Q470 886 474 826L526 826Q532 886 584 900Q540 900 520 922L500 908L482 922Q462 900 418 900Z" fill="#5a4238"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 980">
<defs><path id="l" d="M0 0C6-13 24-15 36 0C24 15 6 13 0 0Z"/></defs>
${birds}<g>${back.join('')}</g><path d="${wood.join('')}" fill="#5a4238"/><path d="${light.join('')}" fill="none" stroke="#80655a" stroke-width="5" stroke-linecap="round"/><g>${front.join('')}</g>${book}
</svg>`;
writeFileSync(new URL('../public/tree.svg', import.meta.url), svg);

// The dark theme needs a lighter trunk to stand out against the night sky.
writeFileSync(new URL('../public/tree-dark.svg', import.meta.url), svg
  .replaceAll('#5a4238', '#a58d8a').replaceAll('#80655a', '#c4afad')
  .replaceAll('"#fff"', '"#e9e4ea"').replaceAll('#f8f5f7', '#dcd6df').replaceAll('#e2dde4', '#b9b3c2').replaceAll('#cbc5d2', '#a29cae').replaceAll('#8a3b52', '#b06a7e'));
console.log(`${back.length + front.length} leaves`);
