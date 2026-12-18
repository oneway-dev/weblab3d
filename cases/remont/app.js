'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0
});
const money = amount => rubles.format(amount);
const plurals = new Intl.PluralRules('ru');
const weeks = n => n + ' ' + ({ one: 'неделя', few: 'недели', many: 'недель' })[plurals.select(n)];

// Демо-данные. Порядок совпадает с project-1.jpg … project-4.jpg.
const projects = [
  {
    name: 'ЖК «Садовые кварталы»', area: 112, type: 'Новостройка',
    time: 20, budget: 4480000, scene: 'arch',
    description: 'Объединили кухню и гостиную, спроектировали скрытые системы хранения. Арочные проёмы отделали известковой штукатуркой, для акцентных стен выбрали дубовый шпон.'
  },
  {
    name: 'ЖК «Ривер Парк»', area: 76, type: 'Новостройка',
    time: 16, budget: 3040000, scene: 'gallery',
    description: 'Превратили бетонную коробку в квартиру для семьи с ребёнком. Смонтировали шумоизоляцию, проложили вентиляцию и собрали встроенную мебель по чертежам студии.'
  },
  {
    name: 'Квартира на Патриарших', area: 54, type: 'Вторичка',
    time: 14, budget: 2376000, scene: 'walnut',
    description: 'Заменили инженерные сети и восстановили геометрию стен в старом доме. Сохранили высоту потолков и оригинальный паркет, вписали в спальню отдельную гардеробную.'
  },
  {
    name: 'Квартира на Якиманке', area: 87, type: 'Вторичка',
    time: 18, budget: 3828000, scene: 'loft',
    description: 'Разделили общую комнату на зону отдыха и кабинет. Заменили проводку, предусмотрели несколько сценариев освещения и установили раздвижную перегородку.'
  }
];

const burger = $('.burger');
function toggleMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  $('.header').classList.toggle('open', open);
}
burger.addEventListener('click', event => {
  const opening = burger.getAttribute('aria-expanded') !== 'true';
  toggleMenu(opening);
  if (opening && event.detail === 0) $('#nav a').focus();
});
document.addEventListener('click', event => {
  if ($('.header.open') && !event.target.closest('.burger')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('.header.open')) {
    toggleMenu(false);
    burger.focus();
  }
});
document.addEventListener('focusin', event => {
  if ($('.header.open') && !event.target.closest('.header')) toggleMenu(false);
});
matchMedia('(max-width: 1080px)').addEventListener('change', () => toggleMenu(false));

// CSS-декорации нужны только при ошибке чтения локального файла.
function useFallback(image) {
  image.replaceWith($('#interior').content.cloneNode(true));
}
document.addEventListener('error', event => {
  if (event.target.matches?.('.visual img')) useFallback(event.target);
}, true);
$$('.visual img').forEach(image => {
  if (image.complete && !image.naturalWidth) useFallback(image);
});

const projectPhotos = $('#project-photos').content.children;
function fillVisual(frame, index, lazy = true) {
  frame.dataset.scene = projects[index].scene;
  const image = projectPhotos[index].cloneNode();
  image.loading = lazy ? 'lazy' : 'eager';
  frame.replaceChildren(image);
}

const slides = $('.slides');
const cards = $('.cards');
projects.forEach((project, index) => {
  if (index > 0) {
    const slide = document.createElement('div');
    slide.className = 'visual';
    slides.append(slide);
    fillVisual(slide, index);
  }

  const card = $('#card').content.firstElementChild.cloneNode(true);
  fillVisual(card.querySelector('.visual'), index);
  card.querySelector('strong').textContent = project.name;
  card.querySelector('small').textContent = project.area + ' м² · ' + project.type;
  card.addEventListener('click', () => showProject(index));
  cards.append(card);
});

let activeSlide = 0;
function showSlide(index) {
  activeSlide = (index + projects.length) % projects.length;
  const project = projects[activeSlide];
  Array.from(slides.children).forEach((slide, i) => slide.classList.toggle('active', i === activeSlide));
  $('#current').textContent = String(activeSlide + 1).padStart(2, '0');
  $('#slide-title').textContent = project.name + ' · ' + project.area + ' м²';
}
showSlide(0);
$$('[data-step]').forEach(button => button.addEventListener('click', () => {
  showSlide(activeSlide + Number(button.dataset.step));
}));

