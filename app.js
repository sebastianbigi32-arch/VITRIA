const categorias = [
  { id: "Todas", nombre: "Todas", emoji: "✨" },
  { id: "Supermercados", nombre: "Supermercados", emoji: "🛒" },
  { id: "Ferreterías", nombre: "Ferreterías", emoji: "🔧" },
  { id: "Indumentaria", nombre: "Indumentaria", emoji: "👕" },
  { id: "Tecnología", nombre: "Tecnología", emoji: "💻" },
  { id: "Hogar", nombre: "Hogar", emoji: "🏠" },
  { id: "Gastronomía", nombre: "Gastronomía", emoji: "🍽️" },
  { id: "Servicios", nombre: "Servicios", emoji: "🛠️" }
];

// Datos de ejemplo para el prototipo
const productos = [
  {
    id: 1,
    nombre: "Parrilla a carbón",
    comercio: "Ferretería El Oeste",
    categoria: "Hogar",
    localidad: "General Villegas",
    precio: "$89.990",
    precioViejo: "$112.990",
    descuento: "-20%",
    oferta: true,
    whatsapp: "5493388000001"
  },
  {
    id: 2,
    nombre: "Zapatillas deportivas",
    comercio: "Tienda Centro",
    categoria: "Indumentaria",
    localidad: "General Villegas",
    precio: "$69.990",
    precioViejo: "$99.990",
    descuento: "-30%",
    oferta: true,
    whatsapp: "5493388000002"
  },
  {
    id: 3,
    nombre: "Taladro Percutor 650W",
    comercio: "Ferretería El Oeste",
    categoria: "Ferreterías",
    localidad: "General Villegas",
    precio: "$89.500",
    oferta: false,
    whatsapp: "5493388000001"
  },
  {
    id: 4,
    nombre: "Pizza Muzzarella Grande",
    comercio: "La Esquina",
    categoria: "Gastronomía",
    localidad: "General Villegas",
    precio: "$12.500",
    oferta: false,
    whatsapp: "5493388000003"
  },
  {
    id: 5,
    nombre: "Auriculares Bluetooth",
    comercio: "Tecno Villegas",
    categoria: "Tecnología",
    localidad: "General Villegas",
    precio: "$28.900",
    precioViejo: "$35.000",
    descuento: "-17%",
    oferta: true,
    whatsapp: "5493388000004"
  },
  {
    id: 6,
    nombre: "Combo Despensa Familiar",
    comercio: "Almacén Don José",
    categoria: "Supermercados",
    localidad: "Banderaló",
    precio: "$21.000",
    oferta: false,
    whatsapp: "5493388000006"
  },
  {
    id: 7,
    nombre: "Silla de Madera Maciza",
    comercio: "Mueblería del Parque",
    categoria: "Hogar",
    localidad: "América",
    precio: "$45.000",
    oferta: false,
    whatsapp: "5493388000005"
  },
  {
    id: 8,
    nombre: "Mantenimiento de Aires",
    comercio: "Servicios Clima Regional",
    categoria: "Servicios",
    localidad: "Cañada Seca",
    precio: "Consultar",
    oferta: false,
    whatsapp: "5493388000008"
  }
];

let categoriaActiva = "Todas";
let seccionActiva = "inicio";
let favoritos = JSON.parse(localStorage.getItem("vitria_favs") || "[]");

const htmlEl = document.documentElement;
const categoriasGrid = document.getElementById("categoriasGrid");
const productosGrid = document.getElementById("productosGrid");
const searchInput = document.getElementById("searchInput");
const localidadSelect = document.getElementById("localidadSelect");
const resultadosTitulo = document.getElementById("resultadosTitulo");
const resultadosContador = document.getElementById("resultadosContador");
const themeToggle = document.getElementById("themeToggle");
const themeToggleMobile = document.getElementById("themeToggleMobile");
const verTodasCat = document.getElementById("verTodasCat");

function renderCategorias() {
  categoriasGrid.innerHTML = "";
  categorias.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = `cat-card ${cat.id === categoriaActiva ? "active" : ""}`;
    btn.innerHTML = `
      <span class="cat-emoji">${cat.emoji}</span>
      <span class="cat-name">${cat.nombre}</span>
    `;
    btn.addEventListener("click", () => {
      categoriaActiva = cat.id;
      seccionActiva = "inicio";
      actualizarNavActiva("inicio");
      renderCategorias();
      renderProductos();
    });
    categoriasGrid.appendChild(btn);
  });
}

function toggleFavorito(id) {
  if (favoritos.includes(id)) {
    favoritos = favoritos.filter((favId) => favId !== id);
  } else {
    favoritos.push(id);
  }
  localStorage.setItem("vitria_favs", JSON.stringify(favoritos));
  renderProductos();
}

