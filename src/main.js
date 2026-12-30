const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');

function setOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => event.target.closest('a') && setOpen(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setOpen(false);
    menu.focus();
  }
});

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
