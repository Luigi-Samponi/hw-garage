// 1. Налаштування підключення до Supabase (ВСТАВ СВОЇ ДАНІ)
const SUPABASE_URL = 'https://bwmwvfthqpncvsrxdout.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_2p1iWlFLVicnpEJR3xy6oA_PASuJq0i';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


// Реєстрація Service Worker для PWA
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(err => console.error('SW error:', err));
  });
}

let cars = JSON.parse(localStorage.getItem('hw_collection')) || [];
let currentFilter = 'all';
let searchQuery = '';
let editingCarId = null;
let isAdmin = false;

// Елементи DOM
const grid = document.getElementById('catalogGrid');
const statsDisplay = document.getElementById('statsDisplay');
const searchInput = document.getElementById('searchInput');
const filterChips = document.getElementById('filterChips');
const addModal = document.getElementById('addModal');
const carForm = document.getElementById('carForm');
const yearInput = document.getElementById('carYear');
const modalTitle = addModal.querySelector('.modal-header h2');
const submitBtn = carForm.querySelector('.btn-submit');

// Елементи авторизації
const authBtn = document.getElementById('authBtn');
const loginModal = document.getElementById('loginModal');
const loginForm = document.getElementById('loginForm');
const loginSubmitBtn = document.getElementById('loginSubmitBtn');

// Керування темою (Темна / Денна)
const themeToggleBtn = document.getElementById('themeToggleBtn');
const metaThemeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggleBtn.textContent = '🌙';
    if (metaThemeColor) metaThemeColor.setAttribute('content', '#f8fafc');
  } else {
    document.documentElement.removeAttribute('data-theme');
    themeToggleBtn.textContent = '☀️';
    if (metaThemeColor) metaThemeColor.setAttribute('content', '#0f172a');
  }
}

// Завантажуємо збережену тему при старті
const savedTheme = localStorage.getItem('hw_theme') || 'dark';
applyTheme(savedTheme);

themeToggleBtn.onclick = () => {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const nextTheme = isLight ? 'dark' : 'light';
  localStorage.setItem('hw_theme', nextTheme);
  applyTheme(nextTheme);
};

// Керування мовою (UA / EN)
const langToggleBtn = document.getElementById('langToggleBtn');
let currentLang = localStorage.getItem('hw_lang') || 'uk';

const TRANSLATIONS = {
  uk: {
    addBtn: 'Додати',
    loginBtn: 'Вхід',
    logoutBtn: 'Вийти',
    totalLabel: 'Всього',
    syncLabel: 'Синхронізація...',
    offlineLabel: 'Офлайн',
    deletingLabel: 'Видалення...',
    searchPlaceholder: 'Пошук за назвою, кольором, серією або Toy #...',
    noPhoto: 'Без фото',
    noCode: 'Без коду',
    editBtn: 'Редагувати',
    footerDesc: 'Особистий каталог та облік колекції моделей Hot Wheels у масштабі 1:64.',
    footerNavTitle: 'Навігація',
    footerTop: 'На початок сторінки',
    footerAll: 'Уся колекція',
    footerRare: 'Рідкісні (TH / STH)',
    footerResourcesTitle: 'Ресурси',
    footerCopy: '© 2026 HW Garage. Усі права захищено. Hot Wheels® є зареєстрованою торговою маркою Mattel, Inc.',
    categories: {
      'all': 'Усі',
      'imposter': 'Imposter',
      'Рідкісні': 'Рідкісні',
      'Спорткар': 'Спорткар',
      'Гіперкар': 'Гіперкар',
      'JDM': 'JDM',
      'Ретро класика': 'Ретро класика',
      'SUV / Пікапи': 'SUV / Пікапи',
      'Електрокар': 'Електрокар',
      'Міські / Цивільні': 'Міські / Цивільні'
    }
  },
  en: {
    addBtn: 'Add',
    loginBtn: 'Log in',
    logoutBtn: 'Log out',
    totalLabel: 'Total',
    syncLabel: 'Syncing...',
    offlineLabel: 'Offline',
    deletingLabel: 'Deleting...',
    searchPlaceholder: 'Search by name, color, series, or Toy #...',
    noPhoto: 'No photo',
    noCode: 'No code',
    editBtn: 'Edit',
    footerDesc: 'Personal catalog and tracking of 1:64 scale Hot Wheels die-cast collection.',
    footerNavTitle: 'Navigation',
    footerTop: 'Back to top',
    footerAll: 'Full collection',
    footerRare: 'Rare (TH / STH)',
    footerResourcesTitle: 'Resources',
    footerCopy: '© 2026 HW Garage. All rights reserved. Hot Wheels® is a registered trademark of Mattel, Inc.',
    categories: {
      'all': 'All',
      'imposter': 'Imposter',
      'Рідкісні': 'Rare',
      'Спорткар': 'Sports Car',
      'Гіперкар': 'Hypercar',
      'JDM': 'JDM',
      'Ретро класика': 'Retro Classic',
      'SUV / Пікапи': 'SUV / Pickup',
      'Електрокар': 'Electric',
      'Міські / Цивільні': 'City / Street'
    }
  }
};

