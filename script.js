const wallpapers = [
  { name: 'Горное озеро', category: 'nature', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Туманные вершины', category: 'nature', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Лесная дорога', category: 'nature', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Галактика', category: 'space', url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Планета Земля', category: 'space', url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Космическая туманность', category: 'space', url: 'https://images.unsplash.com/photo-1465101162946-4377e57745c3?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Фиолетовый закат', category: 'gradient', url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Синие оттенки', category: 'gradient', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Пустынный рассвет', category: 'nature', url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1200&q=85' }
];

const gallery = document.querySelector('#gallery');
const search = document.querySelector('#search');
const viewer = document.querySelector('#viewer');
const preview = document.querySelector('#preview');
const download = document.querySelector('#download');
const deletePhoto = document.querySelector('#delete-photo');
const STORAGE_KEY = 'wallpaper-gallery-my-photos';
let activeFilter = 'all';
let currentItem = null;

function readSavedPhotos() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}

function savePhotos() {
  const photos = wallpapers.filter(item => item.mine);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  } catch {
    alert('Фото слишком большое для сохранения в браузере.');
  }
}

readSavedPhotos().reverse().forEach(photo => wallpapers.unshift(photo));

function render() {
  const query = search.value.toLowerCase().trim();
  const visible = wallpapers.filter(item =>
    (activeFilter === 'all' || item.category === activeFilter) &&
    item.name.toLowerCase().includes(query)
  );

  gallery.innerHTML = visible.map(item => `
    <button class="card" data-id="${item.id || ''}" aria-label="Открыть ${item.name}">
      <img src="${item.url}" alt="${item.name}" loading="lazy">
      ${item.mine ? '<span class="saved-badge">Сохранено</span>' : ''}
      <span class="card-info">
        <span class="card-title">${item.name}</span>
        <span class="card-type">${item.category === 'mine' ? 'моё фото' : item.category}</span>
      </span>
    </button>
  `).join('') || '<p class="empty-state">Ничего не найдено</p>';
}

function openWallpaper(item) {
  currentItem = item;
  preview.src = item.url;
  download.href = item.url;
  download.download = item.name.replace(/[^a-zа-яё0-9_-]/gi, '-') + '.jpg';
  deletePhoto.hidden = !item.mine;
  viewer.showModal();
}

gallery.addEventListener('click', event => {
  const card = event.target.closest('.card');
  if (!card) return;
  const item = card.dataset.id
    ? wallpapers.find(photo => photo.id === card.dataset.id)
    : wallpapers.find(photo => photo.url === card.querySelector('img').src);
  if (item) openWallpaper(item);
});

document.querySelectorAll('.nav-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.nav-btn.active')?.classList.remove('active');
    button.classList.add('active');
    activeFilter = button.dataset.filter;
    render();
  });
});

search.addEventListener('input', render);
document.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });

deletePhoto.addEventListener('click', () => {
  if (!currentItem?.mine) return;
  if (!confirm('Удалить это фото из сохранённых?')) return;
  const index = wallpapers.indexOf(currentItem);
  if (index >= 0) wallpapers.splice(index, 1);
  savePhotos();
  viewer.close();
  render();
});

document.querySelector('#upload').addEventListener('change', async event => {
  const files = [...event.target.files].filter(file => file.type.startsWith('image/'));
  if (!files.length) return;

  for (const file of files) {
    if (file.size > 3 * 1024 * 1024) {
      alert(`Файл «${file.name}» больше 3 МБ и не будет сохранён.`);
      continue;
    }
    const url = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    wallpapers.unshift({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
      name: file.name.replace(/\.[^.]+$/, ''),
      category: 'mine',
      mine: true,
      url
    });
  }

  activeFilter = 'all';
  document.querySelector('.nav-btn.active')?.classList.remove('active');
  document.querySelector('[data-filter="all"].nav-btn').classList.add('active');
  search.value = '';
  savePhotos();
  render();
  if (files.length) openWallpaper(wallpapers[0]);
  event.target.value = '';
});

render();