function renderProductos() {
  const texto = searchInput.value.trim().toLowerCase();
  const localidad = localidadSelect.value;

  let filtrados = productos.filter((item) => {
    const coincideLocalidad = localidad === "todas" || item.localidad === localidad;
    const coincideCategoria = categoriaActiva === "Todas" || item.categoria === categoriaActiva;
    const coincideTexto =
      item.nombre.toLowerCase().includes(texto) ||
      item.comercio.toLowerCase().includes(texto) ||
      item.categoria.toLowerCase().includes(texto);

    return coincideLocalidad && coincideCategoria && coincideTexto;
  });

  if (seccionActiva === "ofertas") {
    filtrados = filtrados.filter((item) => item.oferta);
    resultadosTitulo.textContent = "Ofertas imperdibles";
  } else if (seccionActiva === "favoritos") {
    filtrados = filtrados.filter((item) => favoritos.includes(item.id));
    resultadosTitulo.textContent = "Tus favoritos";
  } else {
    resultadosTitulo.textContent =
      categoriaActiva === "Todas"
        ? "Ofertas imperdibles y productos"
        : `Categoría: ${categoriaActiva}`;
  }

  resultadosContador.textContent = `${filtrados.length} ${filtrados.length === 1 ? "resultado" : "resultados"}`;
  productosGrid.innerHTML = "";

  if (filtrados.length === 0) {
    productosGrid.innerHTML = `
      <div class="empty-state">
        No hay productos para mostrar aquí. Probá cambiando el filtro, la localidad o tocando el corazón ♡ en algún producto.
      </div>
    `;
    return;
  }

  filtrados.forEach((item) => {
    const esFav = favoritos.includes(item.id);
    const mensaje = encodeURIComponent(
      `Hola ${item.comercio}, vi "${item.nombre}" en VITRIA y quería consultar.`
    );
    const whatsappUrl = `https://wa.me/${item.whatsapp}?text=${mensaje}`;

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <div class="card-top">
          ${item.oferta ? `<span class="badge-oferta">${item.descuento}</span>` : `<span class="badge-rubro">${item.categoria}</span>`}
          <button class="fav-btn ${esFav ? "saved" : ""}" data-id="${item.id}" title="Guardar en favoritos">
            ${esFav ? "❤️" : "♡"}
          </button>
        </div>
        <h3>${item.nombre}</h3>
        <p class="card-comercio">${item.comercio} · ${item.localidad}</p>
        <div class="price-row">
          <span class="card-precio">${item.precio}</span>
          ${item.precioViejo ? `<span class="card-precio-viejo">${item.precioViejo}</span>` : ""}
        </div>
      </div>
      <a class="btn-whatsapp" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
        Consultar por WhatsApp
      </a>
    `;

    card.querySelector(".fav-btn").addEventListener("click", () => toggleFavorito(item.id));
    productosGrid.appendChild(card);
  });
}

function actualizarNavActiva(seccion) {
  document.querySelectorAll(".nav-item, .bottom-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === seccion);
  });
}

document.querySelectorAll(".nav-item, .bottom-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const sec = btn.dataset.section;
    if (sec === "buscar") {
      searchInput.focus();
      return;
    }
    if (sec === "cuenta") {
      alert("Próximamente: acá los compradores y comerciantes van a poder iniciar sesión en VITRIA.");
      return;
    }
    seccionActiva = sec;
    if (sec === "inicio") {
      categoriaActiva = "Todas";
    }
    actualizarNavActiva(sec);
    renderCategorias();
    renderProductos();
  });
});

verTodasCat.addEventListener("click", () => {
  categoriaActiva = "Todas";
  seccionActiva = "inicio";
  renderCategorias();
  renderProductos();
});

// Cambio de modo claro / oscuro
function toggleTheme() {
  const actual = htmlEl.getAttribute("data-theme");
  const nuevo = actual === "claro" ? "oscuro" : "claro";
  htmlEl.setAttribute("data-theme", nuevo);
  themeToggle.textContent = nuevo === "oscuro" ? "☀️ Modo claro" : "🌙 Modo oscuro";
  themeToggleMobile.textContent = nuevo === "oscuro" ? "☀️" : "🌙";
}

themeToggle.addEventListener("click", toggleTheme);
themeToggleMobile.addEventListener("click", toggleTheme);

// Cambio de tema de color
document.querySelectorAll(".dot").forEach((dot) => {
  dot.addEventListener("click", () => {
    document.querySelectorAll(".dot").forEach((d) => d.classList.remove("active"));
    dot.classList.add("active");
    htmlEl.setAttribute("data-accent", dot.dataset.accent);
  });
});

searchInput.addEventListener("input", renderProductos);
localidadSelect.addEventListener("change", renderProductos);

renderCategorias();
renderProductos();
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('Service Worker de VITRIA registrado'))
      .catch((err) => console.error('Error al registrar SW:', err));
  });
}