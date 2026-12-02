// Interactions: mobile menu, scroll progress, reveals, project filter, toolkit tabs.
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const header = $('.site-header');
const progress = $('#progress');
const toggle = $('#menu-toggle');
const menu = $('#nav-links');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
  header.classList.toggle('menu-open', open);
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

const links = $$('a', menu);
const sections = $$('main > section[id]');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  header.classList.toggle('scrolled', scrollY > 20);
  // Sections without a menu entry (skills, contact) leave nothing highlighted.
  const passed = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.4);
  const current = passed.length ? `#${passed[passed.length - 1].id}` : '#home';
  links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === current));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll, { passive: true });
onScroll();

const reveals = $$('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('visible'));
}

const filters = $$('.up-filter');
filters.forEach((button) => button.addEventListener('click', () => {
  filters.forEach((b) => {
    b.classList.toggle('active', b === button);
    b.setAttribute('aria-pressed', String(b === button));
  });
  const filter = button.dataset.filter;
  $$('[data-categories]').forEach((card) => {
    card.hidden = filter !== 'all' && !card.dataset.categories.split(' ').includes(filter);
    if (!card.hidden) card.classList.add('visible');
  });
  dispatchEvent(new Event('resize'));
}));

const tabs = $$('.uk-tab');
function selectTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});
selectTab(tabs[0]);
