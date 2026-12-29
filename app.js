const STORAGE_KEYS = {
  posts: 'vitria_posts_v2',
  favs: 'vitria_favs_v2',
  likes: 'vitria_likes_v2',
  comments: 'vitria_comments_v2',
  role: 'vitria_role_v2',
  city: 'vitria_city_v2',
  theme: 'vitria_theme_v2',
  sidebarCollapsed: 'vitria_sidebar_collapsed_v2'
};

const CATEGORIES = [
  { id: 'supermercados', name: 'Supermercados', icon: '🛒' },
  { id: 'ferreterias', name: 'Ferreterías', icon: '🔧' },
  { id: 'indumentaria', name: 'Indumentaria', icon: '👕' },
  { id: 'tecnologia', name: 'Tecnología', icon: '💻' },
  { id: 'hogar', name: 'Hogar', icon: '🏠' },
  { id: 'gastronomia', name: 'Gastronomía', icon: '🍴' }
];

const PROMOS = [
  {
    id: 'p1',
    badge: '-20%',
    title: 'Parrilla a carbón',
    store: 'Ferretería Central',
    price: '$ 89.990',
    image: 'icon-512.png'
  },
  {
    id: 'p2',
    badge: '-30%',
    title: 'Zapatillas deportivas',
    store: 'Urban Sport',
    price: '$ 69.990',
    image: 'icon-512.png'
  },
  {
    id: 'p3',
    badge: '-25%',
    title: 'Auriculares Bluetooth',
    store: 'Tecno Villegas',
    price: '$ 32.990',
    image: 'icon-512.png'
  }
];

const DEFAULT_POSTS = [
  {
    id: 'post-1',
    business: 'La Esquina',
    category: 'supermercados',
    location: 'Centro · General Villegas',
    caption: 'Almacén, perfumería y reposición diaria de frescos. Pasá a retirar o consultá promos del día.',
    avatar: 'icon-192.png',
    cover: 'icon-512.png',
    oldPrice: '$ 112.990',
    price: '$ 89.990',
    discount: '-20%',
    rating: '4.8 (124)'
  },
  {
    id: 'post-2',
    business: 'Urban Sport',
    category: 'indumentaria',
    location: 'Av. San Martín · General Villegas',
    caption: 'Nueva tanda de calzado urbano y deportivo con financiación local. Probate el talle en el local.',
    avatar: 'icon-192.png',
    cover: 'icon-512.png',
    oldPrice: '$ 99.990',
    price: '$ 69.990',
    discount: '-30%',
    rating: '4.9 (210)'
  },
  {
    id: 'post-3',
    business: 'Ferretería Central',
    category: 'ferreterias',
    location: 'Zona Norte · General Villegas',
    caption: 'Herramientas eléctricas, insumos de obra y asesoramiento directo para vecinos y contratistas.',
    avatar: 'icon-192.png',
    cover: 'icon-512.png',
    oldPrice: '$ 64.000',
    price: '$ 54.500',
    discount: '-15%',
    rating: '4.7 (89)'
  }
];

