let storeData = null;
const selectedSizes = {};

// Sélection d'une taille sur une carte produit
function selectSize(productId, size, btnElement) {
  selectedSizes[productId] = size;

  const parent = btnElement.parentElement;
  parent.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
  btnElement.classList.add('active');

  updateWhatsAppLink(productId);
}

// Mise à jour dynamique du lien WhatsApp avec le nom, le prix et la taille choisie
function updateWhatsAppLink(productId) {
  const product = storeData.products.find(p => p.id === productId);
  const linkEl = document.getElementById(`wa-btn-${productId}`);
  if (!product || !linkEl) return;

  const chosenSize = selectedSizes[productId] || product.sizes[0];
  const message = encodeURIComponent(
    `Bonjour INEQUALITY IN SOCIETY (+241), je souhaite commander :\n• Article : ${product.name}\n• Taille : ${chosenSize}\n• Prix : ${product.price.toLocaleString('fr-FR')} ${product.currency}\nEst-il disponible à Libreville ?`
  );
  linkEl.href = `https://wa.me/${storeData.brand.whatsappFull}?text=${message}`;
}

// Génération du HTML d'une carte produit avec balise <img src="" alt=""> propre
function createProductCard(product) {
  const defaultSize = product.sizes[0];
  selectedSizes[product.id] = defaultSize;

  const initialMsg = encodeURIComponent(
    `Bonjour INEQUALITY IN SOCIETY (+241), je souhaite commander :\n• Article : ${product.name}\n• Taille : ${defaultSize}\n• Prix : ${product.price.toLocaleString('fr-FR')} ${product.currency}\nEst-il disponible à Libreville ?`
  );

  const sizesHtml = product.sizes.map((size, index) => `
    <button class="size-btn ${index === 0 ? 'active' : ''}" onclick="selectSize(${product.id}, '${size}', this)">
      ${size}
    </button>
  `).join('');

  return `
    <article class="product-card">
      <div class="product-img-wrapper">
        <span class="product-badge">${product.badge}</span>
        <!-- 📷 IMAGE PRODUIT : modifiable dans data.json ou directement ici -->
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="product-body">
        <div class="product-cat">${product.category}</div>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="size-selector">
          ${sizesHtml}
        </div>
        <div class="product-bottom">
          <span class="product-price">${product.price.toLocaleString('fr-FR')} ${product.currency}</span>
          <a id="wa-btn-${product.id}" href="https://wa.me/${storeData.brand.whatsappFull}?text=${initialMsg}" target="_blank" class="btn-whatsapp">
            Commander
          </a>
        </div>
      </div>
    </article>
  `;
}

// Affichage des produits sur la page d'accueil (pièces phares)
function renderFeaturedProducts() {
  const container = document.getElementById('featured-products-grid');
  if (!container) return;

  const featured = storeData.products.filter(p => p.featured);
  container.innerHTML = featured.map(p => createProductCard(p)).join('');
}

// Affichage des vidéos TikTok
function renderTikTokVideos() {
  const container = document.getElementById('tiktok-grid');
  if (!container) return;

  container.innerHTML = storeData.tiktokVideos.map((vid) => {
    return `
      <div class="tiktok-card">
        <!-- 📷 IMAGE TIKTOK -->
        <img src="${vid.cover}" alt="${vid.title}">
        <div class="tiktok-overlay">
          <span class="tiktok-tag">${vid.tag}</span>
          <h4 class="tiktok-title">${vid.title}</h4>
          <span class="tiktok-views">▶ ${vid.views} • @inequality.in.soc</span>
        </div>
      </div>
    `;
  }).join('');
}

// Affichage et filtrage sur la page Catalogue (catalogue.html)
function renderCatalogue(category = 'Tous') {
  const container = document.getElementById('catalogue-products-grid');
  if (!container) return;

  const filtered = category === 'Tous'
    ? storeData.products
    : storeData.products.filter(p => p.category === category);

  container.innerHTML = filtered.map(p => createProductCard(p)).join('');
}

function setupCatalogueFilters() {
  const filterbar = document.getElementById('filter-bar');
  if (!filterbar) return;

  filterbar.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filterbar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCatalogue(btn.dataset.category);
    });
  });
}

// Initialisation globale
async function init() {
  try {
    const response = await fetch('data.json');
    storeData = await response.json();

    const manifestoEl = document.getElementById('manifesto-text');
    if (manifestoEl) {
      manifestoEl.textContent = `« ${storeData.brand.manifesto} »`;
    }

    renderFeaturedProducts();
    renderTikTokVideos();
    renderCatalogue('Tous');
    setupCatalogueFilters();
  } catch (error) {
    console.error('Erreur lors du chargement de data.json :', error);
  }
}

document.addEventListener('DOMContentLoaded', init);