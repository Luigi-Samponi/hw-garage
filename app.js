'use strict';

// Підключення до Supabase
const SUPABASE_URL = 'https://bwmwvfthqpncvsrxdout.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_2p1iWlFLVicnpEJR3xy6oA_PASuJq0i';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Service Worker для PWA
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.error('SW error:', err));
  });
}

// localStorage може бути недоступний або переповнений
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* немає доступу */ } }
};

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

// ---------- Тексти UA / EN ----------

const plUk = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'машинка' : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 'машинки' : 'машинок'; };

const I18N = {
  uk: {
    langBtn: 'EN', add: 'Додати', login: 'Вхід', logout: 'Вийти',
    searchLabel: 'Пошук у гаражі', searchPh: 'Код на днищі, назва, марка чи фарба',
    bandCap: 'Уся колекція за кольором фарби. Клік по смужці відкриває машинку.',
    shown: (n, m) => `Показано ${n} з ${m}`, sync: 'Синхронізація…', offline: 'Офлайн-копія',
    sortLabel: 'Сортування', sColor: 'Колір фарби', sNew: 'Нові спершу', sMake: 'Марка', sMy: 'Рік моделі', sSeries: 'Серія',
    f_make: 'Марка', f_series: 'Серія', f_ry: 'Рік випуску', f_era: 'Епоха моделі', f_fam: 'Колір', f_fin: 'Фарба', f_cat: 'Категорія', f_tag: 'Позначки',
    more: n => `Ще ${n}`, less: 'Згорнути', resetAll: 'Скинути все', resetF: 'Скинути фільтри', empty: 'Нічого не знайдено.',
    removeF: name => `Прибрати фільтр ${name}`,
    yes: 'Є', no: 'Немає',
    vYes: (code, n, list) => `${code}, ${n} ${plUk(n)}: ${list}`,
    vNo: code => `Машинки з кодом ${code} у гаражі немає.`,
    noCode: 'без коду', noYear: 'Рік не вказано', era: d => `${d}-ті`, hwo: 'Власний дизайн HW', notSet: 'не вказано',
    fam: ['Червоні', 'Помаранчеві', 'Коричневі', 'Жовті', 'Зелені', 'Бірюзові', 'Сині', 'Фіолетові', 'Білі', 'Сірі й срібні', 'Чорні'],
    fin: { gloss: 'Глянець', met: 'Металік', sat: 'Матова й сатин', pearl: 'Перламутр', zamac: 'ZAMAC' },
    tags: { vars: 'Кілька варіантів', dup: 'Дублі', photo: 'З фото', nocode: 'Без коду', clash: 'Розбіжність у даних' },
    badgeDup: 'Однакових машинок', badgeVars: 'Інші варіанти цієї моделі', badgePhoto: 'фото',
    dMake: 'Марка', dMy: 'Рік моделі', dSeries: 'Серія', dRy: 'Рік випуску', dCode: 'Код на днищі', dPaint: 'Фарба', dFin: 'Тип фарби', dFam: 'Колір', dCat: 'Категорія', dQty: 'Кількість', dNo: 'Номер запису',
    clash: (code, names) => `Код ${code} також записано в: ${names}. Варто перевірити днище.`, clashT: 'Розбіжність у даних.',
    vars: 'Інші варіанти цієї моделі', close: 'Закрити',
    actOn: n => `Дії стосуються запису №${n}.`, edit: 'Редагувати', del: 'Видалити',
    delQ: n => `Видалити запис №${n}? Скасувати це не вийде.`, delYes: 'Так, видалити', cancel: 'Скасувати',
    formNew: 'Нова машинка', formEdit: n => `Редагування №${n}`,
    fPhoto: 'Фото (камера або галерея)', fName: 'Назва моделі', fToy: 'Код на днищі (Toy #)', fYear: 'Рік випуску', fSeries: 'Серія', fColor: 'Фарба', fCat: 'Категорія',
    save: 'Зберегти', saving: 'Збереження…', dupWarn: list => `Уже є в гаражі: ${list}`,
    loginTitle: 'Вхід для власника', pass: 'Пароль', enter: 'Увійти', checking: 'Перевірка…', loginErr: 'Невірний email або пароль.',
    saved: 'Збережено', deleted: 'Видалено',
    errSave: m => `Не вдалося зберегти: ${m}`, errDel: m => `Не вдалося видалити: ${m}`, errLoad: 'Не вдалося завантажити дані. Показано збережену копію.',
    foot: 'Особистий каталог моделей Hot Wheels у масштабі 1:64. Hot Wheels® є зареєстрованою торговою маркою Mattel, Inc.',
    cats: { imposter: 'Imposter', 'Рідкісні': 'Рідкісні (TH / STH / Chase)', 'Спорткар': 'Спорткар', 'Гіперкар': 'Гіперкар', JDM: 'JDM', 'Ретро класика': 'Ретро класика', 'SUV / Пікапи': 'SUV / Пікапи', 'Електрокар': 'Електрокар', 'Міські / Цивільні': 'Міські / Цивільні' }
  },
  en: {
    langBtn: 'UA', add: 'Add', login: 'Log in', logout: 'Log out',
    searchLabel: 'Search the garage', searchPh: 'Base code, model, make or paint',
    bandCap: 'The whole collection by paint colour. Click a stripe to open the car.',
    shown: (n, m) => `Showing ${n} of ${m}`, sync: 'Syncing…', offline: 'Offline copy',
    sortLabel: 'Sort', sColor: 'Paint colour', sNew: 'Newest first', sMake: 'Make', sMy: 'Model year', sSeries: 'Series',
    f_make: 'Make', f_series: 'Series', f_ry: 'Release year', f_era: 'Model era', f_fam: 'Colour', f_fin: 'Paint', f_cat: 'Category', f_tag: 'Marks',
    more: n => `${n} more`, less: 'Show less', resetAll: 'Reset all', resetF: 'Reset filters', empty: 'Nothing found.',
    removeF: name => `Remove ${name} filter`,
    yes: 'Yes', no: 'No',
    vYes: (code, n, list) => `${code}, ${n} ${n === 1 ? 'car' : 'cars'}: ${list}`,
    vNo: code => `No car with code ${code} in the garage.`,
    noCode: 'no code', noYear: 'Year not in name', era: d => `${d}s`, hwo: 'HW original design', notSet: 'not set',
    fam: ['Reds', 'Oranges', 'Browns', 'Yellows', 'Greens', 'Turquoise', 'Blues', 'Purples', 'Whites', 'Greys and silvers', 'Blacks'],
    fin: { gloss: 'Gloss', met: 'Metallic', sat: 'Matte and satin', pearl: 'Pearl', zamac: 'ZAMAC' },
    tags: { vars: 'Several variants', dup: 'Duplicates', photo: 'With photo', nocode: 'No code', clash: 'Data conflict' },
    badgeDup: 'Identical cars', badgeVars: 'Other variants of this model', badgePhoto: 'photo',
    dMake: 'Make', dMy: 'Model year', dSeries: 'Series', dRy: 'Release year', dCode: 'Base code', dPaint: 'Paint', dFin: 'Paint type', dFam: 'Colour', dCat: 'Category', dQty: 'Quantity', dNo: 'Record number',
    clash: (code, names) => `Code ${code} is also recorded for: ${names}. Worth checking the base.`, clashT: 'Data conflict.',
    vars: 'Other variants of this model', close: 'Close',
    actOn: n => `Actions apply to record #${n}.`, edit: 'Edit', del: 'Delete',
    delQ: n => `Delete record #${n}? This cannot be undone.`, delYes: 'Yes, delete', cancel: 'Cancel',
    formNew: 'New car', formEdit: n => `Editing #${n}`,
    fPhoto: 'Photo (camera or gallery)', fName: 'Model name', fToy: 'Base code (Toy #)', fYear: 'Release year', fSeries: 'Series', fColor: 'Paint', fCat: 'Category',
    save: 'Save', saving: 'Saving…', dupWarn: list => `Already in the garage: ${list}`,
    loginTitle: 'Owner login', pass: 'Password', enter: 'Log in', checking: 'Checking…', loginErr: 'Wrong email or password.',
    saved: 'Saved', deleted: 'Deleted',
    errSave: m => `Could not save: ${m}`, errDel: m => `Could not delete: ${m}`, errLoad: 'Could not load data. Showing the saved copy.',
    foot: 'Personal catalogue of 1:64 Hot Wheels models. Hot Wheels® is a registered trademark of Mattel, Inc.',
    cats: { imposter: 'Imposter', 'Рідкісні': 'Rare (TH / STH / Chase)', 'Спорткар': 'Sports car', 'Гіперкар': 'Hypercar', JDM: 'JDM', 'Ретро класика': 'Retro classic', 'SUV / Пікапи': 'SUV / Pickup', 'Електрокар': 'Electric', 'Міські / Цивільні': 'City / Street' }
  }
};

