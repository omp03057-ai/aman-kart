const products = [
  { id: 1, name: 'Sunday Morning Mug', category: 'Home', price: 499, oldPrice: 649, tag: 'BESTSELLER', rating: '★ 4.9', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80' },
  { id: 2, name: 'Cloud Nine Cushion', category: 'Home', price: 899, oldPrice: 1199, tag: 'JUST IN', rating: '★ 4.8', image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=80' },
  { id: 3, name: 'Everyday Canvas Tote', category: 'Fashion', price: 699, oldPrice: null, tag: 'EVERYDAY FAVE', rating: '★ 4.9', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80' },
  { id: 4, name: 'Little Things Catchall', category: 'Accessories', price: 549, oldPrice: 699, tag: 'JUST IN', rating: '★ 4.7', image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=80' },
  { id: 5, name: 'Slow Down Candle', category: 'Wellness', price: 399, oldPrice: null, tag: 'SMALL JOY', rating: '★ 4.8', image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=700&q=80' },
  { id: 6, name: 'Weekend Market Shirt', category: 'Fashion', price: 1299, oldPrice: 1599, tag: 'LIMITED', rating: '★ 4.9', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=80' },
  { id: 7, name: 'Soft Landing Throw', category: 'Home', price: 1499, oldPrice: null, tag: 'CUSTOMER LOVE', rating: '★ 5.0', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80' },
  { id: 8, name: 'On-The-Go Bottle', category: 'Accessories', price: 799, oldPrice: 999, tag: 'GOOD PICK', rating: '★ 4.8', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=80' }
];
const formatPrice = value => `₹${value.toLocaleString('en-IN')}`;
const grid = document.querySelector('#product-grid');
const searchInput = document.querySelector('#search-input');
const emptyState = document.querySelector('#empty-state');
const cartKey = 'aman-kart-cart-v1';
let activeCategory = 'All';
let searchTerm = '';
let sortOrder = 'featured';
let cart = loadCart();
let toastTimer;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
    return Array.isArray(saved) ? saved.filter(item => products.some(product => product.id === item.id) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch {
    return [];
  }
}
function saveCart() {
  localStorage.setItem(cartKey, JSON.stringify(cart));
}
function renderProducts() {
  let visible = products.filter(product => (activeCategory === 'All' || product.category === activeCategory) && `${product.name} ${product.category}`.toLowerCase().includes(searchTerm));
  if (sortOrder === 'low') visible = [...visible].sort((a, b) => a.price - b.price);
  if (sortOrder === 'high') visible = [...visible].sort((a, b) => b.price - a.price);
  grid.innerHTML = visible.map(product => `<article class="product-card">
    <div class="product-image"><img src="${product.image}" alt="${product.name}" loading="lazy"><span class="product-tag">${product.tag}</span><button class="quick-add" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button></div>
    <div class="product-info"><div class="product-meta"><span class="product-category">${product.category}</span><span class="product-rating">${product.rating}</span></div><h3 class="product-name">${product.name}</h3><div class="product-price">${formatPrice(product.price)}${product.oldPrice ? `<del>${formatPrice(product.oldPrice)}</del>` : ''}</div></div>
  </article>`).join('');
  emptyState.hidden = visible.length !== 0;
}
function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector('#cart-count').textContent = totalItems;
  document.querySelector('#drawer-count').textContent = `(${totalItems})`;
  document.querySelector('#cart-subtotal').textContent = formatPrice(cart.reduce((sum, item) => sum + products.find(product => product.id === item.id).price * item.quantity, 0));
  const isEmpty = cart.length === 0;
  document.querySelector('#cart-empty').hidden = !isEmpty;
  document.querySelector('#cart-footer').hidden = isEmpty;
  document.querySelector('#cart-items').innerHTML = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return `<div class="cart-line"><img src="${product.image}" alt=""><div class="cart-line-info"><strong>${product.name}</strong><small>${formatPrice(product.price)}</small><div class="quantity-control"><button data-quantity="${product.id}" data-change="-1" aria-label="Decrease ${product.name} quantity">−</button><span>${item.quantity}</span><button data-quantity="${product.id}" data-change="1" aria-label="Increase ${product.name} quantity">+</button></div></div><div class="cart-line-end"><strong>${formatPrice(product.price * item.quantity)}</strong><button class="remove-item" data-remove="${product.id}">Remove</button></div></div>`;
  }).join('');
}
function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200);
}
function setCartOpen(open) {
  const drawer = document.querySelector('#cart-drawer');
  const backdrop = document.querySelector('#drawer-backdrop');
  drawer.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  backdrop.hidden = !open;
  requestAnimationFrame(() => backdrop.classList.toggle('visible', open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) document.querySelector('#close-cart').focus();
}
function addToCart(id) {
  const item = cart.find(entry => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${products.find(product => product.id === id).name} added to your bag`);
}

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (button) addToCart(Number(button.dataset.add));
});
document.querySelector('#category-list').addEventListener('click', event => {
  const chip = event.target.closest('[data-category]');
  if (!chip) return;
  activeCategory = chip.dataset.category;
  document.querySelectorAll('.category-chip').forEach(item => item.classList.toggle('active', item === chip));
  renderProducts();
});
document.querySelectorAll('[data-nav-category]').forEach(link => link.addEventListener('click', () => {
  activeCategory = link.dataset.navCategory;
  document.querySelectorAll('.category-chip').forEach(item => item.classList.toggle('active', item.dataset.category === activeCategory));
  renderProducts();
}));
searchInput.addEventListener('input', () => {
  searchTerm = searchInput.value.trim().toLowerCase();
  renderProducts();
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === 'Escape') setCartOpen(false);
});
document.querySelector('#sort-select').addEventListener('change', event => {
  sortOrder = event.target.value;
  renderProducts();
});
document.querySelector('#clear-filters').addEventListener('click', () => {
  activeCategory = 'All';
  searchTerm = '';
  searchInput.value = '';
  document.querySelectorAll('.category-chip').forEach(item => item.classList.toggle('active', item.dataset.category === 'All'));
  renderProducts();
});
document.querySelector('#open-cart').addEventListener('click', () => setCartOpen(true));
document.querySelector('#close-cart').addEventListener('click', () => setCartOpen(false));
document.querySelector('#drawer-backdrop').addEventListener('click', () => setCartOpen(false));
document.querySelector('#keep-shopping').addEventListener('click', () => setCartOpen(false));
document.querySelector('#cart-items').addEventListener('click', event => {
  const quantityButton = event.target.closest('[data-quantity]');
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) cart = cart.filter(item => item.id !== Number(removeButton.dataset.remove));
  if (quantityButton) {
    const item = cart.find(entry => entry.id === Number(quantityButton.dataset.quantity));
    item.quantity += Number(quantityButton.dataset.change);
    if (item.quantity <= 0) cart = cart.filter(entry => entry !== item);
  }
  saveCart();
  renderCart();
});
document.querySelector('#checkout-button').addEventListener('click', () => showToast('Checkout is a demo. Connect a payment provider to accept orders.'));
document.querySelector('#newsletter-form').addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#newsletter-message').textContent = 'You’re on the list — look out for a little joy in your inbox!';
  event.currentTarget.reset();
});
document.querySelector('#menu-button').addEventListener('click', event => {
  const nav = document.querySelector('.main-nav');
  const isOpen = nav.classList.toggle('mobile-open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => {
  document.querySelector('.main-nav').classList.remove('mobile-open');
  document.querySelector('#menu-button').setAttribute('aria-expanded', 'false');
}));
document.querySelector('#year').textContent = new Date().getFullYear();
renderProducts();
renderCart();
