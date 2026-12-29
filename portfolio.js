const header = document.querySelector('.masthead');
const menu = header.querySelector('.menu');
const nav = header.querySelector('nav');
const navLinks = [...nav.querySelectorAll('a')];
const mobile = matchMedia('(max-width: 710px)');

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
function updateNav() {
  menu.hidden = !mobile.matches;
  toggleMenu(false);
}
header.classList.add('has-menu');
updateNav();
mobile.addEventListener('change', updateNav);
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) toggleMenu(false);
});

const sections = navLinks.map(link => document.querySelector(link.hash));
function setSection() {
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .36);
  navLinks.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
setSection();
addEventListener('scroll', setSection, {passive: true});

const clock = document.querySelector('#local-time');
const indiaTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true
});
function showTime() { clock.textContent = indiaTime.format(new Date()); }
showTime();
setInterval(showTime, 10000);

const portrait = document.querySelector('.portrait');
const followPointer = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
portrait.addEventListener('pointermove', e => {
  if (!followPointer.matches) return;
  const bounds = portrait.getBoundingClientRect();
  portrait.style.setProperty('--x', ((e.clientX - bounds.left) / bounds.width - .5) * 16 + 'px');
  portrait.style.setProperty('--y', ((e.clientY - bounds.top) / bounds.height - .5) * 16 + 'px');
});
portrait.addEventListener('pointerleave', () => {
  portrait.style.removeProperty('--x');
  portrait.style.removeProperty('--y');
});

const ribbon = document.querySelector('.ribbon');
const secondStrip = ribbon.firstElementChild.cloneNode(true);
secondStrip.setAttribute('aria-hidden', 'true');
const motion = ribbon.querySelector('.motion');
motion.before(secondStrip);
motion.hidden = false;
motion.addEventListener('click', () => {
  const paused = ribbon.classList.toggle('paused');
  motion.setAttribute('aria-label', paused ? 'Resume scrolling' : 'Pause scrolling');
});
ribbon.classList.add('travelling');

const articles = [...document.querySelectorAll('.projects article')];
const filters = document.querySelector('.filters');
filters.hidden = false;
filters.addEventListener('click', event => {
  const choice = event.target.closest('button');
  if (!choice) return;
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button === choice));
  const category = choice.dataset.filter;
  for (const article of articles) {
    article.hidden = category !== 'all' && !article.dataset.category.split(' ').includes(category);
  }
  const visible = articles.filter(item => !item.hidden);
  document.querySelector('#mandateguard').classList.toggle('feature', visible.length % 2 === 1);
  document.querySelector('#count').textContent = visible.length + ' projects shown';
});

// Leave the native disclosures available when scripting or dialog support is absent.
const reader = document.querySelector('#case');
const content = reader.querySelector('.dialog-body');
if (reader.showModal) {
  for (const article of articles) {
    const title = article.querySelector('h3');
    const details = article.querySelector('details');
    const button = document.createElement('button');
    button.className = 'case-trigger';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label', details.querySelector('summary').textContent);
    button.textContent = title.textContent;
    title.replaceChildren(button);
    details.hidden = true;
    button.addEventListener('click', () => {
      reader.querySelector('h2').textContent = button.textContent;
      content.replaceChildren(article.querySelector('.cover').cloneNode(true), details.querySelector('.story').cloneNode(true));
      reader.showModal();
      reader.scrollTop = 0;
    });
  }
  reader.addEventListener('click', event => {
    if (event.target !== reader) return;
    const rect = reader.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) reader.close();
  });
  reader.addEventListener('close', () => content.replaceChildren());
}

const copy = document.querySelector('.copy');
const statusMessage = document.querySelector('.copy-status');
let statusTimer;
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.previousElementSibling.textContent);
      statusMessage.textContent = 'Email copied';
    } catch {
      statusMessage.textContent = 'Select the address to copy it.';
    }
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { statusMessage.textContent = ''; }, 3000);
  });
}