let lang = store.get('hw_lang') === 'en' ? 'en' : 'uk';
const t = (k, ...a) => { const v = I18N[lang][k] ?? I18N.uk[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const catLabel = (k, l = lang) => I18N[l].cats[k] || k;

// ---------- Розбір назви моделі й фарби ----------

const PAINT = 'british racing green:#0f3b27|racing green:#1d4a2f|forest green:#1f4d2e|ocean wave green:#3f8f86|world rally blue:#1a3d8f|grigio silverstone:#7d8286|grigio chiaro:#b9bcbe|bianco alfa:#f1eee6|rosso imola:#9e1b22|rosso corsa:#d01c1f|giallo modena:#f6c700|giallo ginevra:#f1d36b|blu francia:#2350a5|blu atollo:#2c6aa6|blu miura:#4f9fd0|arancio xanto:#ff5f15|arancio atlas:#ff7417|otto blue:#1670d0|atlas blue:#284b8a|boost blue:#1b6fe0|falken racing blue:#1452b8|velocity blue:#1e4fcf|blue my mind:#2c7cd0|northsky blue:#3a5f8c|stellar blue:#1f3f78|navy blue:#1a2747|dark blue:#1e356e|robin egg:#86cfdc|baby blue:#9ac6ea|sky blue:#79bde6|light blue:#8db8e2|pale blue:#a3c4e4|blue:#2357c6|graphite:#3b3e42|dark gray:#4e5257|dark grey:#4e5257|dark silver:#5b5f63|ionic silver:#a7abaf|silver:#b5b9bd|zamac:#b7b8b3|gray:#868a8e|grey:#868a8e|guards red:#d2161e|laser red:#e2231a|italian red:#c8102e|renaissance red:#a8192e|tango red:#9c1d27|candy apple:#b0101c|dark red:#7a1a1f|burgundy:#6b1b2b|red:#d42a20|magenta:#b3207a|purple:#5e2a84|burnt orange:#c4541a|orange:#f47b20|light brown:#a47b55|dark brown:#4b3222|brown:#6b4a33|gold:#c9a43a|gelb:#f2c200|lemon:#f6e04b|fiesta yellow:#f5cf1f|yellow:#f4c91a|olive:#6c6a2c|avocado:#73812f|neon green:#5fe02a|light green:#8ccf6a|mint:#9fdcbc|sea foam:#8fd3bb|seafoam:#8fd3bb|mamba:#2f9e55|tactical green:#4a5a3c|goodwood:#1f4a35|evergreen:#1c4a37|dark green:#1b3f2a|green:#2b8a4b|turquoise:#1fb2ad|teal:#14807d|ivory:#eee6d2|pearl white:#f2f0ea|crystal white:#f5f5f2|interstellar white:#eceef0|classic white:#f3f2ee|white:#f4f4f1|orca:#2b2d30|infinite black:#121212|black:#161616|pink:#e8679a|червон:#d42a20|син:#2357c6|зелен:#2b8a4b|жовт:#f4c91a|чорн:#161616|біл:#f4f4f1|сір:#868a8e|срібл:#b5b9bd|помаранч:#f47b20'
  .split('|').map(s => s.split(':'));
const MAKE_RULES = [['mercedes', 'Mercedes-Benz'], ['land rover', 'Land Rover'], ['alfa romeo', 'Alfa Romeo'], ['aston martin', 'Aston Martin'], ['\\bmini\\b', 'Mini'], ['formula e', 'Formula E'], ['\\bford\\b', 'Ford'], ['shelby|cobra', 'Shelby'], ['mustang', 'Ford'], ['chevy|chevrolet|camaro|corvette|stingray|chevelle|impala|\\bnova\\b|monte carlo|el camino|silverado', 'Chevrolet'], ['dodge|challenger|viper', 'Dodge'], ['pontiac|\\bgto\\b', 'Pontiac'], ['delorean|\\bdmc\\b', 'DeLorean'], ['mercury|\\bmerc\\b', 'Mercury'], ['studeb', 'Studebaker'], ['\\bgmc\\b', 'GMC'], ['\\bram\\b', 'Ram'], ['\\bbmw\\b', 'BMW'], ['jeep', 'Jeep'],
  ...'Mazda Jaguar Ferrari Honda Toyota Audi McLaren Subaru Lotus Buick Polestar Porsche Maserati Nissan Datsun Cadillac Bentley Bugatti Lucid Lamborghini Tesla Volvo Pagani Czinger Fiat Plymouth Acura Mitsubishi Lincoln Koenigsegg Proton Volkswagen Chrysler Lancia Renault Peugeot Citroen Hyundai Kia Rivian Hummer Saab Opel Skoda Mclaren'.split(' ').map(m => [m.toLowerCase(), m])]
  .map(([r, m]) => [new RegExp(r, 'i'), m]);
const HWO = '__hw';
const FAMC = ['#d42a20', '#f47b20', '#8a5a3a', '#f4c91a', '#2b8a4b', '#1fb2ad', '#2357c6', '#5e2a84', '#f4f4f1', '#9a9ea2', '#161616'];
const CAT_KEYS = ['imposter', 'Рідкісні', 'Спорткар', 'Гіперкар', 'JDM', 'Ретро класика', 'SUV / Пікапи', 'Електрокар', 'Міські / Цивільні'];
// Довідник серій з аркуша filter у таблиці колекції
const SERIES_REF = 'Art Cars|Baja Blazers|Boulevard|Car Culture: Japan Historics|Car Culture: Modern Classics|Car Culture: Off Road|Car Culture: Race Day|Car Culture: Slide Street|Car Culture: Spettacolare|Car Culture: Team Transport|Car Culture: Terra Trek|Celebration Racers|Compact Kings|Dirt|Drag Strip|Dream Garage|Drift|Elite 64|Exotics|Factory Fresh|Fast & Furious|Fast & Furious: Dominic Toretto|Fast & Furious: HW Decades of Fast|Fast & Furious: Quick Shifters|Fast & Furious: Racing|Fast & Furious: Women of Fast|First Response|Green Speed|Hot Trucks|HWC.com Red Line Club|J-Imports|Modified|Mud Studs|Muscle Mania|Mustang 60|Pop Culture|Premium Collector Set|Quarter Mile Heroes|Race Day|Rally Champs|Rescue|Retro Racers|Reverse Rake|Roadsters|Rod Squad|Rolling Metal|Screen Time|Slammed|The 80s|The 90s|Then and Now|Track Champs|Turbo|Ultra Hots|Vans|Vintage Racing Club|Wagons|Wild Widebody|70s vs 90s|Track Aces|Fast & Furious: Tokyo Drift|Exoticars|Drag Racers|Nightspeed|Peak Pursuit|Layin\' Low|Starting Grid|Mattel|Cool Classics|Drop Tops|Ferrari|Euro'.split('|');

const hsl = hex => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, s, l];
};
const lum = hex => {
  const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255);
};
const famOf = (h, s, l) => l > .85 ? 8 : (s < .12 || l < .12) ? (l < .2 ? 10 : 9) : (h >= 10 && h < 45 && s < .5) ? 2 : (h < 12 || h >= 335) ? 0 : h < 40 ? 1 : h < 55 ? 3 : h < 165 ? 4 : h < 195 ? 5 : h < 250 ? 6 : 7;
const paintOf = p => {
  const s = String(p).toLowerCase(), m = PAINT.find(([k]) => s.includes(k));
  const fin = /zamac/.test(s) ? 'zamac' : /metalflake|metallic|spectraflame|металік/.test(s) ? 'met' : /satin|matte|матов/.test(s) ? 'sat' : /pearl|перламут/.test(s) ? 'pearl' : 'gloss';
  return { hex: m ? m[1] : '#8a8d90', fin };
};
const makeOf = n => (MAKE_RULES.find(([r]) => r.test(n)) || [0, HWO])[1];
const YEAR_START = /^'?(\d{4}|\d{2})\s+/;
const modelYear = n => {
  const m = n.match(/^'?(\d{4}|\d{2})\s/) || n.match(/(?:Custom '?|Martin )(\d{4}|\d{2})\s/);
  if (!m) return 0;
  let y = +m[1];
  if (y < 100) y += y > 30 ? 1900 : 2000;
  return y > 1900 && y <= new Date().getFullYear() + 1 ? y : 0;
};

