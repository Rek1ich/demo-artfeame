'use strict';

// Таблица для замены демо-данных. Метраж готового дома берём только из портфолио.
const CONFIG = {
  storageKey: 'artframe.house.v1',
  disclaimer: 'Демонстрационный расчёт. Стоимость и состав комплектации уточняются специалистом ArtFrame',
  projects: {
    1: { name: 'Проект 1', area: 128, beds: 4, floor: 'two', photos: 2, plans: 2 },
    4: { name: 'Проект 4', area: 95.7, beds: 2, floor: 'one', photos: 3, plans: 1 },
    5: { name: 'Проект 5', area: 143, beds: 3, floor: 'one', photos: 3, plans: 1 },
    7: { name: 'Проект 7', area: 92, beds: 2, floor: 'one', photos: 3, plans: 1 },
    8: { name: 'Проект 8', area: 59.5, beds: 1, floor: 'one', photos: 3, plans: 0 }
  },
  customName: 'Индивидуальный проект',
  minArea: 50, maxArea: 200, beds: [1, 2, 3, 4, 5],
  floors: {
    one: ['1 этаж', 'Одноэтажный дом'],
    attic: ['С мансардой', 'Дом с мансардой'],
    two: ['2 этажа', 'Двухэтажный дом']
  },
  facades: {
    wood: ['Натуральное дерево', '#bd8958'],
    dark: ['Тёмный фасад', '#373934'],
    light: ['Светлый фасад', '#e4dfd1'],
    combined: ['Комбинированная отделка', '#bd8958']
  },
  roofs: {
    graphite: ['Графитовый', '#51565a'],
    black: ['Чёрный', '#202121'],
    brown: ['Коричневый', '#6a4432']
  },
  packages: {
    shell: {
      name: 'Тепловой контур', rate: 35000, included: [],
      description: 'Фундамент, каркас с утеплением, кровля, фасад, стандартные окна и входная дверь.'
    },
    ready: {
      name: 'Предчистовая отделка', rate: 45000, included: ['utilities'],
      description: 'Тепловой контур, инженерные коммуникации, подготовка стен, пола и потолков под чистовую отделку.'
    },
    full: {
      name: 'Под ключ', rate: 60000, included: ['utilities', 'interior'],
      description: 'Предчистовая подготовка с инженерными коммуникациями, чистовая внутренняя отделка и установка межкомнатных дверей.'
    }
  },
  // null означает, что отдельная ставка пока не задана.
  options: {
    deck: { name: 'Терраса', price: 250000 },
    glass: { name: 'Панорамное остекление', price: 180000 },
    insulation: { name: 'Дополнительное утепление', price: 120000 },
    utilities: { name: 'Инженерные коммуникации', price: 450000 },
    interior: { name: 'Внутренняя отделка', price: null }
  },
  defaults: {
    project: '5', area: 110, floor: 'one', beds: 3, facade: 'wood', roof: 'graphite',
    pack: 'shell', extra: [], step: 1
  },
  steps: [
    ['Проект', 'Выберите проект'], ['Параметры', 'Основные параметры'],
    ['Фасад', 'Внешний вид'], ['Пакет', 'Комплектация'], ['Опции', 'Дополнительные опции']
  ],
  areaFilters: [
    ['Любая площадь', () => true],
    ['До 80 м²', a => a < 80],
    ['80–100 м²', a => a >= 80 && a <= 100],
    ['Более 100 м²', a => a > 100]
  ]
};

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const entries = Object.entries;
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const num = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const money = x => num.format(x) + ' ₽';
const area = x => num.format(x) + ' м²';
const bedrooms = n => n + (n === 1 ? ' спальня' : n < 5 ? ' спальни' : ' спален');
const icon = (id, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const tick = `<span class="tick">${icon('check')}</span>`;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 759px)');
const optionKeys = Object.keys(CONFIG.options);

function restore() {
  const values = { ...CONFIG.defaults, extra: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey));
    if (!saved || typeof saved !== 'object') return values;
    for (const [key, choices] of entries({
      project: [...Object.keys(CONFIG.projects), 'custom'], floor: Object.keys(CONFIG.floors),
      beds: CONFIG.beds, facade: Object.keys(CONFIG.facades), roof: Object.keys(CONFIG.roofs),
      pack: Object.keys(CONFIG.packages), step: CONFIG.steps.map((_, i) => i + 1)
    })) {
      if (choices.includes(saved[key])) values[key] = saved[key];
    }
    if (Number.isInteger(saved.area) && saved.area >= CONFIG.minArea && saved.area <= CONFIG.maxArea) values.area = saved.area;
    if (Array.isArray(saved.extra)) values.extra = optionKeys.filter(k => saved.extra.includes(k));
  } catch { /* Хранилище может быть недоступно при локальном просмотре. */ }
  return values;
}

