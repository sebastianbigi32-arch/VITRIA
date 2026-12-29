const categorías = [
 { id: 'supermercados', Nombre: 'Supermercados', icono: '🛒' },
  { id: 'ferreterias', Nombre: 'Ferreterías', icono: '🔧' },
  { id: 'indumentaria', Nombre: 'Indumentaria', icono: '👕' },
  { id: 'tecnología', Nombre: 'Tecnología', icono: '💻' },
  { id: 'hogar', Nombre: 'Hogar', icono: '🏠' },
  { id: 'gastronomía', Nombre: 'Gastronomía', icono: '🍴' }
];

const productos = [
 { id: 1, Título: 'Parrilla a carbón', Categoría: 'hogar', Tienda: 'Ferretería Central', descuento: '-20%', precio: '$ 89.990', viejo precio: '112.990 $', emoji: '🍖' },
  { id: 2, Título: 'Zapatillas deportivas', Categoría: 'indumentaria', Tienda: 'Urban Sport', descuento: '-30%', precio: '69.990 $', viejo precio: '99.990 $', emoji: '👟' },
  { id: 3, Título: '650W Hammer Drill', Categoría: 'ferreterias', Tienda: 'La Esquina', descuento: '-15%', precio: '54.500 $', viejo precio: '64.000 $', emoji: '🛠️' },
  { id: 4, Título: 'Auriculares Bluetooth', Categoría: 'tecnología', Tienda: 'Tecno Villegas', descuento: '-25%', precio: '32.990 $', viejo precio: '43.990 $', emoji: '🎧' }
];

const Tiendas = [
 { Nombre: 'La Esquina', desc: 'Almacén y Perfumería', Valoración: '4.8 (124)', icono: '🏪' },
  { Nombre: 'Ferretería Central', desc: 'Herramientas y Hogar', Valoración: '4.7 (89)', icono: '🔧' },
  { Nombre: 'Urban Sport', desc: 'Indumentaria y Calzado', Valoración: '4.9 (210)', icono: '👟' }
];

Vuelo favoritos = JSON.parse(localStorage.getItem('vitria_favs') || '[]');
Vuelo activeCategory = 'todos';

// Render Categorías
función renderCategories() {
  const cuadrícula = documento.getElementById('categoriesGrid');
  grid.innerHTML = categories.map(gato => `
 <div class="category-card ${activeCategory === cat.id ? 'active' : ''}" onclick="filterCategory('${cat.id}')">
 <span class="category-icon">${cat.icon}</span>
 <span class="category-name">${cat.name}</span>
 </div>
 `).join('');
}

// Render Ofertas / Productos
función renderProducts(query = '') {
  const cuadrícula = documento.getElementById('productsGrid');
  const q = query.trim().toLowerCase();

  const filtered = products.filter(p => {
    const matchCat = activeCategory === 'todos' || p.categoría === activaCategoría; const matchSearch = !q || p.title.toLowerCase().includes(q) || p.store.toLowerCase().includes(q);
    Regreso matchCat && matchSearch;
  });

  si (!filtered.length) {
    grid.innerHTML = `<p style="color:var(--text-muted); grid-column:1/-1;" >No se encontraron ofertas para tu búsqueda.</p>`;
    Regreso;
 }

grid.innerHTML = filtered.map(p => {
    const isFav = favorites.includes(p.id);
    Regreso `
 <div class="product-card">
 <div class="product-top">
 <span class="discount-badge">${p.discount}</span>
 <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav(${p.id})" title="Favorito"> ${isFav ? '❤️' : '♡'} </botón>
 </div>
 <div class="product-emoji">${p.emoji}</div>
 <div class="product-title">${p.title}</div>
 <div class="product-store">${p.store}</div>
 <div class="price-row">
 <span class="price-now">${p.price}</span>
 <span class="price-old">${p.oldPrice}</span>
 </div>
 </div>
 `;
  }).join('');
}

// Render Comercios
function renderStores() {
  const grid = document.getElementById('storesGrid');
  grid.innerHTML = stores.map(s => `
    <div class="store-card">
      <div class="store-avatar">${s.icon}</div>
      <div class="store-info">
        <h4>${s.name}</h4>
        <p>${s.desc}</p>
        <span class="store-rating">★★★★★ ${s.rating}</span>
      </div>
    </div>
  `).join('');
}

function filterCategory(catId) {
  activeCategory = activeCategory === catId ? 'todos' : catId;
  renderCategories();
  renderProducts(document.getElementById('searchInput').value || document.getElementById('mobileSearchInput').value);
}

function resetFilters(e) {
  if (e) e.preventDefault();
  activeCategory = 'todos';
  document.getElementById('searchInput').value = '';
  document.getElementById('mobileSearchInput').value = '';
  renderCategories();
  renderProducts('');
}

function toggleFav(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(f => f !== id);
  } else {
    favorites.push(id);
  }
  localStorage.setItem('vitria_favs', JSON.stringify(favorites));
  renderProducts(document.getElementById('searchInput').value || document.getElementById('mobileSearchInput').value);
}

// Buscadores
['searchInput', 'mobileSearchInput'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', e => renderProducts(e.target.value));
});

// Modo Claro / Oscuro
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('vitria_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('vitria_theme', next);
  themeToggle.textContent = next === 'dark' ? '☀️' : '🌙';
});

// Temas de color (Verde, Azul, Violeta, Naranja)
const accents = ['green', 'blue', 'violet', 'orange'];
const savedAccent = localStorage.getItem('vitria_accent') || 'green';
document.documentElement.setAttribute('data-accent', savedAccent);

document.querySelectorAll('.swatch').forEach(btn => {
  btn.classList.toggle('active', btn.dataset.accent === savedAccent);
  btn.addEventListener('click', () => {
    const acc = btn.dataset.accent;
    document.documentElement.setAttribute('data-accent', acc);
    localStorage.setItem('vitria_accent', acc);
    document.querySelectorAll('.swatch').forEach(b => b.classList.toggle('active', b === btn));
  });
});

// Botón "Temas" en celular (rota los 4 colores)
const moreThemesBtn = document.getElementById('moreThemesBtn');
if (moreThemesBtn) {
  moreThemesBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-accent');
    const next = accents[(accents.indexOf(current) + 1) % accents.length];
    document.documentElement.setAttribute('data-accent', next);
    localStorage.setItem('vitria_accent', next);
  });
}

// Registrar Service Worker (PWA)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Inicializar
renderCategories();
renderProducts();
renderStores();