// ---------- Стан ----------

let rows = [];           // записи з бази без фото
let items = [];          // позиції: однакові записи зібрані в одну
let byId = new Map();    // id запису -> позиція
let photoIds = new Set();
const photos = new Map();
let isAdmin = false;
let editingId = null;
let pushedCar = false;

const SORTS = {
  color: (a, b) => a.fam - b.fam || (a.fam >= 8 ? b.l - a.l : a.h - b.h || b.l - a.l),
  new: (a, b) => b.id - a.id,
  make: (a, b) => makeName(a.make).localeCompare(makeName(b.make)) || a.short.localeCompare(b.short),
  my: (a, b) => (a.my || 9999) - (b.my || 9999) || a.short.localeCompare(b.short),
  series: (a, b) => a.series.localeCompare(b.series) || (+b.year || 0) - (+a.year || 0)
};
const makeName = m => m === HWO ? t('hwo') : m;

const st = { q: '', tab: 'make', sel: {}, sort: SORTS[store.get('hw_sort')] ? store.get('hw_sort') : 'color', more: false };

const FACETS = [
  { k: 'make', get: c => [c.make], label: makeName },
  { k: 'series', get: c => c.series ? [c.series] : [] },
  { k: 'ry', get: c => c.year ? [String(c.year)] : [], ord: (a, b) => b[0].localeCompare(a[0]) },
  { k: 'era', get: c => [String(c.era)], label: v => v === '0' ? t('noYear') : t('era', v), ord: (a, b) => (+a[0] || 9999) - (+b[0] || 9999) },
  { k: 'fam', get: c => [String(c.fam)], label: v => t('fam')[+v], ord: (a, b) => a[0] - b[0], dot: v => FAMC[+v] },
  { k: 'fin', get: c => [c.fin], label: v => t('fin')[v] },
  { k: 'cat', get: c => [c.category], label: v => catLabel(v).replace(/ \(.*\)$/, '') },
  { k: 'tag', get: c => c.tags, label: v => t('tags')[v] }
];