const state = { ...restore(), view: 'photo', slide: 0 };
const custom = () => state.project === 'custom';
const house = () => custom()
  ? { name: CONFIG.customName, area: state.area, floor: state.floor, beds: state.beds, plans: 0, photos: 0 }
  : CONFIG.projects[state.project];
const pack = () => CONFIG.packages[state.pack];
const included = key => pack().included.includes(key);
const selected = key => included(key) || state.extra.includes(key);
const save = () => {
  const data = Object.fromEntries(Object.keys(CONFIG.defaults).map(key => [key, state[key]]));
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(data)); } catch { /* Расчёт работает и без localStorage. */ }
};

// Состав пакета и явные пожелания независимы. Каждая опция учитывается один раз.
function calculate() {
  const base = Math.round(house().area * pack().rate);
  const items = optionKeys.filter(selected).map(key => ({
    ...CONFIG.options[key], included: included(key)
  }));
  const total = items.reduce((sum, item) => sum + (item.included ? 0 : item.price ?? 0), base);
  return { base, total, items };
}

function specs(p, floor = true) {
  return `<span>${icon('measure')}${area(p.area)}</span>` +
    (floor ? `<span>${icon('layers')}${CONFIG.floors[p.floor][0]}</span>` : '') +
    `<span>${icon('bed')}${bedrooms(p.beds)}</span>`;
}

function summaryRows(quote) {
  const p = house();
  return [
    ['Проект', p.name], ['Этажность', CONFIG.floors[p.floor][0]],
    ['Площадь', area(p.area)], ['Спальни', String(p.beds)],
    ['Фасад', CONFIG.facades[state.facade][0]], ['Цвет кровли', CONFIG.roofs[state.roof][0]],
    ['Комплектация', pack().name],
    ['Дополнительные пожелания', quote.items.filter(i => !i.included).map(i => i.name).join(', ') || 'Нет']
  ];
}