let state = {
  section: 'inicio',
  category: 'todos',
  query: '',
  role: localStorage.getItem(STORAGE_KEYS.role) || 'Visitante',
  city: localStorage.getItem(STORAGE_KEYS.city) || 'General Villegas',
  posts: loadJSON(STORAGE_KEYS.posts, DEFAULT_POSTS),
  favs: loadJSON(STORAGE_KEYS.favs, []),
  likes: loadJSON(STORAGE_KEYS.likes, []),
  comments: loadJSON(STORAGE_KEYS.comments, {
    'post-1': [{ author: 'Vecino de Villegas', text: 'Muy buena atención y precios claros.' }]
  })
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function fileToDataURL(file) {
  return new Promise((resolve) => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function escapeHTML(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* NAVEGACIÓN */
function setSection(sectionName) {
  state.section = sectionName;

  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `view-${sectionName}`);
  });

  document.querySelectorAll('.side-link, .bottom-nav .nav-item').forEach((btn) => {
    if (btn.dataset.section) {
      btn.classList.toggle('active', btn.dataset.section === sectionName);
    }
  });

  if (sectionName === 'favoritos') renderFavorites();
  if (sectionName === 'cuenta') renderAccount();
  if (sectionName === 'comercios') renderStores();
  if (sectionName === 'ofertas') renderOffers();
  if (sectionName === 'categorias') renderCategoriesView();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
  state.category = 'todos';
  state.query = '';
  const s1 = document.getElementById('searchInput');
  const s2 = document.getElementById('mobileSearchInput');
  if (s1) s1.value = '';
  if (s2) s2.value = '';
  setSection('inicio');
  renderAll();
}

/* RENDERIZADOS */
function renderSkeletons() {
  const carousel = document.getElementById('promoCarousel');
  const feed = document.getElementById('feedStream');
  if (carousel) {
    carousel.innerHTML = [1, 2].map(() => `<div class="promo-slide skeleton" style="height:250px;"></div>`).join('');
  }
  if (feed) {
    feed.innerHTML = [1, 2].map(() => `<div class="post-card skeleton" style="height:360px;"></div>`).join('');
  }
}

function renderPromos() {
  const el = document.getElementById('promoCarousel');
  if (!el) return;
  el.innerHTML = PROMOS.map((p) => `
    <article class="promo-slide">
      <div class="promo-media">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}">
        <span class="promo-badge">${escapeHTML(p.badge)}</span>
      </div>
      <div class="promo-body">
        <div>
          <h3>${escapeHTML(p.title)}</h3>
          <p>${escapeHTML(p.store)}</p>
        </div>
        <span class="promo-price">${escapeHTML(p.price)}</span>
      </div>
    </article>
  `).join('');
}

function renderCategoriesGrid(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  el.innerHTML = CATEGORIES.map((cat) => `
    <button class="category-card ${state.category === cat.id ? 'active' : ''}" type="button" data-cat="${cat.id}">
      <span class="category-icon">${cat.icon}</span>
      <span class="category-name">${cat.name}</span>
    </button>
  `).join('');

  el.querySelectorAll('.category-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const clicked = btn.dataset.cat;
      state.category = state.category === clicked ? 'todos' : clicked;
      renderCategoriesGrid('categoriesGrid');
      renderCategoriesGrid('allCategoriesGrid');
      renderFeed('feedStream');
      renderFeed('categoryFilteredFeed');
    });
  });
}

function getFilteredPosts() {
  const q = state.query.trim().toLowerCase();
  return state.posts.filter((post) => {
    const matchCat = state.category === 'todos' || post.category === state.category;
    const matchQ = !q ||
      post.business.toLowerCase().includes(q) ||
      post.caption.toLowerCase().includes(q) ||
      post.location.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
}

function renderPostCard(post) {
  const isFav = state.favs.includes(post.id);
  const isLiked = state.likes.includes(post.id);
  const postComments = state.comments[post.id] || [];

  return `
    <article class="post-card" data-post-id="${escapeHTML(post.id)}">
      <div class="post-header">
        <div class="post-author">
          <img src="${escapeHTML(post.avatar || 'icon-192.png')}" alt="${escapeHTML(post.business)}" class="post-avatar">
          <div>
            <h3>${escapeHTML(post.business)}</h3>
            <p class="post-meta">${escapeHTML(post.location || state.city)}</p>
          </div>
        </div>
        <span class="post-meta">${escapeHTML(post.category)}</span>
      </div>

      <img src="${escapeHTML(post.cover || 'icon-512.png')}" alt="Publicación de ${escapeHTML(post.business)}" class="post-cover">

      <div class="post-actions">
        <div class="post-actions-left">
          <button class="action-chip ${isLiked ? 'active' : ''}" type="button" data-action="like" data-id="${escapeHTML(post.id)}">
            ${isLiked ? '♥' : '♡'} <span>Me gusta</span>
          </button>
          <span class="post-meta">💬 ${postComments.length}</span>
        </div>
        <button class="action-chip ${isFav ? 'active' : ''}" type="button" data-action="fav" data-id="${escapeHTML(post.id)}">
          ${isFav ? '★ Guardado' : '☆ Guardar'}
        </button>
      </div>

      <p class="post-caption">
        <strong>${escapeHTML(post.business)}</strong> ${escapeHTML(post.caption)}
      </p>

      <div class="post-comments">
        ${postComments.map((c) => `
          <p class="comment-line"><strong>${escapeHTML(c.author)}:</strong> ${escapeHTML(c.text)}</p>
        `).join('')}
        <form class="comment-form" data-comment-id="${escapeHTML(post.id)}">
          <input type="text" maxlength="160" placeholder="Escribí un comentario..." required>
          <button type="submit" class="ghost-btn">Enviar</button>
        </form>
      </div>
    </article>
  `;
}

function bindFeedInteractions(container) {
  if (!container) return;

  container.querySelectorAll('[data-action="like"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      state.likes = state.likes.includes(id)
        ? state.likes.filter((x) => x !== id)
        : [...state.likes, id];
      saveJSON(STORAGE_KEYS.likes, state.likes);
      renderAll();
    });
  });

  container.querySelectorAll('[data-action="fav"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      state.favs = state.favs.includes(id)
        ? state.favs.filter((x) => x !== id)
        : [...state.favs, id];
      saveJSON(STORAGE_KEYS.favs, state.favs);
      renderAll();
    });
  });

  container.querySelectorAll('.comment-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = form.dataset.commentId;
      const input = form.querySelector('input');
      const text = input.value.trim();
      if (!text) return;

      const current = state.comments[id] || [];
      state.comments[id] = [...current, { author: state.role, text }];
      saveJSON(STORAGE_KEYS.comments, state.comments);
      input.value = '';
      renderAll();
    });
  });
}