function derive(list) {
  const groups = new Map();
  for (const r of list) {
    const key = [r.name, r.series, r.year, r.toyId, r.color, r.category].join('|').toLowerCase();
    const g = groups.get(key);
    if (g) { g.ids.push(r.id); g.qty++; continue; }
    const p = paintOf(r.color), [h, s, l] = hsl(p.hex), my = modelYear(r.name);
    groups.set(key, { ...r, ids: [r.id], qty: 1, short: r.name.replace(YEAR_START, ''), hex: p.hex, fin: p.fin, h: (h + 25) % 360, l, fam: famOf(h, s, l), lt: lum(p.hex) > .42, make: makeOf(r.name), my, era: my ? Math.floor(my / 10) * 10 : 0 });
  }
  const out = [...groups.values()];
  const byName = new Map(), byCode = new Map();
  for (const c of out) {
    const n = c.name.toLowerCase();
    if (!byName.has(n)) byName.set(n, []);
    byName.get(n).push(c);
    if (c.toyId) { if (!byCode.has(c.toyId)) byCode.set(c.toyId, []); byCode.get(c.toyId).push(c); }
  }
  for (const c of out) {
    const n = c.name.toLowerCase();
    c.vars = byName.get(n).filter(o => o !== c);
    c.clash = c.toyId ? byCode.get(c.toyId).filter(o => o.name.toLowerCase() !== n) : [];
    c.pid = c.ids.find(id => photoIds.has(id)) || 0;
    c.tags = [];
    if (c.vars.length) c.tags.push('vars');
    if (c.qty > 1) c.tags.push('dup');
    if (c.pid) c.tags.push('photo');
    if (!c.toyId) c.tags.push('nocode');
    if (c.clash.length) c.tags.push('clash');
    c.hay = [c.name, c.series, c.toyId, c.color, c.make === HWO ? I18N.uk.hwo + ' ' + I18N.en.hwo : c.make, c.year,
      I18N.uk.fam[c.fam], I18N.en.fam[c.fam], I18N.uk.fin[c.fin], I18N.en.fin[c.fin], catLabel(c.category, 'uk'), catLabel(c.category, 'en')]
      .join(' ').toLowerCase().replace(/['’]/g, '');
  }
  return out;
}

// ---------- Відображення ----------

const tokens = () => st.q.toLowerCase().replace(/['’]/g, '').split(/\s+/).filter(Boolean);
const ok = (c, skip, tk) => {
  if (tk.some(x => !c.hay.includes(x))) return false;
  for (const f of FACETS) {
    if (f.k === skip) continue;
    const v = st.sel[f.k];
    if (v !== undefined && !f.get(c).includes(v)) return false;
  }
  return true;
};
const yr = c => '’' + String(c.my).slice(2);
const finCls = c => `f-${c.fin}${c.lt ? ' lt' : ''}`;

function badges(c) {
  return (c.qty > 1 ? `<span class="bd" title="${esc(t('badgeDup'))}">×${c.qty}</span>` : '')
    + (c.vars.length ? `<span class="bd" title="${esc(t('badgeVars'))}">+${c.vars.length}</span>` : '');
}
function media(c, big) {
  const b = big ? '' : badges(c), bds = b ? `<span class="bds">${b}</span>` : '';
  if (c.pid) {
    return `<span class="sw ph${big ? ' big' : ''}"><img data-pid="${c.pid}" alt="${esc(c.name)}" decoding="async">${bds}<span class="strip ${finCls(c)}" style="--c:${c.hex}">${esc(c.color)}</span></span>`;
  }
  return `<span class="sw ${finCls(c)}${big ? ' big' : ''}" style="--c:${c.hex}">${c.my ? `<span class="yr">${yr(c)}</span>` : ''}${bds}<span class="pn">${esc(c.color)}</span></span>`;
}
const card = c => `<button type="button" class="cc" data-id="${c.id}">${media(c, false)}<span class="nm">${esc(c.short)}</span><span class="row"><span>${esc(c.series)} ${esc(c.year)}</span><code>${esc(c.toyId || t('noCode'))}</code></span></button>`;

let bandEls = [];
function buildBand() {
  const list = [...items].sort(SORTS.color);
  const spec = $('#spec');
  spec.innerHTML = list.map(c => `<i class="sp f-${c.fin}" style="--c:${c.hex}" data-id="${c.id}"></i>`).join('');
  bandEls = [...spec.querySelectorAll('.sp')].map((el, i) => [el, list[i]]);
}

function verdict() {
  const raw = st.q.trim(), el = $('#verdict');
  if (!/^[a-z]{3}\d{2}$/i.test(raw)) { el.hidden = true; return; }
  const code = raw.toUpperCase(), found = items.filter(c => c.toyId.toUpperCase() === code);
  el.hidden = false;
  el.className = 'verdict' + (found.length ? '' : ' no');
  if (!found.length) { el.innerHTML = `<b>${esc(t('no'))}</b><span>${esc(t('vNo', code))}</span>`; return; }
  const n = found.reduce((s, c) => s + c.qty, 0);
  const list = found.map(c => `${c.short} (${c.color}${c.qty > 1 ? ', ×' + c.qty : ''})`).join(', ');
  el.innerHTML = `<b>${esc(t('yes'))}</b><span>${esc(t('vYes', code, n, list))}</span>`;
}

function render() {
  const tk = tokens(), shown = items.filter(c => ok(c, null, tk)), on = new Set(shown);
  for (const [el, c] of bandEls) el.classList.toggle('off', !on.has(c));

  $('#tabs').innerHTML = FACETS.map(f => `<button type="button" role="tab" aria-selected="${f.k === st.tab}" data-tab="${f.k}" class="${st.sel[f.k] !== undefined ? 'has' : ''}">${esc(t('f_' + f.k))}</button>`).join('');

  const f = FACETS.find(x => x.k === st.tab), cnt = new Map(), cur = st.sel[f.k];
  for (const c of items) if (ok(c, f.k, tk)) for (const v of f.get(c)) cnt.set(v, (cnt.get(v) || 0) + 1);
  if (cur !== undefined && !cnt.has(cur)) cnt.set(cur, 0);
  const label = f.label || (v => v);
  let vals = [...cnt].sort(f.ord || ((a, b) => b[1] - a[1] || String(label(a[0])).localeCompare(String(label(b[0])))));
  const extra = vals.length - 16;
  if (!st.more && extra > 2) {
    const top = vals.slice(0, 16);
    if (cur !== undefined && !top.some(v => v[0] === cur)) top.push(vals.find(v => v[0] === cur));
    vals = top;
  }
  $('#vals').innerHTML = vals.map(([v, n]) => `<button type="button" class="val" aria-pressed="${cur === v}" data-v="${esc(v)}">${f.dot ? `<span class="dot" style="background:${f.dot(v)}"></span>` : ''}${esc(label(v))}<span class="n">${n}</span></button>`).join('')
    + (extra > 2 ? `<button type="button" class="more" data-more>${esc(st.more ? t('less') : t('more', extra))}</button>` : '');

  const act = FACETS.filter(x => st.sel[x.k] !== undefined).map(x => `<button type="button" class="pill" data-clear="${x.k}" aria-label="${esc(t('removeF', t('f_' + x.k)))}">${esc((x.label || (v => v))(st.sel[x.k]))} ×</button>`);
  $('#act').innerHTML = act.join('') + (act.length || st.q ? `<button type="button" class="pill ghost" data-reset>${esc(t('resetAll'))}</button>` : '');
  $('#cnt').textContent = t('shown', shown.length, items.length);

  const sorted = shown.sort(SORTS[st.sort]);
  const grid = $('#grid');
  grid.innerHTML = sorted.length ? sorted.map(card).join('') : `<p class="empty">${esc(t('empty'))} <button type="button" class="pill" data-reset>${esc(t('resetF'))}</button></p>`;
  hydrate(grid);
  verdict();
}

// ---------- Фото: завантажуються окремо, лише для видимих карток ----------

const wanted = new Set();
let photoTimer = 0, photoBusy = false;
const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); queuePhoto(+e.target.dataset.pid); }
}, { rootMargin: '600px' }) : null;