function t(key) {
  return TRANSLATIONS[currentLang][key] || TRANSLATIONS.uk[key] || key;
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('hw_lang', lang);
  if (langToggleBtn) {
    langToggleBtn.textContent = lang === 'uk' ? 'EN' : 'UA';
  }

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (TRANSLATIONS[lang][key]) el.textContent = TRANSLATIONS[lang][key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (TRANSLATIONS[lang][key]) el.placeholder = TRANSLATIONS[lang][key];
  });

  if (typeof isAdmin !== 'undefined' && authBtn) {
    authBtn.textContent = isAdmin ? t('logoutBtn') : t('loginBtn');
  }

  if (typeof renderCatalog === 'function') {
    renderCatalog();
  }
}

if (langToggleBtn) {
  langToggleBtn.onclick = () => {
    applyLanguage(currentLang === 'uk' ? 'en' : 'uk');
  };
}

window.selectCategoryFromFooter = function(category) {
  const chip = document.querySelector(`#filterChips .chip[data-filter="${category}"]`);
  if (chip) chip.click();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function setCurrentYear() {
  yearInput.value = new Date().getFullYear();
}
setCurrentYear();

// Перевірка та оновлення стану авторизації
function updateAuthUI(session) {
  isAdmin = Boolean(session);
  document.body.classList.toggle('is-admin', isAdmin);
  authBtn.textContent = isAdmin ? t('logoutBtn') : t('loginBtn');
}

async function initAuth() {
  const { data: { session } } = await db.auth.getSession();
  updateAuthUI(session);

  db.auth.onAuthStateChange((_event, newSession) => {
    updateAuthUI(newSession);
  });
}

authBtn.onclick = async () => {
  if (isAdmin) {
    await db.auth.signOut();
  } else {
    loginForm.reset();
    loginModal.classList.add('open');
  }
};

document.getElementById('closeLoginModalBtn').onclick = () => {
  loginModal.classList.remove('open');
};

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = 'Перевірка...';

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  const { error } = await db.auth.signInWithPassword({ email, password });

  loginSubmitBtn.disabled = false;
  loginSubmitBtn.textContent = 'Увійти';

  if (error) {
    alert('Невірний email або пароль');
    return;
  }

  loginModal.classList.remove('open');
});

// Завантаження актуального списку з сервера
async function loadCarsFromServer() {
  statsDisplay.textContent = 'Синхронізація...';
  const { data, error } = await db
    .from('cars')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Помилка завантаження:', error);
    statsDisplay.textContent = `Офлайн: ${cars.length}`;
    return;
  }

  cars = data.map(row => ({
    id: row.id,
    name: row.name,
    toyId: row.toy_id || '',
    series: row.series || '',
    year: row.year || '',
    color: row.color || '',
    category: row.category || 'imposter',
    photo: row.photo || ''
  }));

  localStorage.setItem('hw_collection', JSON.stringify(cars));
  renderCatalog();
}

// Стиснення фото перед відправкою
function compressImage(file, maxWidth = 500) {
  return new Promise((resolve) => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = maxWidth / img.width;
        canvas.width = maxWidth;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
    };
  });
}

// Оновлення лічильників на кнопках фільтрів
function updateFilterCounts() {
  const searchedCars = cars.filter(car =>
    car.name.toLowerCase().includes(searchQuery) ||
    (car.toyId && car.toyId.toLowerCase().includes(searchQuery)) ||
    (car.series && car.series.toLowerCase().includes(searchQuery)) ||
    (car.color && car.color.toLowerCase().includes(searchQuery))
  );

  document.querySelectorAll('#filterChips .chip').forEach(chip => {
    // Запам'ятовуємо оригінальну назву кнопки один раз
    if (!chip.dataset.label) {
      chip.dataset.label = chip.textContent.trim();
    }

    const filterValue = chip.dataset.filter;
    const label = TRANSLATIONS[currentLang].categories[filterValue] || filterValue;
    const count = filterValue === 'all'
      ? searchedCars.length
      : searchedCars.filter(c => c.category === filterValue).length;

    chip.innerHTML = `${label} <span class="chip-count">${count}</span>`;
  });
}