const rowsHTML = rows => rows.map(([a,b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
const priceRows = q => [
  [area(house().area) + ' × ' + money(pack().rate) + '/м²', money(q.base)],
  ...q.items.map(i => [i.name, i.included ? 'Включено' : i.price === null ? 'По запросу¹' : '+ ' + money(i.price)])
];
const unpriced = q => q.items.some(i => !i.included && i.price === null);
const note = '¹ Стоимость этой опции не входит в итог.';

let shownPrice = 0;
let targetPrice = 0;
let animationId;
function updatePrice(value) {
  if (value === targetPrice && shownPrice) return;
  cancelAnimationFrame(animationId);
  targetPrice = value;
  const from = shownPrice;
  const start = performance.now();
  function draw(now) {
    const t = !from || motion.matches ? 1 : Math.max(0, Math.min(1, (now - start) / 310));
    shownPrice = Math.round(from + (value - from) * (1 - (1 - t) ** 3));
    $$('[data-price]').forEach(node => { node.textContent = money(shownPrice); });
    if (t < 1) animationId = requestAnimationFrame(draw);
  }
  draw(start);
}

function updateSummary() {
  const q = calculate();
  $('#current-project').textContent = house().name;
  $('#specs').innerHTML = specs(house());
  const extras = q.items.filter(i => !i.included).map(i => i.name + (i.price === null ? ' (по запросу)' : ''));
  $('#choices').textContent = 'Ваш выбор — ' + [CONFIG.facades[state.facade][0], 'Цвет кровли — ' + CONFIG.roofs[state.roof][0].toLowerCase(), pack().name, ...extras].join(' · ');
  $('#results').innerHTML = rowsHTML(summaryRows(q));
  const html = priceRows(q).map(([label, amount]) => `<div><span>${label}</span><span>${amount}</span></div>`).join('') +
    (unpriced(q) ? `<small>${note}</small>` : '');
  $$('[data-breakdown]').forEach(node => { node.innerHTML = html; });
  updatePrice(q.total);
  $('#config-message').textContent = house().name + ', ' + area(house().area) + '. Демо-стоимость ' + money(q.total);
  $('#copy-message').textContent = '';
  $('#copy-fallback').hidden = true;
  save();
}

function configurationText() {
  const q = calculate();
  return [
    'ArtFrame — конфигурация дома',
    ...[...summaryRows(q), ...priceRows(q)].map(([a,b]) => a + ': ' + b),
    'Демонстрационная стоимость: ' + money(q.total),
    unpriced(q) ? note : '', CONFIG.disclaimer
  ].filter(Boolean).join('\n');
}

// Архитектурный эскиз в аксонометрии. Материалы меняются по слоям.
// Условная геометрия не подменяет планировку или фотографии из портфолио.
function concept(prefix) {
  const [facadeName, wall] = CONFIG.facades[state.facade];
  const [roofName, roof] = CONFIG.roofs[state.roof];
  const side = state.facade === 'combined' ? CONFIG.facades.dark[1] : wall;
  const level = house().floor;
  const two = level === 'two', attic = level === 'attic';
  const h = two ? 200 : 137;
  const ridge = attic ? 120 : 83;
  const repeat = (count, draw) => Array.from({length: count}, (_,i) => draw(i)).join('');
  const ref = key => 'url(#' + prefix + key + ')';
  const deck = selected('deck');
  const glass = selected('glass');
  const windowUnit = (x,y,w,height,panes = 2) => `<g transform="translate(${x} ${y})">
    <rect x="-2" y="-2" width="${w+4}" height="${height+4}" fill="#242b2a" />
    <rect width="${w}" height="${height}" fill="${ref('glass')}"/>
    <path d="M0 ${height}L${w} 0v${height}Z" fill="#ffffff1f"/>
    ${repeat(panes-1,i=>`<path d="M${(i+1)*w/panes} 0v${height}" stroke="#262c2b" stroke-width="3"/>`)}
    <path d="M-5 ${height+3}h${w+10}" stroke="#393a35" stroke-width="3"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема отделки. ${facadeName}, цвет кровли — ${roofName.toLowerCase()}" viewBox="0 0 760 428" preserveAspectRatio="xMidYMid meet" style="background:#efeee8">
    <defs>
      <linearGradient id="${prefix}glass" x2=".28" y2="1"><stop stop-color="#455557"/><stop offset="1" stop-color="#afbfbb"/></linearGradient>
      <pattern id="${prefix}wood" width="8" height="25" patternUnits="userSpaceOnUse"><path d="M0 0v25" stroke="#1d130d" stroke-opacity=".33" stroke-width="1.6"/><path d="M1 0v25" stroke="white" stroke-opacity=".18"/></pattern>
      <g id="${prefix}pine"><path d="M0 0V-70" stroke="currentColor" stroke-width="2"/><path d="M0-123 -17-72 -9-76 -28-40 -17-45 -34-12 0-19 34-12 17-45 28-40 9-76 17-72Z" fill="currentColor"/></g>
    </defs>
    <circle cx="585" cy="142" r="77" fill="#e9ddc9"/>
    <path fill="#dfe1d7" d="M0 245q64-63 156-37t203-5q142-55 256 6 69 14 145-39v151H0Z"/>
    ${[20,66,120,186,571,605,663,709,746].map((x,i)=>`<use href="#${prefix}pine" transform="translate(${x} ${310-i%3*10}) scale(${[1,1.55,1.22,1,1.5,1.9,1.12,1.67,1.2][i]})" color="${i%2?'#b8c2b0':'#cbd0c2'}"/>`).join('')}
    <path d="M0 313h760" stroke="#a9afa0"/><path d="m97 352 315-70 295-8-111 58-235 60Z" fill="#dbdcd2"/>
    <g transform="${two || attic ? 'translate(56 67) scale(.85)' : 'translate(0 0)'}">
      <path d="M137 ${316-h} 275 ${318-h-ridge} 514 ${266-h-ridge} 376 ${264-h}Z" fill="${roof}"/>
      <g transform="matrix(1 .145 0 1 152 310)">
        <path d="M0 10v-${h+10}l123 -${ridge+8} 123 ${ridge+8}V10Z" fill="${wall}"/>
        <path d="M0 10v-${h+10}l123 -${ridge+8} 123 ${ridge+8}V10Z" fill="${ref('wood')}"/>
        <path d="M0 0h246v10H0Z" fill="#77786d"/>
        ${glass ? windowUnit(35,-90,176,87,4) : windowUnit(47,-87,77,64)+windowUnit(156,-87,43,84,1)}
        ${two ? windowUnit(41,-176,70,62)+windowUnit(137,-176,70,62) : ''}
        ${attic ? windowUnit(91,-183,64,61) : ''}
        ${glass && !two && !attic ? '<path d="M35-96v-29l88-62 88 62v29Z" fill="#6a7c7d" stroke="#292f2d" stroke-width="4"/><path d="M123-187v92M79-156v60m88-60v60" stroke="#292f2d" stroke-width="3"/>' : ''}
      </g>
      <g transform="matrix(1 -.219 0 1 398 345.67)">
        <rect y="-${h}" width="223" height="${h}" fill="${side}"/>
        <rect y="-${h}" width="223" height="${h}" fill="${ref('wood')}"/>
        <rect y="-${h}" width="223" height="${h}" fill="#171c1938"/>
        <path d="M0 0h223v10H0Z" fill="#54564f"/>
        ${windowUnit(23,-87,50,62)+windowUnit(101,-87,44,84,1)+windowUnit(167,-87,34,62,1)}
        ${two ? windowUnit(23,-173,50,59)+windowUnit(100,-173,50,59)+windowUnit(167,-173,34,59,1) : ''}
      </g>
      <g transform="translate(0 ${310-h})">

        <path d="M275 ${8-ridge} 514 ${-44-ridge} 651 -16 413 38Z" fill="${roof}"/>
        ${repeat(15,i=>`<path d="M${278+i*16} ${8-ridge-i*3.5}l137 ${ridge+29}" stroke="#1118" stroke-width="2"/><path d="M${280+i*16} ${8-ridge-i*3.5}l137 ${ridge+29}" stroke="#fff4"/>`)}
        <path d="m137 9 138 ${2-ridge} 138 ${ridge+30} 238-54" fill="none" stroke="#232824" stroke-width="8"/>
      </g>
      ${deck ? `<path d="M152 310 398 346 302 368 56 332Z" fill="#c19d76"/>${repeat(6,i=>`<path d="M${152-i*16} ${310+i*3.64}l246 36" stroke="#846748" stroke-width=".8"/>`)}
      <path d="M56 332 302 368 398 346v11l-96 22-246-36Z" fill="#937252"/><path d="M302 368 398 346v11l-96 22Z" fill="#70573f"/>` : ''}
    </g></svg>`;
}

// Просмотр фотографий, планов и интерактивного эскиза.
function mediaCount() {
  return state.view === 'concept' ? 1 : state.view === 'plan' ? house().plans : house().photos;
}
function setView(view) {
  state.view = custom() ? 'concept' : view;
  state.slide = 0;
  renderMedia();
}
function renderMedia() {
  const count = mediaCount();
  const plan = state.view === 'plan';
  const illustration = state.view === 'concept';
  const caption = illustration ? 'Схема отделки' : plan
    ? 'Планировка' + (count > 1 ? ' · ' + (state.slide+1) + ' этаж' : '')
    : 'Фото объекта · ' + (state.slide+1) + ' / ' + count;
  $$('[data-view]').forEach(btn => {
    btn.hidden = custom() || (btn.dataset.view === 'plan' && !house().plans);
    btn.setAttribute('aria-pressed', btn.dataset.view === state.view);
  });
  $('.view-tabs').hidden = custom();
  $('.gallery-controls').hidden = count < 2;
  $$('.light-actions button').forEach(button => { button.hidden = count < 2; });
  $('.frame-label').textContent = caption;
  const lightbox = $('#lightbox');
  if (lightbox.open) {
    setZoom(false);
    $('#zoom').hidden = illustration;
  }
  $('.light-actions span').textContent = house().name + ' · ' + caption;
  for (const id of lightbox.open ? ['media', 'light-media'] : ['media']) {
    const node = $('#' + id);
    node.dataset.mode = state.view;
    if (illustration) {
      node.innerHTML = concept(id);
    } else {
      const file = (plan ? 'plan' : 'house') + '-' + state.project + '-' + (state.slide+1);
      const path = 'assets/images/' + file + '.webp';
      if (node.firstElementChild?.getAttribute('src') !== path) {
        node.innerHTML = `<img src="${path}" alt="${house().name}. ${caption}" draggable="false">`;
      }
    }
  }
}

function slide(delta) {
  const n = mediaCount();
  if (n < 2) return;
  state.slide = (state.slide + delta + n) % n;
  renderMedia();
}

// Масштаб для мелких размеров и подписей плана, включая просмотр на телефоне.
function setZoom(zoomed) {
  const panel = $('#light-media');
  const control = $('#zoom');
  control.setAttribute('aria-pressed', zoomed);
  control.setAttribute('aria-label', zoomed ? 'Уменьшить' : 'Увеличить масштаб');
  control.innerHTML = icon(zoomed ? 'minus' : 'plus');
  panel.classList.toggle('zoomed', zoomed);
  if (zoomed) {
    panel.scrollLeft = (panel.scrollWidth - panel.clientWidth) / 2;
    panel.scrollTop = (panel.scrollHeight - panel.clientHeight) / 2;
    panel.focus({preventScroll:true});
  }
}

$('#zoom').onclick = () => setZoom(!$('#light-media').classList.contains('zoomed'));
$('#light-media').tabIndex = -1;
$('#enlarge').addEventListener('click', () => {
  $('#lightbox').showModal();
  renderMedia();
});
for (const el of [$('.viewer'), $('#light-media')]) {
  let touch;
  el.addEventListener('touchstart', e => { touch = !el.classList.contains('zoomed') && e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.5) slide(dx < 0 ? 1 : -1);
    touch = null;
  }, { passive: true });
}

// Элементы управления. Параметры готовых проектов выводятся только для чтения.
const pick = (field, key) => `data-field="${field}" data-key="${key}" aria-pressed="${String(state[field]) === String(key)}"`;
const cardImage = id => `<img src="assets/images/card-${id}-1.webp" alt="" loading="lazy">`;

function projectSettings() {
  const cards = entries(CONFIG.projects).map(([id, p]) => `
    <button class="choice" ${pick('project', id)}>
      ${cardImage(id)}${tick}<b>${p.name}</b><small>${area(p.area)} · ${bedrooms(p.beds)}</small>
    </button>`).join('');
  return `<div class="project-grid">${cards}
    <button class="choice" ${pick('project', 'custom')} aria-label="${CONFIG.customName}">
      <span class="custom-tile">${icon('draw')}</span>${tick}<b>Индивидуальный</b><small>Свои параметры</small>
    </button></div>`;
}

function optionControl(key) {
  const item = CONFIG.options[key];
  const text = included(key) ? 'Входит в комплектацию' : item.price === null
    ? 'По запросу, без учёта в итоге' : '+ ' + money(item.price);
  return `<label class="option"><span>${item.name}<small>${text}</small></span>
    <input type="checkbox" role="switch" aria-label="${item.name}" data-option="${key}"
      ${selected(key) ? 'checked' : ''} ${included(key) ? 'disabled' : ''}></label>`;
}

function mainSettings() {
  if (!custom()) {
    return `<p class="hint">Параметры готового дома фиксированы. Чтобы изменить их, выберите индивидуальный проект.</p>
      <dl class="locked">${rowsHTML(summaryRows(calculate()).slice(0,4))}</dl>
      <button class="text-btn" data-customize>Индивидуальный проект ${icon('up')}</button>`;
  }
  return `<p class="setting-title">Этажность</p>
    <div class="segment" role="group" aria-label="Этажность">
      ${entries(CONFIG.floors).map(([key, [title, name]])=>`<button ${pick('floor',key)} aria-label="${name}">${title}</button>`).join('')}
    </div>
    <div class="counter">
      <label for="area" class="setting-title">Площадь</label>
      <button data-adjust="-1" aria-label="Уменьшить площадь">${icon('minus')}</button>
      <output for="area" id="area-value">${area(state.area)}</output>
      <button data-adjust="1" aria-label="Увеличить площадь">${icon('plus')}</button>
    </div>
    <input id="area" type="range" min="${CONFIG.minArea}" max="${CONFIG.maxArea}" value="${state.area}" step="1">
    <div class="range-ends"><span>${area(CONFIG.minArea)}</span><span>${area(CONFIG.maxArea)}</span></div>
    <p class="setting-title">Количество спален</p>
    <div class="segment" role="group" aria-label="Количество спален">
      ${CONFIG.beds.map(n=>`<button ${pick('beds',n)} aria-label="${bedrooms(n)}">${n}</button>`).join('')}
    </div>
    <div class="single-option">${optionControl('deck')}</div>`;
}

function swatches(field, list) {
  return entries(list).map(([key, [name,color]])=>`
    <button class="finish ${key}" ${pick(field,key)}><span class="sample" style="--sample:${color}"></span>${tick}${name}</button>`).join('');
}

function appearanceSettings() {
  return `<p class="hint">Оттенки меняются только на схеме отделки.</p>
    <p class="setting-title">Фасад</p><div class="finishes">${swatches('facade',CONFIG.facades)}</div>
    <p class="setting-title">Цвет кровли</p><div class="roofs">${swatches('roof',CONFIG.roofs)}</div>`;
}

function packageSettings() {
  return `<p class="hint">Демонстрационные варианты. Точный состав работ и цены согласуются с ArtFrame.</p>
    <div class="package-list">${entries(CONFIG.packages).map(([key,item])=>`
      <button class="select-row" ${pick('pack',key)}>${item.name}<small>${money(item.rate)}/м²</small></button>
      <details ${key === state.pack ? 'open' : ''}>
        <summary aria-label="Состав пакета «${item.name}»">Что входит ${icon('down')}</summary>
        <p>${item.description}</p>
      </details>`).join('')}</div>`;
}

function extraSettings() {
  return `<p class="hint">Опции сверх комплектации добавляются к стоимости. Выбор террасы и окон виден на схеме.</p>
    ${optionKeys.map(optionControl).join('')}`;
}

$('#steps').innerHTML = CONFIG.steps.map(([name, title],i)=>`
  <button data-step="${i+1}" aria-label="Шаг ${i+1}. ${title}"><b>${i+1}</b>${name}</button>`).join('');

$('#steps [data-step="4"]').id = 'packages';

function syncArea() {
  const slider = $('#area');
  if (!slider) return;
  slider.value = state.area;
  slider.setAttribute('aria-valuetext', area(state.area));
  $('#area-value').value = area(state.area);
  $('[data-adjust="-1"]').disabled = state.area <= CONFIG.minArea;
  $('[data-adjust="1"]').disabled = state.area >= CONFIG.maxArea;
}
function changeArea(value) {
  state.area = Math.max(CONFIG.minArea, Math.min(CONFIG.maxArea, value));
  syncArea();
  updateSummary();
}
function renderStep() {
  const n = state.step;
  $('#workspace').dataset.current = n;
  $$('#steps button').forEach((btn, i) => {
    if (i + 1 === n) btn.setAttribute('aria-current', 'step');
    else btn.removeAttribute('aria-current');
  });
  $('#step-title').textContent = CONFIG.steps[n-1][1];
  $('#settings').innerHTML = [projectSettings, mainSettings, appearanceSettings, packageSettings, extraSettings][n-1]();
  $('#back').hidden = n === 1;
  $$('[data-next] span').forEach(span => {
    span.textContent = n === CONFIG.steps.length ? 'К итогу' : span.closest('.mobile-bar') ? 'Далее' : 'Далее — ' + (n === 3 ? 'комплектация' : CONFIG.steps[n][0].toLowerCase());
  });
  syncArea();
}
function goTo(node, focusTarget) {
  if (node.id === 'result' || focusTarget?.id === 'step-title') {
    const hash = node.id === 'result' ? '#result' : '#configurator';
    try { history.replaceState(null, '', hash); } catch { /* Встроенный просмотр может ограничивать адресную строку. */ }
  }
  if (focusTarget) focusTarget.focus({preventScroll:true});
  node.scrollIntoView({block:'start', behavior: motion.matches ? 'instant' : 'smooth'});
}
function changeStep(n, external = false) {
  state.step = n;
  if (n === 3 || n === 5 || custom()) setView('concept');
  else if (n === 1 || external) setView('photo');
  renderStep();
  save();
  const target = mobile.matches && [2,4,5].includes(n) && !external ? $('.controls') : $('#workspace');
  goTo(target,$('#step-title'));
}
function choose(field, key) {
  state[field] = field === 'beds' ? Number(key) : key;
  $$('#settings [data-field]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(state[btn.dataset.field]) === btn.dataset.key);
  });
  if (field === 'project') setView('photo');
  if (field === 'facade' || field === 'roof' || field === 'floor') setView('concept');
  if (field === 'pack') {
    $$('.select-row').forEach(btn => { btn.nextElementSibling.open = btn.dataset.key === key; });
  }
  updateSummary();
}
$('#settings').addEventListener('input', e => {
  if (e.target.id === 'area') changeArea(Number(e.target.value));
});
$('#settings').addEventListener('change', e => {
  const key = e.target.dataset.option;
  if (!key || included(key)) return;
  state.extra = state.extra.filter(k => k !== key);
  if (e.target.checked) state.extra.push(key);
  if (['deck', 'glass'].includes(key)) setView('concept');
  updateSummary();
});

function loadProject(id, step = 1) {
  state.project = id;
  state.step = step;
  setView('photo');
  renderStep();
  updateSummary();
  goTo($('#workspace'), $('#step-title'));
}

// Каталог
const areaFilter = $('#area-filter'), roomFilter = $('#room-filter');
areaFilter.innerHTML = CONFIG.areaFilters.map(([name],i)=>`<option value="${i}">${name}</option>`).join('');
const rooms = [...new Set(Object.values(CONFIG.projects).map(p=>p.beds))].sort((a,b)=>a-b);
roomFilter.innerHTML = '<option value="0">Все спальни</option>' +
  rooms.map(n=>`<option value="${n}">${bedrooms(n)}</option>`).join('');

function renderCatalog() {
  const matching = entries(CONFIG.projects).filter(([,p]) =>
    CONFIG.areaFilters[Number(areaFilter.value)][1](p.area) && (!Number(roomFilter.value) || p.beds === Number(roomFilter.value)));
  let html = matching.map(([id,p])=>`
    <article class="card">
      <div class="card-image">${cardImage(id)}</div><h3>${p.name}</h3>
      <div class="specs">${specs(p,false)}</div>
      <button class="text-btn" data-project="${id}" aria-label="Выбрать проект ${id}">Выбрать проект ${icon('arrow')}</button>
    </article>`).join('');
  if (areaFilter.value === '0' && roomFilter.value === '0') html += `
    <article class="card custom-card">${icon('draw')}<h3>${CONFIG.customName}</h3>
      <p>Задайте этажность, площадь и количество спален под потребности вашей семьи.</p>
      <button class="text-btn" data-project="custom">Задать параметры ${icon('arrow')}</button>
    </article>`;
  $('#catalog').innerHTML = html;
  $('#count').textContent = 'Проектов найдено: ' + matching.length;
  $('.empty').hidden = matching.length > 0;
}
[areaFilter, roomFilter].forEach(el => el.addEventListener('change', renderCatalog));
$('#clear-filters').onclick = () => {
  roomFilter.value = areaFilter.value = '0';
  renderCatalog();
  areaFilter.focus({preventScroll:true});
};

// Копируется только расчёт. Поля формы не попадают в состояние, буфер и хранилище.
$('#copy').onclick = async () => {
  const text = configurationText();
  const message = $('#copy-message');
  const box = $('#copy-fallback');
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    box.value = text;
    box.hidden = false;
    box.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* Можно скопировать вручную. */ }
    if (!copied) {
      message.textContent = 'Скопируйте выделенный текст';
      return;
    }
    box.hidden = true;
    $('#copy').focus({preventScroll:true});
  }
  message.textContent = 'Конфигурация скопирована';
};