function hydrate(root) {
  for (const img of root.querySelectorAll('img[data-pid]')) {
    const id = +img.dataset.pid;
    if (photos.has(id)) img.src = photos.get(id);
    else if (io) io.observe(img);
    else queuePhoto(id);
  }
}
function queuePhoto(id) {
  if (!id || photos.has(id)) return;
  wanted.add(id);
  clearTimeout(photoTimer);
  photoTimer = setTimeout(loadPhotos, 60);
}
async function loadPhotos() {
  if (photoBusy || !wanted.size) return;
  const ids = [...wanted].slice(0, 8);
  ids.forEach(id => wanted.delete(id));
  photoBusy = true;
  const { data, error } = await db.from('cars').select('id,photo').in('id', ids);
  photoBusy = false;
  if (!error) for (const r of data) if (typeof r.photo === 'string' && r.photo.startsWith('data:image/')) { photos.set(r.id, r.photo); showPhoto(r.id); }
  if (wanted.size) loadPhotos();
}
function showPhoto(id) {
  for (const img of document.querySelectorAll(`img[data-pid="${id}"]`)) img.src = photos.get(id);
}

// ---------- Картка машинки ----------

const dlgCar = $('#dlgCar');
let curCar = null;

function showCar(c, mode) {
  if (!c) return;
  curCar = c.id;
  const specRows = [
    [t('dMake'), makeName(c.make)], [t('dMy'), c.my || t('notSet')], [t('dSeries'), c.series], [t('dRy'), c.year],
    [t('dCode'), c.toyId || t('notSet'), !!c.toyId], [t('dPaint'), c.color], [t('dFin'), t('fin')[c.fin]], [t('dFam'), t('fam')[c.fam]],
    [t('dCat'), catLabel(c.category).replace(/ \(.*\)$/, '')], [t('dQty'), c.qty], [t('dNo'), c.ids.join(', ')]
  ];
  const clash = c.clash.length ? `<p class="warn"><b>${esc(t('clashT'))}</b> ${esc(t('clash', c.toyId, c.clash.map(o => o.name).join(', ')))}</p>` : '';
  const vars = c.vars.length ? `<h3>${esc(t('vars'))}</h3><div class="vars">${c.vars.map(o => `<button type="button" class="var" data-id="${o.id}"><span class="sw ${finCls(o)}" style="--c:${o.hex}"></span><span><b>${esc(o.color)}</b><br><span class="mute">${esc(o.series)} ${esc(o.year)}${o.toyId ? ', ' + esc(o.toyId) : ''}</span></span></button>`).join('')}</div>` : '';
  const adm = isAdmin ? `<div class="adm"><p class="mute">${esc(t('actOn', c.id))}</p><div class="btns" data-step="ask"><button type="button" class="btn" data-act="edit">${esc(t('edit'))}</button><button type="button" class="btn danger" data-act="del">${esc(t('del'))}</button></div><div class="btns" data-step="confirm" hidden><p style="flex-basis:100%;margin:0 0 4px">${esc(t('delQ', c.id))}</p><button type="button" class="btn danger" data-act="delyes">${esc(t('delYes'))}</button><button type="button" class="btn" data-act="delno">${esc(t('cancel'))}</button></div></div>` : '';
  const body = $('#carBody');
  body.innerHTML = media(c, true) + `<div class="dtx"><h2 id="carTitle">${esc(c.name)}</h2><p class="mk">${esc(makeName(c.make))}, ${esc(c.series)} ${esc(c.year)}</p><dl class="spec-l">${specRows.map(([k, v, code]) => `<dt>${esc(k)}</dt><dd>${code ? `<code>${esc(v)}</code>` : esc(v)}</dd>`).join('')}</dl>${clash}${vars}${adm}</div>`;
  hydrate(body);
  if (!dlgCar.open) dlgCar.showModal();
  dlgCar.scrollTop = 0;
  const hash = '#car-' + c.id;
  if (mode === 'push' && location.hash !== hash) {
    if (pushedCar) history.replaceState(null, '', hash);
    else { history.pushState(null, '', hash); pushedCar = true; }
  }
}
function route() {
  const m = location.hash.match(/^#car-(\d+)$/);
  if (m) { const c = byId.get(+m[1]); if (c) showCar(c, 'none'); }
  else if (dlgCar.open) { pushedCar = false; dlgCar.close(); }
}
dlgCar.addEventListener('close', () => {
  curCar = null;
  if (/^#car-/.test(location.hash)) {
    if (pushedCar) { pushedCar = false; history.back(); }
    else history.replaceState(null, '', location.pathname + location.search);
  }
});
dlgCar.addEventListener('click', e => {
  if (e.target === dlgCar) { dlgCar.close(); return; }
  const v = e.target.closest('.var');
  if (v) { showCar(byId.get(+v.dataset.id), 'push'); return; }
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const ask = dlgCar.querySelector('[data-step=ask]'), confirmBox = dlgCar.querySelector('[data-step=confirm]');
  if (a.dataset.act === 'edit') openForm(rows.find(r => r.id === curCar));
  if (a.dataset.act === 'del') { ask.hidden = true; confirmBox.hidden = false; }
  if (a.dataset.act === 'delno') { ask.hidden = false; confirmBox.hidden = true; }
  if (a.dataset.act === 'delyes') removeCar(curCar, a);
});

// ---------- Завантаження ----------

function setStatus(key) { $('#status').textContent = key ? t(key) : ''; }

function rebuild() {
  items = derive(rows);
  byId = new Map();
  for (const c of items) for (const id of c.ids) byId.set(id, c);
  buildBand();
  render();
  fillLists();
  if (dlgCar.open && curCar !== null) { const c = byId.get(curCar); if (c) showCar(c, 'none'); else dlgCar.close(); }
}

function readCache() {
  const cached = store.get('hw_cache_v2');
  if (cached) { try { return JSON.parse(cached); } catch (e) { /* пошкоджена копія */ } }
  // Стара копія з фото займала майже весь ліміт localStorage: беремо з неї лише текст і видаляємо
  const old = store.get('hw_collection');
  if (!old) return [];
  store.del('hw_collection');
  try { return JSON.parse(old).map(({ photo, ...r }) => r); } catch (e) { return []; }
}

const fromRow = r => ({ id: r.id, name: r.name || '', toyId: (r.toy_id || '').trim(), series: r.series || '', year: r.year ? String(r.year) : '', color: r.color || '', category: r.category || 'imposter' });

async function load() {
  setStatus('sync');
  const { data, error } = await db.from('cars').select('id,name,toy_id,series,year,color,category').order('id', { ascending: false });
  if (error) {
    console.error('Помилка завантаження:', error);
    setStatus('offline');
    if (!rows.length) toast(t('errLoad'));
    return;
  }
  rows = data.map(fromRow);
  store.set('hw_cache_v2', JSON.stringify(rows));
  setStatus('');
  rebuild();
  const ph = await db.from('cars').select('id').not('photo', 'is', null).neq('photo', '');
  if (!ph.error) { photoIds = new Set(ph.data.map(r => r.id)); rebuild(); }
}

// ---------- Вхід власника ----------

const dlgLogin = $('#dlgLogin');
function setAdmin(session) {
  isAdmin = Boolean(session);
  document.body.classList.toggle('is-admin', isAdmin);
  $('#authBtn').textContent = isAdmin ? t('logout') : t('login');
  if (dlgCar.open && curCar !== null) { const c = byId.get(curCar); if (c) showCar(c, 'none'); }
}
$('#authBtn').addEventListener('click', async () => {
  if (isAdmin) { await db.auth.signOut(); return; }
  $('#loginForm').reset();
  $('#l-err').hidden = true;
  dlgLogin.showModal();
});
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('#l-go');
  btn.disabled = true;
  btn.textContent = t('checking');
  const { error } = await db.auth.signInWithPassword({ email: $('#l-email').value.trim(), password: $('#l-pass').value });
  btn.disabled = false;
  btn.textContent = t('enter');
  if (error) { $('#l-err').textContent = t('loginErr'); $('#l-err').hidden = false; return; }
  dlgLogin.close();
});