// Рендер карток
function renderCatalog() {
  updateFilterCounts();
  const filtered = cars.filter(car => {
    const matchesSearch = 
      car.name.toLowerCase().includes(searchQuery) ||
      (car.toyId && car.toyId.toLowerCase().includes(searchQuery)) ||
      (car.series && car.series.toLowerCase().includes(searchQuery)) ||
      (car.color && car.color.toLowerCase().includes(searchQuery));

    if (!matchesSearch) return false;
    if (currentFilter !== 'all') return car.category === currentFilter;
    return true;
  });

  statsDisplay.textContent = `${t('totalLabel')}: ${cars.length}`;
  grid.innerHTML = '';

  filtered.forEach(car => {
    const card = document.createElement('div');
    card.className = car.category === 'Рідкісні' ? 'car-card is-rare' : 'car-card';

    const catLabel = TRANSLATIONS[currentLang].categories[car.category] || car.category;
    const badgeHtml = car.category ? `<span class="car-badge">${catLabel}</span>` : '';
    const imgHtml = car.photo 
      ? `<img src="${car.photo}" class="car-img" alt="${car.name}">`
      : `<div class="car-img">${t('noPhoto')}</div>`;

    card.innerHTML = `
      ${badgeHtml}
      <button class="btn-delete" onclick="deleteCar(${car.id})">&times;</button>
      ${imgHtml}
      <div class="car-info">
        <div class="car-title">${car.name}</div>
        <div class="car-meta">${car.series || '—'} (${car.year})</div>
        <div class="car-footer">
          <span>${car.toyId ? '#' + car.toyId : t('noCode')}</span>
          <span>${car.color || '—'}</span>
        </div>
        <button type="button" class="btn-edit" onclick="editCar(${car.id})">${t('editBtn')}</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Видалення з сервера
const deleteModal = document.getElementById('deleteModal');
const deleteCarName = document.getElementById('deleteCarName');
let carIdToDelete = null;

window.deleteCar = function(id) {
  if (!isAdmin) return;
  const car = cars.find(c => c.id === id);
  if (!car) return;
  carIdToDelete = id;
  deleteCarName.textContent = car.name;
  deleteModal.classList.add('open');
};

function closeDeleteModal() {
  deleteModal.classList.remove('open');
  carIdToDelete = null;
}

document.getElementById('closeDeleteModalBtn').onclick = closeDeleteModal;
document.getElementById('cancelDeleteBtn').onclick = closeDeleteModal;

document.getElementById('confirmDeleteBtn').onclick = async () => {
  if (!isAdmin || carIdToDelete === null) return;
  const id = carIdToDelete;
  closeDeleteModal();
  statsDisplay.textContent = 'Видалення...';

  const { error } = await db.from('cars').delete().eq('id', id);
  if (error) {
    alert('Помилка видалення: ' + error.message);
    renderCatalog();
    return;
  }

  cars = cars.filter(c => c.id !== id);
  localStorage.setItem('hw_collection', JSON.stringify(cars));
  renderCatalog();
};

// Пошук та фільтри
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  renderCatalog();
});

filterChips.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentFilter = chip.dataset.filter;
  renderCatalog();
});

// Відкриття вікна додавання/редагування
document.getElementById('openModalBtn').onclick = () => {
  if (!isAdmin) return;
  editingCarId = null;
  carForm.reset();
  setCurrentYear();
  modalTitle.textContent = 'Нова модель';
  submitBtn.textContent = 'Зберегти в гараж';
  addModal.classList.add('open');
};

window.editCar = function(id) {
  if (!isAdmin) return;
  const car = cars.find(c => c.id === id);
  if (!car) return;

  editingCarId = id;
  carForm.reset();

  document.getElementById('carName').value = car.name;
  document.getElementById('carToyId').value = car.toyId || '';
  document.getElementById('carSeries').value = car.series || '';
  yearInput.value = car.year || new Date().getFullYear();
  document.getElementById('carColor').value = car.color || '';
  document.getElementById('carCategory').value = car.category || 'imposter';

  modalTitle.textContent = 'Редагувати модель';
  submitBtn.textContent = 'Зберегти зміни';
  addModal.classList.add('open');
};

document.getElementById('closeModalBtn').onclick = () => {
  editingCarId = null;
  addModal.classList.remove('open');
};

// Збереження (створення або оновлення на сервері)
carForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isAdmin) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Збереження...';

  const photoFile = document.getElementById('carPhoto').files[0];
  const compressedPhoto = await compressImage(photoFile);

  const payload = {
    name: document.getElementById('carName').value.trim(),
    toy_id: document.getElementById('carToyId').value.trim().toUpperCase(),
    series: document.getElementById('carSeries').value.trim(),
    year: yearInput.value || String(new Date().getFullYear()),
    color: document.getElementById('carColor').value.trim(),
    category: document.getElementById('carCategory').value
  };

  if (editingCarId !== null) {
    const existing = cars.find(c => c.id === editingCarId);
    payload.photo = compressedPhoto || (existing ? existing.photo : '');

    const { error } = await db
      .from('cars')
      .update(payload)
      .eq('id', editingCarId);

    if (error) {
      alert('Помилка оновлення: ' + error.message);
    }
  } else {
    payload.id = Date.now();
    payload.photo = compressedPhoto;

    const { error } = await db
      .from('cars')
      .insert([payload]);

    if (error) {
      alert('Помилка додавання: ' + error.message);
    }
  }

  submitBtn.disabled = false;
  carForm.reset();
  setCurrentYear();
  editingCarId = null;
  addModal.classList.remove('open');
  
  await loadCarsFromServer();
});

// Запуск
initAuth();
applyLanguage(currentLang);
renderCatalog();
loadCarsFromServer();