// Демо-форма работает локально, в том числе при открытии через file://.
const contact = $('#contact');
const form = $('#contact form');
const phone = $('#phone');
const clientName = $('#name');
function error(field, text) {
  field.setAttribute('aria-invalid', Boolean(text));
  $('#' + field.id + '-error').textContent = text;
}

function openForm(mode, trigger) {
  if (trigger.matches('.mobile-consult')) menu.focus({preventScroll:true});
  const estimate = mode === 'estimate';
  $('#dialog-title').textContent = estimate ? 'Индивидуальная смета' : 'Получить консультацию';
  $('.form-info').textContent = [house().name, area(house().area), pack().name, money(calculate().total) + ' (демо)'].join(' · ');
  $('#success').hidden = true;
  form.hidden = false;
  error(phone, '');
  error(clientName, '');
  contact.showModal();
  clientName.focus();
}
contact.addEventListener('close', () => form.reset());
clientName.oninput = () => error(clientName, '');

function phoneFormat(value) {
  const raw = value.trim();
  let digits = raw.replace(/\D/g,'');
  // Неверный код или лишние цифры сохраняем, чтобы пользователь мог их исправить.
  if (/[^+\s()0-9-]/.test(raw) || (raw.includes('+') && !/^\+7[^+]*$/.test(raw))) return raw;
  if (digits.startsWith('7') || (digits.startsWith('8') && digits.length !== 10)) digits = digits.slice(1);
  if (digits.length > 10) return value;
  if (!digits) return /\d/.test(value) ? '+7 ' : '';
  return '+7 (' + digits.slice(0,3) +
    (digits.length > 3 ? ') ' + digits.slice(3,6) : '') +
    (digits.length > 6 ? '-' + digits.slice(6,8) : '') +
    (digits.length > 8 ? '-' + digits.slice(8) : '');
}