// ---------- Додавання й редагування ----------

const dlgForm = $('#dlgForm');
function fillLists() {
  const series = new Set([...rows.map(r => r.series).filter(Boolean), ...SERIES_REF]);
  $('#dl-series').innerHTML = [...series].sort((a, b) => a.localeCompare(b)).map(s => `<option value="${esc(s)}">`).join('');
  const paints = new Set(rows.map(r => r.color).filter(Boolean));
  $('#dl-color').innerHTML = [...paints].sort((a, b) => a.localeCompare(b)).map(s => `<option value="${esc(s)}">`).join('');
  $('#f-cat').innerHTML = CAT_KEYS.map(k => `<option value="${esc(k)}">${esc(catLabel(k))}</option>`).join('');
}
function paintChip() {
  const v = $('#f-color').value.trim(), chip = $('#f-chip');
  if (!v) { chip.className = 'chipdot'; chip.style.removeProperty('--c'); return; }
  const p = paintOf(v);
  chip.className = `chipdot f-${p.fin}`;
  chip.style.setProperty('--c', p.hex);
}
function dupCheck() {
  const code = $('#f-toy').value.trim().toUpperCase(), box = $('#f-dup');
  const same = code ? rows.filter(r => r.toyId.toUpperCase() === code && r.id !== editingId) : [];
  if (!same.length) { box.hidden = true; return; }
  box.innerHTML = `<strong>${esc(t('dupWarn', same.map(r => `${r.name} (${r.color}, ${r.series} ${r.year})`).join('; ')))}</strong>`;
  box.hidden = false;
}
function openForm(rec) {
  if (!isAdmin) return;
  editingId = rec ? rec.id : null;
  $('#carForm').reset();
  $('#f-prev').hidden = true;
  $('#f-prev').removeAttribute('src');
  $('#f-prev').removeAttribute('data-pid');
  $('#formTitle').textContent = rec ? t('formEdit', rec.id) : t('formNew');
  if (rec) {
    $('#f-name').value = rec.name;
    $('#f-toy').value = rec.toyId;
    $('#f-series').value = rec.series;
    $('#f-year').value = rec.year;
    $('#f-color').value = rec.color;
    $('#f-cat').value = CAT_KEYS.includes(rec.category) ? rec.category : 'imposter';
    if (photoIds.has(rec.id)) {
      // Фото підвантажиться в прев'ю, щойно прийде з бази
      $('#f-prev').dataset.pid = rec.id;
      $('#f-prev').hidden = false;
      if (photos.has(rec.id)) $('#f-prev').src = photos.get(rec.id); else queuePhoto(rec.id);
    }
  } else {
    $('#f-year').value = new Date().getFullYear();
    $('#f-cat').value = 'imposter';
  }
  paintChip();
  dupCheck();
  dlgForm.showModal();
}
$('#addBtn').addEventListener('click', () => openForm(null));
$('#f-toy').addEventListener('input', dupCheck);
$('#f-color').addEventListener('input', paintChip);
$('#f-photo').addEventListener('change', e => {
  const file = e.target.files[0], prev = $('#f-prev');
  if (!file) return;
  prev.removeAttribute('data-pid');
  prev.src = URL.createObjectURL(file);
  prev.hidden = false;
});

