import './greeting.js';

const tabs = [...document.querySelectorAll('[role="tab"]')];

function show(tab) {
  for (const other of tabs) {
    const on = other === tab;
    other.setAttribute('aria-selected', String(on));
    other.tabIndex = on ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).classList.toggle('on', on);
  }
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => show(tab));
  tab.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    show(next);
    next.focus();
  });
});
// Links such as /#beliefs open that text.
const linked = tabs.find(tab => `#${tab.getAttribute('aria-controls')}` === location.hash);
if (linked) show(linked);

const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#161f3b' : '#aea6cd';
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