function renderFeed(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const items = getFilteredPosts();
  if (!items.length) {
    el.innerHTML = `<div class="account-card"><p class="post-meta">No hay publicaciones que coincidan con el filtro actual.</p></div>`;
    return;
  }
  el.innerHTML = items.map(renderPostCard).join('');
  bindFeedInteractions(el);
}

function renderOffers() {
  const el = document.getElementById('offersGrid');
  if (!el) return;
  el.innerHTML = PROMOS.map((p) => `
    <article class="offer-card">
      <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}">
      <span class="promo-badge" style="position:static;display:inline-block;margin-bottom:8px;">${escapeHTML(p.badge)}</span>
      <h3>${escapeHTML(p.title)}</h3>
      <p class="post-meta">${escapeHTML(p.store)}</p>
      <p class="promo-price" style="margin-top:8px;">${escapeHTML(p.price)}</p>
    </article>
  `).join('');
}

function renderStores() {
  const el = document.getElementById('storesGrid');
  if (!el) return;
  el.innerHTML = state.posts.map((s) => `
    <article class="store-card">
      <img src="${escapeHTML(s.avatar || 'icon-192.png')}" alt="${escapeHTML(s.business)}">
      <div>
        <h3>${escapeHTML(s.business)}</h3>
        <p class="post-meta">${escapeHTML(s.location || state.city)}</p>
        <p class="post-meta">${escapeHTML(s.rating || 'Nuevo en VITRIA')}</p>
      </div>
    </article>
  `).join('');
}

function renderFavorites() {
  const el = document.getElementById('favoritesList');
  if (!el) return;
  const favPosts = state.posts.filter((p) => state.favs.includes(p.id));
  if (!favPosts.length) {
    el.innerHTML = `<div class="account-card"><h3>Todavía no guardaste favoritos</h3><p class="post-meta">Tocá "Guardar" en cualquier publicación del feed para tenerla acá.</p></div>`;
    return;
  }
  el.innerHTML = favPosts.map(renderPostCard).join('');
  bindFeedInteractions(el);
}

function renderCategoriesView() {
  renderCategoriesGrid('allCategoriesGrid');
  renderFeed('categoryFilteredFeed');
}

function renderAccount() {
  const el = document.getElementById('accountCard');
  if (!el) return;
  const roles = ['Visitante', 'Perfil personal', 'Emprendedor / Negocio'];

  el.innerHTML = `
    <h2 style="margin-bottom:6px;">Mi cuenta y modo de uso</h2>
    <p class="post-meta" style="margin-bottom:16px;">Elegí cómo querés usar VITRIA en este dispositivo.</p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;">
      ${roles.map((r) => `
        <button type="button" class="${state.role === r ? 'primary-btn' : 'ghost-btn'}" data-role="${r}">${r}</button>
      `).join('')}
    </div>
    <p class="post-meta" style="margin-bottom:14px;">
      Nota: las publicaciones, favoritos y comentarios se guardan de forma local en este navegador. El acceso multi-dispositivo con base de datos está en desarrollo.
    </p>
    <button type="button" class="primary-btn" id="accountPublishBtn">Publicar emprendimiento</button>
  `;

  el.querySelectorAll('[data-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.role = btn.dataset.role;
      localStorage.setItem(STORAGE_KEYS.role, state.role);
      updateModeLabels();
      renderAccount();
    });
  });

  document.getElementById('accountPublishBtn')?.addEventListener('click', openPublishModal);
}

function updateModeLabels() {
  const label = document.getElementById('sidebarModeLabel');
  if (label) label.textContent = `Modo: ${state.role}`;
  const cityLabel = document.getElementById('cityName');
  if (cityLabel) cityLabel.textContent = state.city;
}

