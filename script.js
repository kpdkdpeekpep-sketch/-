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
let activeFilter = 'all';

function render() {
  const query = search.value.toLowerCase().trim();
  const visible = wallpapers.filter(item =>
    (activeFilter === 'all' || item.category === activeFilter) &&
    item.name.toLowerCase().includes(query)
  );

  gallery.innerHTML = visible.map((item, index) => `
    <button class="card" data-index="${wallpapers.indexOf(item)}" aria-label="Открыть ${item.name}">
      <img src="${item.url}" alt="${item.name}" loading="lazy">
      <span class="card-info">
        <span class="card-title">${item.name}</span>
        <span class="card-type">${item.category}</span>
      </span>
    </button>
  `).join('') || '<p style="grid-column:1/-1;text-align:center;color:#999">Ничего не найдено</p>';
}

function openWallpaper(item) {
  preview.src = item.url;
  download.href = item.url;
  viewer.showModal();
}

gallery.addEventListener('click', event => {
  const card = event.target.closest('.card');
  if (card) openWallpaper(wallpapers[Number(card.dataset.index)]);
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

document.querySelector('#upload').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  wallpapers.unshift({ name: file.name.replace(/\.[^.]+$/, ''), category: 'gradient', url });
  activeFilter = 'all';
  document.querySelector('.nav-btn.active')?.classList.remove('active');
  document.querySelector('[data-filter="all"]').classList.add('active');
  search.value = '';
  render();
  openWallpaper(wallpapers[0]);
  event.target.value = '';
});

render();
