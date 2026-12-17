const root = document.documentElement;
const theme = document.querySelector('.switch');
function themeLabel() {
  theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
}
theme.hidden = false;
themeLabel();
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  themeLabel();
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
menu.hidden = false;
function toggle(open) {
  if (nav.classList.contains('open') === open) return;
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggle(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) toggle(false);
});
matchMedia('(max-width: 780px)').addEventListener('change', () => toggle(false));