phone.addEventListener('input', () => {
  error(phone,'');
  const raw = phone.value;
  const tail = raw.slice(phone.selectionStart).replace(/\D/g,'').length;
  phone.value = phoneFormat(raw);
  let pos = phone.value.length;
  for (let n = tail; n && pos; ) if (/\d/.test(phone.value[--pos])) n--;
  phone.setSelectionRange(pos, pos);
});
phone.addEventListener('keydown', e => {
  if (e.key !== 'Backspace' || phone.selectionStart !== phone.selectionEnd) return;
  if (phone.selectionStart <= 4 && phone.value.length <= 5) { phone.value = ''; e.preventDefault(); }
  else {
    let pos = phone.selectionStart;
    while (pos > 0 && /\D/.test(phone.value[pos-1])) pos--;
    if (pos > 2) phone.setSelectionRange(pos,pos);
  }
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = clientName.value.trim();
  const validName = /^[\p{L}][\p{L}\p{M} ’'-]*$/u.test(name) && (name.match(/\p{L}/gu) || []).length >= 2;
  const validPhone = /^\+7 \([3489]\d{2}\) \d{3}-\d{2}-\d{2}$/.test(phone.value);
  error(clientName, validName ? '' : 'Введите имя, минимум две буквы.');
  error(phone, validPhone ? '' : 'Введите российский номер целиком, например +7 (919) 123-45-67.');
  if (!validName || !validPhone) {
    (validName ? phone : clientName).focus();
    return;
  }
  form.reset();
  form.hidden = true;
  $('#dialog-title').textContent = 'Готово';
  $('#success').hidden = false;
  $('#success button').focus();
});

// Меню и интерактивные точки обложки.
const menu = $('.menu');
const nav = $('#nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  if (open) $('#nav a').focus({ preventScroll: true });
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
function closePoints() {
  $$('.hotspot').forEach(button => {
    button.setAttribute('aria-expanded','false');
    button.nextElementSibling.hidden = true;
  });
}
document.addEventListener('focusin', e => {
  if (!e.target.closest('.point')) closePoints();
  if (!e.target.closest('.header')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if ($('#lightbox').open && !$('#light-media').classList.contains('zoomed') && ['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
    slide(e.key === 'ArrowLeft' ? -1 : 1);
  }
  if (e.key === 'Escape') {
    const active = $('.hotspot[aria-expanded=true]');
    if (active) { closePoints(); active.focus(); }
    if (menu.getAttribute('aria-expanded') === 'true') { toggleMenu(false); menu.focus(); }
  }
});
document.addEventListener('click', e => {
  const button = e.target.closest('button,a');
  if (!e.target.closest('.point') || button?.dataset.step) closePoints();
  if (!menu.contains(e.target) && (!nav.contains(e.target) || button)) toggleMenu(false);
  if (e.target.matches('dialog')) {
    const rect = e.target.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) e.target.close();
  }
  if (!button) return;
  const data = button.dataset;
  if (button.matches('.hero-actions .amber') && !mobile.matches && innerHeight < 850) {
    e.preventDefault();
    goTo($('#workspace'),$('#step-title'));
  } else if (button.matches('.hotspot')) {
    const open = button.getAttribute('aria-expanded') !== 'true';
    closePoints();
    button.setAttribute('aria-expanded', open);
    button.nextElementSibling.hidden = !open;
  } else if (data.form) openForm(data.form, button);
  else if (has(data,'close')) button.closest('dialog').close();
  else if (data.view) setView(data.view);
  else if (data.slide) slide(Number(data.slide));
  else if (data.field) choose(data.field,data.key);
  else if (data.adjust) changeArea(state.area + Number(data.adjust));
  else if (data.project) loadProject(data.project, data.project === 'custom' ? 2 : 1);
  else if (has(data,'customize')) loadProject('custom',2);
  else if (data.step) {
    e.preventDefault();
    changeStep(Number(data.step), !button.closest('#steps'));
  } else if (button.id === 'back') changeStep(state.step - 1);
  else if (has(data,'next')) {
    if (state.step === CONFIG.steps.length) goTo($('#result'),$('#result-title'));
    else changeStep(state.step+1);
  } else if (button.id === 'reset') {
    Object.assign(state, CONFIG.defaults, { extra: [] });
    setView('photo');
    renderStep();
    updateSummary();
    $('#quote').open = !mobile.matches;
    if (location.hash === '#packages') history.replaceState(null, '', '#configurator');
    $('#config-message').textContent = 'Настройки сброшены. ' + house().name;
  }
});
matchMedia('(max-width: 1000px)').addEventListener('change', () => toggleMenu(false));
mobile.addEventListener('change', () => { $('#quote').open = !mobile.matches; });

$$('[data-disclaimer]').forEach(node => { node.textContent = CONFIG.disclaimer; });
$('#quote').open = !mobile.matches;
if (location.hash === '#packages') state.step = 4;
setView([3,5].includes(state.step) ? 'concept' : 'photo');
renderStep();
updateSummary();
renderCatalog();
if (location.hash === '#packages') goTo($('#workspace'),$('#step-title'));