// Стиснення фото: не ширше 900 px, JPEG
function compressImage(file, maxWidth = 900) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

$('#carForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!isAdmin) return;
  const btn = $('#f-save');
  btn.disabled = true;
  btn.textContent = t('saving');
  try {
    const payload = {
      name: $('#f-name').value.trim(),
      toy_id: $('#f-toy').value.trim().toUpperCase(),
      series: $('#f-series').value.trim(),
      year: $('#f-year').value || String(new Date().getFullYear()),
      color: $('#f-color').value.trim(),
      category: $('#f-cat').value
    };
    const file = $('#f-photo').files[0];
    if (file) payload.photo = await compressImage(file);
    let id = editingId, error;
    if (id !== null) {
      ({ error } = await db.from('cars').update(payload).eq('id', id));
    } else {
      // Номер нового запису продовжує нумерацію таблиці колекції
      id = rows.reduce((m, r) => Math.max(m, +r.id || 0), 0) + 1;
      ({ error } = await db.from('cars').insert([{ id, ...payload }]));
    }
    if (error) { toast(t('errSave', error.message)); return; }
    if (payload.photo) { photos.set(id, payload.photo); photoIds.add(id); }
    dlgForm.close();
    toast(t('saved'));
    await load();
  } catch (err) {
    toast(t('errSave', err.message || err));
  } finally {
    btn.disabled = false;
    btn.textContent = t('save');
  }
});