function renderAll() {
  updateModeLabels();
  renderPromos();
  renderCategoriesGrid('categoriesGrid');
  renderFeed('feedStream');
  renderOffers();
  renderStores();
}

/* MODALES */
function openInfoModal(title, message) {
  document.getElementById('infoModalTitle').textContent = title;
  document.getElementById('infoModalBody').innerHTML = `<p>${escapeHTML(message)}</p>`;
  document.getElementById('infoModal').hidden = false;
}

function closeInfoModal() {
  document.getElementById('infoModal').hidden = true;
}

function openPublishModal() {
  document.getElementById('publishModal').hidden = false;
}

function closePublishModal() {
  document.getElementById('publishModal').hidden = true;
}

/* EVENTOS */
function bindEvents() {
  document.getElementById('brandHomeBtn')?.addEventListener('click', goHome);

  const layout = document.getElementById('appLayout');
  const savedCollapsed = localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === '1';
  if (savedCollapsed && layout) layout.classList.add('sidebar-collapsed');

  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    if (!layout) return;
    const collapsed = layout.classList.toggle('sidebar-collapsed');
    localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, collapsed ? '1' : '0');
  });

  document.querySelectorAll('.side-link[data-section], .bottom-nav .nav-item[data-section]').forEach((btn) => {
    btn.addEventListener('click', () => setSection(btn.dataset.section));
  });

  document.getElementById('favTopBtn')?.addEventListener('click', () => setSection('favoritos'));
  document.getElementById('heroExploreBtn')?.addEventListener('click', () => {
    setSection('inicio');
    document.getElementById('feedSection')?.scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('clearCategoryBtn')?.addEventListener('click', () => {
    state.category = 'todos';
    renderAll();
  });

  ['publishTopBtn', 'sidebarPublishBtn', 'heroPublishBtn', 'openPublishFromFeedBtn', 'mobilePublishBtn'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', openPublishModal);
  });

  document.getElementById('closePublishModal')?.addEventListener('click', closePublishModal);
  document.getElementById('cancelPublishBtn')?.addEventListener('click', closePublishModal);

  document.getElementById('closeInfoModal')?.addEventListener('click', closeInfoModal);
  document.getElementById('okInfoModal')?.addEventListener('click', closeInfoModal);

  document.getElementById('notifBtn')?.addEventListener('click', () => {
    openInfoModal(
      'Notificaciones en desarrollo',
      'Este apartado todavía no está listo para enviar avisos en tiempo real. Cuando conectemos el servidor de VITRIA vas a recibir alertas de comercios y promociones.'
    );
  });

  document.getElementById('cityBtn')?.addEventListener('click', () => {
    openInfoModal(
      'Ubicación activa: General Villegas',
      'Por ahora VITRIA está enfocada en General Villegas y la región. La selección dinámica de otras ciudades del país todavía está en desarrollo.'
    );
  });

  const captionEl = document.getElementById('pubCaption');
  const charCountEl = document.getElementById('charCount');
  captionEl?.addEventListener('input', () => {
    if (charCountEl) charCountEl.textContent = String(captionEl.value.length);
  });

  document.getElementById('publishForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const business = document.getElementById('pubBusiness').value.trim();
    const category = document.getElementById('pubCategory').value;
    const location = document.getElementById('pubLocation').value.trim() || state.city;
    const caption = document.getElementById('pubCaption').value.trim();
    const avatarFile = document.getElementById('pubAvatarFile').files[0];
    const coverFile = document.getElementById('pubCoverFile').files[0];

    if (!business || !caption) return;

    const avatar = (await fileToDataURL(avatarFile)) || 'icon-192.png';
    const cover = (await fileToDataURL(coverFile)) || 'icon-512.png';

    const newPost = {
      id: `post-${Date.now()}`,
      business,
      category,
      location,
      caption,
      avatar,
      cover,
      rating: 'Nuevo en VITRIA'
    };

    state.posts = [newPost, ...state.posts];
    saveJSON(STORAGE_KEYS.posts, state.posts);

    e.target.reset();
    if (charCountEl) charCountEl.textContent = '0';
    closePublishModal();
    setSection('inicio');
    renderAll();
  });

  ['searchInput', 'mobileSearchInput'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', (e) => {
      state.query = e.target.value;
      renderFeed('feedStream');
    });
  });

  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (themeToggle) themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

  themeToggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
    themeToggle.textContent = next === 'dark' ? '☀️' : '🌙';
  });
}

/* PWA */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

/* ARRANQUE */
renderSkeletons();
bindEvents();
setTimeout(renderAll, 220);