const split = $('#split');
function updateComparison() {
  split.parentElement.style.setProperty('--split', split.value + '%');
  $('.before').hidden = split.value < 20;
  $('.after').hidden = split.value > 75;
  split.setAttribute('aria-valuetext', 'До ремонта ' + split.value + '%, после ' + (100 - split.value) + '%');
}
split.addEventListener('input', updateComparison);
// На узких экранах 4% могут быть меньше радиуса ручки.
const handle = $('.divider span');
function resizeComparison() {
  const width = split.parentElement.clientWidth;
  if (!width) return;
  const edge = Math.max(4, Math.ceil((handle.offsetWidth / 2 + 3) * 100 / width));
  split.min = edge;
  split.max = 100 - edge;
  split.parentElement.style.setProperty('--edge', edge + '%');
  updateComparison();
}
resizeComparison();
new ResizeObserver(resizeComparison).observe(split.parentElement);

window.addEventListener('message', ({ source, origin, data }) => {
  if (parent === window || source !== parent || origin !== window.origin || data?.channel !== 'showreel') return;
  const { action, value, from, to } = data;
  if (!Number.isFinite(value)) return;
  if (action === 'scrollTo') {
    const top = id => id === 'comparison' ? $('#comparison-title').getBoundingClientRect().top + scrollY - 108 :
      id === 'calculator' ? $('#calc-title').getBoundingClientRect().top + scrollY - 108 : 0;
    const start = top(from);
    window.scrollTo(to ? { top: start + (top(to) - start) * value, behavior: 'instant' }
      : { top: value, behavior: 'smooth' });
  } else if (action === 'setCompare') {
    split.value = value;
    updateComparison();
  }
});

// Демо-расценки за м². Вторичка требует демонтажа, услуги считаются отдельно.
const rates = {
  cosmetic: { price: 12000, baseWeeks: 2, metersPerWeek: 18 },
  major: { price: 24000, baseWeeks: 4, metersPerWeek: 12 },
  turnkey: { price: 36000, baseWeeks: 5, metersPerWeek: 10 }
};
const extras = {
  design: { price: 4000, weeks: 3 },
  supply: { price: 1500, weeks: 1 },
  smart: { price: 3500, weeks: 2 }
};
const estimate = $('#estimate');
const area = $('#area');
function calculate() {
  const data = new FormData(estimate);
  const size = Number(data.get('area'));
  const rate = rates[data.get('rate')];
  const resale = data.get('housing') === 'resale';
  let unit = rate.price + (resale ? 4000 : 0);
  let time = rate.baseWeeks + Math.ceil(size / rate.metersPerWeek) + (resale ? 2 : 0);
  for (const [name, service] of Object.entries(extras)) {
    if (data.has(name)) {
      unit += service.price;
      time += service.weeks;
    }
  }
  const progress = (size - Number(area.min)) / (area.max - area.min);
  area.style.setProperty('--progress', progress * 100 + '%');
  area.setAttribute('aria-valuetext', size + ' м²');
  $('#area-value').value = size + ' м²';
  $('#unit').textContent = money(unit);
  $('#total').textContent = money(unit * size);
  $('#duration').textContent = weeks(time);
}
estimate.addEventListener('input', calculate);
calculate();

const sizeFilter = $('#size-filter');
const typeFilter = $('#housing-filter');
function filterProjects() {
  projects.forEach(({ area, type }, index) => {
    const group = area < 60 ? 'small' : area <= 90 ? 'medium' : 'large';
    const sizeMatches = sizeFilter.value === 'all' || group === sizeFilter.value;
    const typeMatches = typeFilter.value === 'all' || type === typeFilter.value;
    cards.children[index].hidden = !(sizeMatches && typeMatches);
  });
  $('.empty').hidden = Boolean(cards.querySelector('.card:not([hidden])'));
}
sizeFilter.addEventListener('change', filterProjects);
typeFilter.addEventListener('change', filterProjects);
$('#reset').addEventListener('click', () => {
  sizeFilter.value = typeFilter.value = 'all';
  filterProjects();
  sizeFilter.focus();
});
filterProjects();