async function removeCar(id, btn) {
  if (!isAdmin || id === null) return;
  btn.disabled = true;
  const { error } = await db.from('cars').delete().eq('id', id);
  btn.disabled = false;
  if (error) { toast(t('errDel', error.message)); return; }
  rows = rows.filter(r => r.id !== id);
  photos.delete(id);
  photoIds.delete(id);
  store.set('hw_cache_v2', JSON.stringify(rows));
  dlgCar.close();
  toast(t('deleted'));
  rebuild();
}

// ---------- Мова ----------

function applyLang() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'uk';
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-ph]')) el.placeholder = t(el.dataset.i18nPh);
  for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  $('#langBtn').textContent = t('langBtn');
  $('#authBtn').textContent = isAdmin ? t('logout') : t('login');
  fillLists();
  render();
  if (dlgCar.open && curCar !== null) { const c = byId.get(curCar); if (c) showCar(c, 'none'); }
}
$('#langBtn').addEventListener('click', () => {
  lang = lang === 'uk' ? 'en' : 'uk';
  store.set('hw_lang', lang);
  applyLang();
});

// ---------- Повідомлення ----------

let toastTimer = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3500);
}

// ---------- Події ----------

$('#q').addEventListener('input', e => { st.q = e.target.value; render(); });
$('#sort').value = st.sort;
$('#sort').addEventListener('change', e => { st.sort = e.target.value; store.set('hw_sort', st.sort); render(); });
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  st.tab = b.dataset.tab;
  st.more = false;
  render();
  $(`[data-tab="${st.tab}"]`)?.focus();
});
$('#vals').addEventListener('click', e => {
  if (e.target.closest('[data-more]')) { st.more = !st.more; render(); return; }
  const b = e.target.closest('.val');
  if (!b) return;
  const v = b.dataset.v;
  if (st.sel[st.tab] === v) delete st.sel[st.tab]; else st.sel[st.tab] = v;
  render();
  for (const x of document.querySelectorAll('#vals .val')) if (x.dataset.v === v) { x.focus(); break; }
});
document.addEventListener('click', e => {
  const close = e.target.closest('[data-close]');
  if (close) { close.closest('dialog')?.close(); return; }
  if (e.target.closest('[data-reset]')) { st.sel = {}; st.q = ''; $('#q').value = ''; render(); return; }
  const cl = e.target.closest('[data-clear]');
  if (cl) { delete st.sel[cl.dataset.clear]; render(); }
});
$('#grid').addEventListener('click', e => {
  const b = e.target.closest('.cc');
  if (b) showCar(byId.get(+b.dataset.id), 'push');
});

const spec = $('#spec'), tip = $('#tip');
spec.addEventListener('pointermove', e => {
  const el = e.target.closest('.sp');
  if (!el) { tip.hidden = true; return; }
  const c = byId.get(+el.dataset.id);
  if (!c) return;
  tip.textContent = `${c.short}, ${c.color}`;
  tip.hidden = false;
  const r = spec.getBoundingClientRect(), w = tip.offsetWidth / 2 + 8;
  tip.style.left = Math.min(Math.max(e.clientX - r.left, w), r.width - w) + 'px';
});
spec.addEventListener('pointerleave', () => { tip.hidden = true; });
spec.addEventListener('click', e => {
  const el = e.target.closest('.sp');
  if (el) showCar(byId.get(+el.dataset.id), 'push');
});
addEventListener('popstate', route);
addEventListener('hashchange', route);

// ---------- Запуск ----------

rows = readCache();
applyLang();
rebuild();
db.auth.getSession().then(({ data }) => setAdmin(data.session));
db.auth.onAuthStateChange((_event, session) => setAdmin(session));
load().then(route);
route();
