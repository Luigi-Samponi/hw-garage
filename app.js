// Реєстрація Service Worker для PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(err => console.error('SW error:', err));
  });
}

// Стан додатку
let cars = JSON.parse(localStorage.getItem('hw_collection')) || [
  {
    id: 1,
    name: "'71 Datsun 510",
    toyId: "HKG43",
    series: "HW J-Imports",
    year: "2024",
    color: "Білий / Червоний",
    category: "JDM / Тюнінг",
    photo: ""
  }
];

let currentFilter = 'all';
let searchQuery = '';
let editingCarId = null; // ID моделі, яку зараз редагуємо (null — якщо додаємо нову)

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

// Встановлення поточного року за замовчуванням
function setCurrentYear() {
  yearInput.value = new Date().getFullYear();
}
setCurrentYear();

// Функція стиснення фото перед збереженням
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

// Рендер карток
function renderCatalog() {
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

  statsDisplay.textContent = `Всього: ${cars.length}`;
  grid.innerHTML = '';

  filtered.forEach(car => {
    const card = document.createElement('div');
    card.className = 'car-card';

    const badgeHtml = car.category ? `<span class="car-badge">${car.category}</span>` : '';
    const imgHtml = car.photo 
      ? `<img src="${car.photo}" class="car-img" alt="${car.name}">`
      : `<div class="car-img">Без фото</div>`;

    card.innerHTML = `
      ${badgeHtml}
      <button class="btn-delete" onclick="deleteCar(${car.id})">&times;</button>
      ${imgHtml}
      <div class="car-info">
        <div class="car-title">${car.name}</div>
        <div class="car-meta">${car.series || '—'} (${car.year})</div>
        <div class="car-footer">
          <span>${car.toyId ? '#' + car.toyId : 'Без коду'}</span>
          <span>${car.color || '—'}</span>
        </div>
        <button type="button" class="btn-edit" onclick="editCar(${car.id})">Редагувати</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Збереження в localStorage
function saveData() {
  localStorage.setItem('hw_collection', JSON.stringify(cars));
  renderCatalog();
}

// Логіка модального вікна видалення
const deleteModal = document.getElementById('deleteModal');
const deleteCarName = document.getElementById('deleteCarName');
let carIdToDelete = null;

window.deleteCar = function(id) {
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

document.getElementById('confirmDeleteBtn').onclick = () => {
  if (carIdToDelete !== null) {
    cars = cars.filter(c => c.id !== carIdToDelete);
    saveData();
  }
  closeDeleteModal();
};

// Події пошуку та фільтрів
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  renderCatalog();
});

filterChips.addEventListener('click', (e) => {
  if (!e.target.classList.contains('chip')) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  e.target.classList.add('active');
  currentFilter = e.target.dataset.filter;
  renderCatalog();
});

// Відкриття вікна для НОВОЇ моделі
document.getElementById('openModalBtn').onclick = () => {
  editingCarId = null;
  carForm.reset();
  setCurrentYear();
  modalTitle.textContent = 'Нова модель';
  submitBtn.textContent = 'Зберегти в гараж';
  addModal.classList.add('open');
};

// Відкриття вікна для РЕДАГУВАННЯ існуючої моделі
window.editCar = function(id) {
  const car = cars.find(c => c.id === id);
  if (!car) return;

  editingCarId = id;
  carForm.reset(); // Скидаємо file input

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

// Закриття модального вікна
document.getElementById('closeModalBtn').onclick = () => {
  editingCarId = null;
  addModal.classList.remove('open');
};

// Збереження (створення або оновлення)
carForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const photoFile = document.getElementById('carPhoto').files[0];
  const compressedPhoto = await compressImage(photoFile);

  const carData = {
    name: document.getElementById('carName').value.trim(),
    toyId: document.getElementById('carToyId').value.trim().toUpperCase(),
    series: document.getElementById('carSeries').value.trim(),
    year: yearInput.value || new Date().getFullYear(),
    color: document.getElementById('carColor').value.trim(),
    category: document.getElementById('carCategory').value
  };

  if (editingCarId !== null) {
    // Оновлюємо існуючий запис
    const index = cars.findIndex(c => c.id === editingCarId);
    if (index !== -1) {
      cars[index] = {
        ...cars[index],
        ...carData,
        // Якщо вибрано нове фото — замінюємо, якщо ні — залишаємо старе
        photo: compressedPhoto || cars[index].photo
      };
    }
  } else {
    // Створюємо новий запис
    cars.unshift({
      id: Date.now(),
      ...carData,
      photo: compressedPhoto
    });
  }

  saveData();
  carForm.reset();
  setCurrentYear();
  editingCarId = null;
  addModal.classList.remove('open');
});

// Перший запуск
renderCatalog();