const projectDialog = $('#project');
const requestDialog = $('#request');
const lead = $('#lead');
const phone = $('#phone');
const success = $('.success');
function showProject(index) {
  const project = projects[index];
  fillVisual($('.project-cover'), index, false);
  $('#project-title').textContent = project.name;
  $('#project-type').textContent = project.type;
  $('#project-area').textContent = project.area + ' м²';
  $('#project-time').textContent = weeks(project.time);
  $('#project-cost').textContent = money(project.budget);
  $('#project-description').textContent = project.description;
  projectDialog.showModal();
  projectDialog.scrollTop = 0;
}
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});
function clearError() {
  phone.removeAttribute('aria-invalid');
  $('#phone-error').textContent = '';
}
function openRequest(title, context) {
  lead.reset();
  clearError();
  success.hidden = true;
  lead.hidden = false;
  $('#request-title').textContent = title;
  $('#context').textContent = context;
  requestDialog.showModal();
  phone.focus();
}
$('#telegram').addEventListener('click', () => {
  const options = Array.from(estimate.querySelectorAll(':checked'), input => input.labels[0].textContent);
  openRequest('Смета в Telegram', [area.value + ' м²', ...options].join(' · ') +
    '\nОриентировочно ' + $('#total').textContent + ' · ' + $('#duration').textContent +
    '.\nУкажите номер, привязанный к Telegram.');
});
$('#similar').addEventListener('click', () => {
  projectDialog.close();
  openRequest('Обсудить проект', $('#project-title').textContent + '. Оставьте номер для консультации по похожему проекту.');
});
$('#consult').addEventListener('click', () => {
  openRequest('Обсудить ремонт', 'Оставьте номер для консультации по вашему проекту.');
});
phone.addEventListener('input', clearError);
lead.addEventListener('submit', event => {
  event.preventDefault();
  const number = phone.value.trim().replace(/[\s()-]/g, '');
  if (!/^(?:\+?7|8)?[3489]\d{9}$/.test(number)) {
    phone.setAttribute('aria-invalid', 'true');
    $('#phone-error').textContent = 'Введите российский номер, например +7 (912) 345-67-89.';
    phone.focus();
    return;
  }
  lead.reset();
  lead.hidden = true;
  $('#request-title').textContent = 'Заявка принята';
  success.hidden = false;
  $('#done').focus();
});
$('#done').addEventListener('click', () => requestDialog.close());

// У details остаются нативные управление с клавиатуры и состояние раскрытия.
$$('details').forEach(item => {
  const summary = item.querySelector('summary');
  let animation;
  let expanding = false;
  summary.addEventListener('click', event => {
    if (reducedMotion.matches || !item.animate) return;
    event.preventDefault();
    const from = item.getBoundingClientRect().height;
    expanding = animation ? !expanding : !item.open;
    animation?.cancel();
    item.open = true;
    item.classList.toggle('closing', !expanding);
    const to = expanding ? item.getBoundingClientRect().height : summary.offsetHeight + 1;
    animation = item.animate({ height: [from + 'px', to + 'px'] }, {
      duration: 300, easing: 'cubic-bezier(.22,.7,.25,1)'
    });
    animation.onfinish = () => {
      item.open = expanding;
      item.classList.remove('closing');
      animation = null;
    };
  });
});

function countUp(node) {
  const target = Number(node.textContent);
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / 950);
    node.textContent = Math.round(target * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      element.classList.remove('pending');
      if (element.hasAttribute('data-count')) countUp(element);
      observer.unobserve(element);
    }
  }, { rootMargin: '0px 0px -3%' });
  $$('.reveal, [data-count]').forEach(element => {
    if (element.classList.contains('reveal')) element.classList.add('pending');
    observer.observe(element);
  });
}

const showcase = $('.showcase');
let scheduled = false;
function parallax() {
  scheduled = false;
  const { top, height } = showcase.getBoundingClientRect();
  const offset = reducedMotion.matches ? 0 : Math.min(height, Math.max(0, -top)) * 0.1;
  slides.style.transform = 'translateY(' + offset + 'px)';
}
window.addEventListener('scroll', () => {
  if (!scheduled && !reducedMotion.matches && window.scrollY < window.innerHeight * 3) {
    scheduled = true;
    requestAnimationFrame(parallax);
  }
}, { passive: true });
reducedMotion.addEventListener('change', parallax);
parallax();
