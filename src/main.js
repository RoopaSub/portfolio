import './greeting.js';

const menu = document.querySelector('#menu'), menuButton = document.querySelector('.menu-button');
const links = [...menu.querySelectorAll('a')], panels = [...document.querySelectorAll('.panel')];
const wide = matchMedia('(min-width: 901px)');

// On computers the side menu swaps the text beside it. On phones the same links scroll to it.
function show(id) {
  if (!panels.some(panel => panel.id === id)) return;
  for (const panel of panels) panel.classList.toggle('on', panel.id === id);
  for (const link of links) {
    if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
  }
}
function toggleMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  toggleMenu(false);
  show(link.hash.slice(1));
  if (wide.matches) { event.preventDefault(); history.replaceState(null, '', link.hash); }
});
menuButton.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => { if (!event.target.closest('.top')) toggleMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { toggleMenu(false); menuButton.focus(); }
});
// Links such as /#beliefs open that text.
show('about');
show(location.hash.slice(1));

const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#1b1d27' : '#f7f4f5';
}
function savedTheme() {
  try { return localStorage.getItem('theme'); } catch { return null; }
}

setTheme(root.dataset.theme);
themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try { localStorage.setItem('theme', theme); } catch {}
});
// Follow the device until the visitor makes a choice.
systemDark.addEventListener('change', event => {
  if (!savedTheme()) setTheme(event.matches ? 'dark' : 'light');
});
