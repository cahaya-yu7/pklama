const shippingFee = 7000;
const deliveryEstimate = '30-45 menit';
const spiceLevels = [
  { id: 'ringan', label: 'Ringan', icon: '🌶️' },
  { id: 'sedang', label: 'Sedang', icon: '🌶️🌶️' },
  { id: 'pedas', label: 'Pedas', icon: '🌶️🌶️🌶️' },
  { id: 'super', label: 'Super Pedas', icon: '🌶️🌶️🌶️🌶️' },
];

const state = {
  filter: 'all',
  search: '',
  cart: [],
  wishlist: [],
  orders: [],
  user: {},
  dark: localStorage.getItem('seblakama-dark') === 'true',
  currentMenu: null,
  selectedSpice: 'ringan',
  selectedToppings: [],
  quantity: 1,
  checkoutSource: 'cart',
  directItem: null,
  promoIndex: 0,
};

const dom = {
  menuGrid: document.getElementById('menuGrid'),
  searchInput: document.getElementById('searchInput'),
  searchBtn: document.getElementById('searchBtn'),
  themeToggle: document.getElementById('themeToggle'),
  cartToggle: document.getElementById('cartToggle'),
  wishlistToggle: document.getElementById('wishlistToggle'),
  profileToggle: document.getElementById('profileToggle'),
  cartPanel: document.getElementById('cartPanel'),
  closeCart: document.getElementById('closeCart'),
  cartList: document.getElementById('cartList'),
  cartCount: document.getElementById('cartCount'),
  wishlistCount: document.getElementById('wishlistCount'),
  cartTotal: document.getElementById('cartTotal'),
  toast: document.getElementById('toast'),
  backTop: document.getElementById('backTop'),
  heroBg: document.getElementById('heroBg'),
  menuDetailModal: document.getElementById('menuDetailModal'),
  modalOverlay: document.getElementById('modalOverlay'),
  closeMenuDetail: document.getElementById('closeMenuDetail'),
  detailName: document.getElementById('detailName'),
  detailDesc: document.getElementById('detailDesc'),
  detailImg: document.getElementById('detailImg'),
  detailPrice: document.getElementById('detailPrice'),
  toppingList: document.getElementById('toppingList'),
  quantityInput: document.getElementById('quantityInput'),
  minusQty: document.getElementById('minusQty'),
  plusQty: document.getElementById('plusQty'),
  modalTotalPrice: document.getElementById('modalTotalPrice'),
  addToCartModal: document.getElementById('addToCartModal'),
  buyNowModal: document.getElementById('buyNowModal'),
  heroOrderBtn: document.getElementById('heroOrderBtn'),
  navOrderBtn: document.getElementById('navOrderBtn'),
  seeMenuBtn: document.getElementById('seeMenuBtn'),
  clearCartBtn: document.getElementById('clearCartBtn'),
  checkoutForm: document.getElementById('checkoutForm'),
  checkoutItems: document.getElementById('checkoutItems'),
  checkoutTotal: document.getElementById('checkoutTotal'),
  orderSuccessSection: document.getElementById('orderSuccess'),
  orderNumber: document.getElementById('orderNumber'),
  orderInvoice: document.getElementById('orderInvoice'),
  continueShopping: document.getElementById('continueShopping'),
  countdownDays: document.getElementById('days'),
  countdownHours: document.getElementById('hours'),
  countdownMinutes: document.getElementById('minutes'),
  countdownSeconds: document.getElementById('seconds'),
  promoTitle: document.getElementById('promoTitle'),
  promoDesc: document.getElementById('promoDesc'),
  promoImage: document.getElementById('promoImage'),
  whatsappButton: document.getElementById('orderWhatsApp'),
  historyList: document.getElementById('historyList'),
  wishlistGrid: document.getElementById('wishlistGrid'),
  profileForm: document.getElementById('profileForm'),
  profileName: document.getElementById('profileName'),
  profileEmail: document.getElementById('profileEmail'),
  profilePhoto: document.getElementById('profilePhoto'),
  profilePhotoPreview: document.getElementById('profilePhotoPreview'),
  checkoutSection: document.getElementById('checkout'),
  profileSection: document.getElementById('profile'),
  wishlistSection: document.getElementById('wishlistSection'),
  historySection: document.getElementById('history'),
};

let toastTimer;
let revealObserver;

function formatRupiah(value) {
  return `Rp${Number(value).toLocaleString('id-ID')}`;
}

function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2200);
}

function createOrderNumber() {
  return `SA-${Date.now().toString().slice(-8)}`;
}

function getCheckoutItems() {
  return state.checkoutSource === 'direct' && state.directItem ? [state.directItem] : state.cart;
}

function getCartTotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function buildWhatsAppMessage(order) {
  const itemLines = order.items
    .map((item) => {
      const toppings = item.toppings.length ? `Topping: ${item.toppings.join(', ')}` : '';
      return `- ${item.name} (${item.spice}) x${item.quantity}${toppings ? `\n  ${toppings}` : ''}`;
    })
    .join('\n');

  return `Halo Seblak Ama, saya ingin memesan:\n\n${itemLines}\n\nSubtotal: ${formatRupiah(order.subtotal)}\nOngkir: ${formatRupiah(order.shipping)}\nTotal: ${formatRupiah(order.total)}\n\nNama: ${order.customerName}\nTelepon: ${order.customerPhone}\nAlamat: ${order.customerAddress}`;
}

function buildOrderInvoice(order) {
  const itemsHtml = order.items
    .map(
      (item) => `
      <div class="summary-item">
        <div>
          <strong>${item.name}</strong>
          ${item.toppings.length ? `<div style="font-size: 0.85rem; color: var(--muted);">Topping: ${item.toppings.join(', ')}</div>` : ''}
          <div style="font-size: 0.85rem; color: var(--muted);">${item.spice}</div>
          <div style="margin-top: 0.4rem;">${item.quantity} x ${formatRupiah(item.price)}</div>
        </div>
        <div>${formatRupiah(item.price * item.quantity)}</div>
      </div>
    `,
    )
    .join('');

  return `
    <div class="invoice-box">
      <h3 style="margin-bottom: 1rem;">Invoice Pesanan</h3>
      <div class="invoice-row"><span>Nomor Pesanan</span><strong>${order.orderNumber}</strong></div>
      <div class="invoice-row"><span>Nama</span><strong>${order.customerName}</strong></div>
      <div class="invoice-row"><span>Telepon</span><strong>${order.customerPhone}</strong></div>
      <div class="invoice-row"><span>Alamat</span><strong>${order.customerAddress}</strong></div>
      <div class="invoice-row"><span>Metode Pembayaran</span><strong>${order.paymentMethod}</strong></div>
      <div class="invoice-row"><span>Estimasi Pengiriman</span><strong>${deliveryEstimate}</strong></div>
      ${itemsHtml}
      <div class="invoice-row"><span>Subtotal</span><strong>${formatRupiah(order.subtotal)}</strong></div>
      <div class="invoice-row"><span>Ongkir</span><strong>${formatRupiah(order.shipping)}</strong></div>
      <div class="invoice-row" style="font-weight: 700;"><span>Total Pembayaran</span><strong>${formatRupiah(order.total)}</strong></div>
    </div>
  `;
}

function saveState() {
  localStorage.setItem('seblakama-cart', JSON.stringify(state.cart));
  localStorage.setItem('seblakama-wishlist', JSON.stringify(state.wishlist));
  localStorage.setItem('seblakama-orders', JSON.stringify(state.orders));
  localStorage.setItem('seblakama-user', JSON.stringify(state.user));
  localStorage.setItem('seblakama-dark', state.dark);
}

function loadState() {
  try {
    state.cart = JSON.parse(localStorage.getItem('seblakama-cart')) || [];
    state.wishlist = JSON.parse(localStorage.getItem('seblakama-wishlist')) || [];
    state.orders = JSON.parse(localStorage.getItem('seblakama-orders')) || [];
    state.user = JSON.parse(localStorage.getItem('seblakama-user')) || {};
    state.dark = localStorage.getItem('seblakama-dark') === 'true';
  } catch (error) {
    state.cart = [];
    state.wishlist = [];
    state.orders = [];
    state.user = {};
    state.dark = false;
  }
}

function updateTheme() {
  document.body.classList.toggle('dark', state.dark);
  dom.themeToggle.textContent = state.dark ? '☀️' : '🌙';
}

function updateCounts() {
  dom.cartCount.textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  dom.wishlistCount.textContent = state.wishlist.length;
}

function showSection(sectionId) {
  ['checkout', 'profile', 'wishlistSection', 'history', 'orderSuccess'].forEach((id) => {
    const element = document.getElementById(id);
    if (!element) return;
    element.classList.toggle('hidden', id !== sectionId);
  });
}

function openSection(sectionId) {
  showSection(sectionId);
}

function renderMenu() {
  const filteredItems = menuItems.filter((item) => {
    const searchValue = state.search.toLowerCase();
    const matchSearch = item.name.toLowerCase().includes(searchValue) || item.desc.toLowerCase().includes(searchValue);
    const matchCategory = state.filter === 'all' || item.category === state.filter;
    return matchSearch && matchCategory;
  });

  dom.menuGrid.innerHTML = filteredItems
    .map(
      (item) => `
      <article class="menu-card reveal">
        <img src="${item.img}" alt="${item.name}" />
        <div class="menu-body">
          <div class="menu-top">
            <h3 class="menu-title">${item.name}</h3>
            <span class="tag">${item.spice}</span>
          </div>
          <p class="menu-desc">${item.desc}</p>
          <div class="menu-meta">
            <span>⭐ ${item.rating}</span>
            <span class="price">${formatRupiah(item.price)}</span>
          </div>
          <div class="menu-actions">
            <button class="small-btn wish" data-action="wish" data-id="${item.id}" type="button">♡ Wishlist</button>
            <button class="small-btn cart" data-action="detail" data-id="${item.id}" type="button">ℹ️ Detail</button>
            <button class="small-btn cart" data-action="cart" data-id="${item.id}" type="button">🛒 Keranjang</button>
            <button class="small-btn cart" data-action="buy" data-id="${item.id}" type="button">🔥 Beli</button>
          </div>
        </div>
      </article>
    `,
    )
    .join('');

  observeRevealElements();
}

function renderWishlist() {
  if (!dom.wishlistGrid) return;
  if (!state.wishlist.length) {
    dom.wishlistGrid.innerHTML = '<p style="color: var(--muted); grid-column: 1/-1;">Wishlist kosong. Tambahkan menu favorit terlebih dahulu.</p>';
    return;
  }

  dom.wishlistGrid.innerHTML = state.wishlist
    .map(
      (item) => `
      <article class="menu-card reveal">
        <img src="${item.img}" alt="${item.name}" />
        <div class="menu-body">
          <div class="menu-top">
            <h3 class="menu-title">${item.name}</h3>
            <span class="tag">${item.spice}</span>
          </div>
          <p class="menu-desc">${item.desc}</p>
          <div class="menu-meta">
            <span>⭐ ${item.rating}</span>
            <span class="price">${formatRupiah(item.price)}</span>
          </div>
          <div class="menu-actions">
            <button class="small-btn wish" data-action="removeWish" data-id="${item.id}" type="button">🗑️ Hapus</button>
            <button class="small-btn cart" data-action="buy" data-id="${item.id}" type="button">🔥 Beli</button>
          </div>
        </div>
      </article>
    `,
    )
    .join('');

  observeRevealElements();
}

function renderCart() {
  if (!state.cart.length) {
    dom.cartList.innerHTML = '<p style="color: var(--muted);">Keranjang masih kosong.</p>';
    dom.cartTotal.textContent = formatRupiah(0);
    renderCheckoutItems();
    updateCounts();
    return;
  }

  dom.cartList.innerHTML = state.cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <div style="color: var(--muted); font-size: 0.85rem; margin-top: 0.35rem;">
            ${spiceLevels.find((s) => s.id === item.spice)?.icon || '🌶️'} ${item.spice}
            ${item.toppings.length ? `<br/>Topping: ${item.toppings.map((t) => t.name).join(', ')}` : ''}
          </div>
          <div style="color: var(--muted); font-size: 0.9rem; margin-top: 0.45rem;">${formatRupiah(item.price)} x ${item.quantity}</div>
        </div>
        <div style="display: flex; gap: 0.35rem; align-items: center;">
          <button class="small-btn wish" data-action="decrement" data-index="${index}" type="button">-</button>
          <span>${item.quantity}</span>
          <button class="small-btn cart" data-action="increment" data-index="${index}" type="button">+</button>
          <button class="small-btn cart" data-action="remove" data-index="${index}" type="button">×</button>
        </div>
      </div>
    `,
    )
    .join('');

  const total = getCartTotal();
  dom.cartTotal.textContent = formatRupiah(total);
  renderCheckoutItems();
  updateCounts();
}

function renderCheckoutItems() {
  const items = getCheckoutItems();
  const container = dom.checkoutItems;
  if (!container) return;

  if (!items.length) {
    container.innerHTML = '<p style="color: var(--muted);">Keranjang kosong. Tambahkan menu terlebih dahulu atau gunakan Beli Sekarang.</p>';
    dom.checkoutTotal.textContent = formatRupiah(0);
    return;
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + shippingFee;

  const itemsHtml = items
    .map(
      (item) => `
      <div class="summary-item">
        <div>
          <strong>${item.name}</strong>
          ${item.toppings.length ? `<div style="font-size: 0.85rem; color: var(--muted);">Topping: ${item.toppings.map((t) => t.name).join(', ')}</div>` : ''}
          <div style="font-size: 0.85rem; color: var(--muted);">${spiceLevels.find((s) => s.id === item.spice)?.icon || '🌶️'} ${item.spice}</div>
          <div>${item.quantity} x ${formatRupiah(item.price)}</div>
        </div>
        <div>${formatRupiah(item.price * item.quantity)}</div>
      </div>
    `,
    )
    .join('');

  const summaryHtml = `
    <div class="invoice-box" style="margin-top: 1rem;">
      <div class="invoice-row"><span>Subtotal</span><strong>${formatRupiah(subtotal)}</strong></div>
      <div class="invoice-row"><span>Ongkir</span><strong>${formatRupiah(shippingFee)}</strong></div>
      <div class="invoice-row" style="font-weight: 700;"><span>Total Pembayaran</span><strong>${formatRupiah(total)}</strong></div>
      <div class="invoice-row"><span>Estimasi Pengiriman</span><strong>${deliveryEstimate}</strong></div>
    </div>
  `;

  container.innerHTML = `${itemsHtml}${summaryHtml}`;
  dom.checkoutTotal.textContent = formatRupiah(total);
}

function renderOrderHistory() {
  if (!dom.historyList) return;

  if (!state.orders.length) {
    dom.historyList.innerHTML = '<p style="color: var(--muted);">Belum ada riwayat pesanan.</p>';
    return;
  }

  dom.historyList.innerHTML = state.orders
    .map(
      (order) => `
      <div class="order-card reveal">
        <h3>${order.orderNumber}</h3>
        <p style="margin: 0.35rem 0;"><strong>${order.customerName}</strong> · ${order.paymentMethod}</p>
        <p style="color: var(--muted); margin: 0.25rem 0;">${order.customerPhone} · ${order.customerAddress}</p>
        <p style="color: var(--muted); margin: 0.45rem 0;">${order.note ? '📝 ' + order.note : 'Tanpa catatan tambahan'}</p>
        ${order.items
          .map(
            (item) => `
            <div class="order-item">
              <div>
                <span>${item.quantity} x ${item.name}</span>
                ${item.toppings.length ? `<div style="font-size: 0.85rem; color: var(--muted);">Topping: ${item.toppings.join(', ')}</div>` : ''}
                <div style="font-size: 0.85rem; color: var(--muted);">${item.spice}</div>
              </div>
              <strong>${formatRupiah(item.price * item.quantity)}</strong>
            </div>
          `,
          )
          .join('')}
        <div style="font-weight: 700; margin-top: 0.9rem;">Total: ${formatRupiah(order.total)}</div>
        <div style="color: var(--muted); margin-top: 0.5rem; font-size: 0.9rem;">${new Date(order.date).toLocaleString('id-ID')}</div>
      </div>
    `,
    )
    .join('');

  observeRevealElements();
}

function renderPromoBanner() {
  const promo = promoSlides[state.promoIndex] || promoSlides[0];
  dom.promoTitle.textContent = promo.title;
  dom.promoDesc.textContent = promo.description;
  dom.promoImage.src = promo.image;
}

function renderProfile() {
  if (!dom.profileName || !dom.profileEmail) return;
  dom.profileName.value = state.user.name || '';
  dom.profileEmail.value = state.user.email || '';
  if (state.user.photo) {
    dom.profilePhotoPreview.innerHTML = `<img src="${state.user.photo}" style="width: 100%; height: 100%; object-fit: cover;" />`;
  }
}

function openMenuDetail(itemId) {
  const item = menuItems.find((menu) => menu.id === itemId);
  if (!item) return;

  state.currentMenu = item;
  state.selectedSpice = 'ringan';
  state.selectedToppings = [];
  state.quantity = 1;
  dom.detailName.textContent = item.name;
  dom.detailDesc.textContent = item.desc;
  dom.detailImg.src = item.img;
  dom.detailPrice.textContent = formatRupiah(item.price);
  dom.quantityInput.value = state.quantity;
  dom.toppingList.innerHTML = toppings
    .map(
      (topping) => `
      <label class="option-btn" data-topping="${topping.id}">
        <input type="checkbox" class="topping-checkbox" value="${topping.id}" />
        <span>${topping.name}</span>
        <span style="margin-left:auto; font-weight:600; color: var(--primary);">+${formatRupiah(topping.price)}</span>
      </label>
    `,
    )
    .join('');

  const spiceButtons = dom.menuDetailModal.querySelectorAll('[data-spice]');
  spiceButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.spice === 'ringan');
  });

  updateModalTotalPrice();
  dom.menuDetailModal.classList.remove('hidden');
}

function updateModalTotalPrice() {
  if (!state.currentMenu) return;
  const toppingCost = state.selectedToppings.reduce((sum, toppingId) => {
    const topping = toppings.find((item) => item.id === toppingId);
    return sum + (topping ? topping.price : 0);
  }, 0);
  const totalPerUnit = state.currentMenu.price + toppingCost;
  const total = totalPerUnit * state.quantity;
  dom.modalTotalPrice.textContent = formatRupiah(total);
}

function createCartItem(menu, { spice, toppings: selectedToppings, quantity }) {
  const toppingObjects = selectedToppings.map((id) => toppings.find((item) => item.id === id)).filter(Boolean);
  const toppingCost = toppingObjects.reduce((sum, item) => sum + item.price, 0);
  return {
    id: menu.id,
    name: menu.name,
    basePrice: menu.price,
    price: menu.price + toppingCost,
    quantity,
    spice,
    toppings: toppingObjects,
    img: menu.img,
  };
}

function addToCartFromModal() {
  if (!state.currentMenu) return;
  const item = createCartItem(state.currentMenu, {
    spice: state.selectedSpice,
    toppings: state.selectedToppings,
    quantity: state.quantity,
  });

  const existingIndex = state.cart.findIndex(
    (cartItem) =>
      cartItem.id === item.id &&
      cartItem.spice === item.spice &&
      JSON.stringify(cartItem.toppings.map((t) => t.id)) === JSON.stringify(item.toppings.map((t) => t.id)),
  );

  if (existingIndex >= 0) {
    state.cart[existingIndex].quantity += item.quantity;
  } else {
    state.cart.push(item);
  }

  saveState();
  renderCart();
  closeMenuDetail();
  showToast(`${item.name} ditambahkan ke keranjang`);
}

function buyNowFromModal() {
  if (!state.currentMenu) return;
  const item = createCartItem(state.currentMenu, {
    spice: state.selectedSpice,
    toppings: state.selectedToppings,
    quantity: state.quantity,
  });

  state.directItem = item;
  state.checkoutSource = 'direct';
  dom.checkoutSection.classList.remove('hidden');
  dom.orderSuccessSection.classList.add('hidden');
  showSection('checkout');
  renderCheckoutItems();
  closeMenuDetail();
  window.location.hash = '#checkout';
  showToast('Menu siap dibayar. Lanjutkan ke Checkout.');
}

function addToWishlist(itemId) {
  const item = menuItems.find((menu) => menu.id === itemId);
  if (!item) return;

  if (state.wishlist.some((wish) => wish.id === itemId)) {
    showToast(`${item.name} sudah ada di wishlist`);
    return;
  }

  state.wishlist.push(item);
  saveState();
  updateCounts();
  renderWishlist();
  showToast(`${item.name} ditambahkan ke wishlist`);
}

function removeFromWishlist(itemId) {
  state.wishlist = state.wishlist.filter((item) => item.id !== itemId);
  saveState();
  updateCounts();
  renderWishlist();
  showToast('Item dihapus dari wishlist');
}

function addQuickCart(itemId) {
  const menu = menuItems.find((item) => item.id === itemId);
  if (!menu) return;

  const item = createCartItem(menu, { spice: 'ringan', toppings: [], quantity: 1 });
  const existingIndex = state.cart.findIndex(
    (cartItem) => cartItem.id === item.id && cartItem.spice === item.spice && cartItem.toppings.length === 0,
  );

  if (existingIndex >= 0) {
    state.cart[existingIndex].quantity += 1;
  } else {
    state.cart.push(item);
  }

  saveState();
  renderCart();
  showToast(`${menu.name} ditambahkan ke keranjang`);
}

function clearCart() {
  state.cart = [];
  saveState();
  renderCart();
  showToast('Keranjang berhasil dikosongkan');
}

function closeMenuDetail() {
  dom.menuDetailModal.classList.add('hidden');
  state.selectedToppings = [];
}

function setupModalListeners() {
  dom.modalOverlay.addEventListener('click', closeMenuDetail);
  dom.closeMenuDetail.addEventListener('click', closeMenuDetail);
  dom.addToCartModal.addEventListener('click', addToCartFromModal);
  dom.buyNowModal.addEventListener('click', buyNowFromModal);

  dom.minusQty.addEventListener('click', () => {
    state.quantity = Math.max(1, state.quantity - 1);
    dom.quantityInput.value = state.quantity;
    updateModalTotalPrice();
  });

  dom.plusQty.addEventListener('click', () => {
    state.quantity = Math.min(99, state.quantity + 1);
    dom.quantityInput.value = state.quantity;
    updateModalTotalPrice();
  });

  dom.quantityInput.addEventListener('input', (event) => {
    state.quantity = Math.max(1, Math.min(99, parseInt(event.target.value, 10) || 1));
    dom.quantityInput.value = state.quantity;
    updateModalTotalPrice();
  });

  dom.menuDetailModal.addEventListener('click', (event) => {
    const spiceButton = event.target.closest('[data-spice]');
    if (spiceButton) {
      dom.menuDetailModal.querySelectorAll('[data-spice]').forEach((btn) => btn.classList.remove('active'));
      spiceButton.classList.add('active');
      state.selectedSpice = spiceButton.dataset.spice;
      updateModalTotalPrice();
      return;
    }

    const toppingLabel = event.target.closest('[data-topping]');
    if (toppingLabel) {
      const checkbox = toppingLabel.querySelector('.topping-checkbox');
      if (checkbox) {
        checkbox.checked = !checkbox.checked;
        event.preventDefault();
        const toppingId = checkbox.value;
        if (checkbox.checked) {
          state.selectedToppings = [...new Set([...state.selectedToppings, toppingId])];
        } else {
          state.selectedToppings = state.selectedToppings.filter((id) => id !== toppingId);
        }
        updateModalTotalPrice();
      }
    }
  });
}

function bindEvents() {
  document.body.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id ? parseInt(button.dataset.id, 10) : null;
    const index = button.dataset.index ? parseInt(button.dataset.index, 10) : null;

    switch (action) {
      case 'wish':
        if (id !== null) addToWishlist(id);
        break;
      case 'detail':
        if (id !== null) openMenuDetail(id);
        break;
      case 'cart':
        if (id !== null) {
          addQuickCart(id);
          dom.cartPanel.classList.add('open');
        }
        break;
      case 'buy':
        if (id !== null) openMenuDetail(id);
        break;
      case 'removeWish':
        if (id !== null) removeFromWishlist(id);
        break;
      case 'remove':
        if (index !== null && state.cart[index]) {
          state.cart.splice(index, 1);
          saveState();
          renderCart();
          showToast('Item dihapus dari keranjang');
        }
        break;
      case 'decrement':
        if (index !== null && state.cart[index]) {
          state.cart[index].quantity = Math.max(1, state.cart[index].quantity - 1);
          saveState();
          renderCart();
        }
        break;
      case 'increment':
        if (index !== null && state.cart[index]) {
          state.cart[index].quantity += 1;
          saveState();
          renderCart();
        }
        break;
      default:
        break;
    }
  });

  dom.searchBtn.addEventListener('click', () => {
    state.search = dom.searchInput.value.trim();
    renderMenu();
  });

  dom.searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      state.search = dom.searchInput.value.trim();
      renderMenu();
    }
  });

  document.querySelectorAll('.filter-chip').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');
      state.filter = button.dataset.filter;
      renderMenu();
    });
  });

  dom.themeToggle.addEventListener('click', () => {
    state.dark = !state.dark;
    updateTheme();
    saveState();
  });

  dom.cartToggle.addEventListener('click', () => {
    dom.cartPanel.classList.toggle('open');
  });

  dom.wishlistToggle.addEventListener('click', () => {
    openSection('wishlistSection');
    renderWishlist();
    scrollIntoView('wishlistSection');
  });

  dom.profileToggle.addEventListener('click', () => {
    openSection('profile');
    renderProfile();
    scrollIntoView('profile');
  });

  dom.closeCart.addEventListener('click', () => dom.cartPanel.classList.remove('open'));

  document.getElementById('goToCheckout').addEventListener('click', () => {
    if (!state.cart.length) {
      showToast('Keranjang kosong. Tambahkan menu terlebih dahulu.');
      return;
    }
    state.checkoutSource = 'cart';
    state.directItem = null;
    openSection('checkout');
    renderCheckoutItems();
    scrollIntoView('checkout');
  });

  dom.heroOrderBtn.addEventListener('click', () => {
    if (menuItems.length) openMenuDetail(menuItems[0].id);
  });

  dom.navOrderBtn.addEventListener('click', () => {
    if (menuItems.length) openMenuDetail(menuItems[0].id);
  });

  dom.continueShopping.addEventListener('click', () => {
    dom.orderSuccessSection.classList.add('hidden');
    dom.checkoutSection.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  dom.profileForm.addEventListener('submit', handleProfileSave);
  dom.clearCartBtn.addEventListener('click', clearCart);

  if (dom.checkoutForm) {
    dom.checkoutForm.addEventListener('submit', handleCheckout);
  }

  document.querySelectorAll('.faq-item').forEach((item) => {
    item.querySelector('.faq-question').addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach((faq) => faq.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });

  document.querySelectorAll('nav a, .brand').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        event.preventDefault();
        const section = document.querySelector(href);
        if (section) {
          section.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  window.addEventListener('scroll', () => {
    dom.backTop.classList.toggle('show', window.scrollY > 500);
  });

  dom.backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  window.addEventListener('mousemove', (event) => {
    if (dom.heroBg) {
      const x = (event.clientX / window.innerWidth - 0.5) * 8;
      const y = (event.clientY / window.innerHeight - 0.5) * 8;
      dom.heroBg.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
    }
  });
}

function scrollIntoView(id) {
  const section = document.getElementById(id);
  if (section) section.scrollIntoView({ behavior: 'smooth' });
}

function handleProfileSave(event) {
  event.preventDefault();
  const name = dom.profileName.value.trim();
  const email = dom.profileEmail.value.trim();

  if (!name) {
    showToast('Nama tidak boleh kosong');
    return;
  }

  if (dom.profilePhoto.files.length) {
    const reader = new FileReader();
    reader.onload = (e) => {
      state.user = { name, email, photo: e.target.result };
      saveState();
      dom.profilePhotoPreview.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover;" />`;
      showToast('Profil berhasil disimpan');
    };
    reader.readAsDataURL(dom.profilePhoto.files[0]);
    return;
  }

  state.user = { name, email, photo: state.user.photo || '' };
  saveState();
  if (state.user.photo) {
    dom.profilePhotoPreview.innerHTML = `<img src="${state.user.photo}" style="width: 100%; height: 100%; object-fit: cover;" />`;
  }
  showToast('Profil berhasil disimpan');
}

function validateCheckoutForm() {
  const customerName = document.getElementById('customerName').value.trim();
  const customerPhone = document.getElementById('customerPhone').value.trim();
  const customerAddress = document.getElementById('customerAddress').value.trim();

  if (!customerName) {
    showToast('Nama tidak boleh kosong');
    return false;
  }
  if (!customerPhone || customerPhone.length < 10) {
    showToast('Nomor HP harus minimal 10 digit');
    return false;
  }
  if (!customerAddress) {
    showToast('Alamat tidak boleh kosong');
    return false;
  }
  if (!getCheckoutItems().length) {
    showToast('Keranjang kosong');
    return false;
  }

  return true;
}

function handleCheckout(event) {
  event.preventDefault();
  if (!validateCheckoutForm()) return;

  const items = getCheckoutItems();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + shippingFee;

  const order = {
    orderNumber: createOrderNumber(),
    customerName: document.getElementById('customerName').value.trim(),
    customerPhone: document.getElementById('customerPhone').value.trim(),
    customerAddress: document.getElementById('customerAddress').value.trim(),
    note: document.getElementById('customerNote').value.trim(),
    paymentMethod: document.getElementById('paymentMethod').value,
    items: items.map((item) => ({
      id: item.id,
      name: item.name,
      spice: item.spice,
      toppings: item.toppings.map((t) => t.name),
      price: item.price,
      quantity: item.quantity,
    })),
    subtotal,
    shipping: shippingFee,
    total,
    date: new Date().toISOString(),
  };

  state.orders.unshift(order);
  if (state.checkoutSource === 'cart') {
    state.cart = [];
  }
  state.directItem = null;
  state.checkoutSource = 'cart';

  saveState();
  renderCart();
  renderOrderHistory();

  dom.orderNumber.textContent = order.orderNumber;
  dom.orderInvoice.innerHTML = buildOrderInvoice(order);
  dom.whatsappButton.href = `https://wa.me/6281234567890?text=${encodeURIComponent(buildWhatsAppMessage(order))}`;
  dom.orderSuccessSection.classList.remove('hidden');
  dom.checkoutSection.classList.add('hidden');
  dom.orderSuccessSection.scrollIntoView({ behavior: 'smooth' });
  dom.checkoutForm.reset();
  renderCheckoutItems();
  showToast('Pesanan berhasil! Silakan cek detail pesanan Anda.');
}

function initCountdown() {
  const target = new Date();
  target.setDate(target.getDate() + 5);
  target.setHours(23, 59, 59, 999);

  function updateCountdown() {
    const now = new Date();
    const diff = target - now;
    if (diff <= 0) {
      dom.countdownDays.textContent = '00';
      dom.countdownHours.textContent = '00';
      dom.countdownMinutes.textContent = '00';
      dom.countdownSeconds.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    dom.countdownDays.textContent = String(days).padStart(2, '0');
    dom.countdownHours.textContent = String(hours).padStart(2, '0');
    dom.countdownMinutes.textContent = String(minutes).padStart(2, '0');
    dom.countdownSeconds.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function observeRevealElements() {
  const revealElements = document.querySelectorAll('.reveal:not(.show)');
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  }
  revealElements.forEach((element) => revealObserver.observe(element));
}

function init() {
  loadState();
  updateTheme();
  renderMenu();
  renderCart();
  renderOrderHistory();
  renderWishlist();
  renderProfile();
  renderPromoBanner();
  setupModalListeners();
  bindEvents();
  initCountdown();
  setInterval(() => {
    state.promoIndex = (state.promoIndex + 1) % promoSlides.length;
    renderPromoBanner();
  }, 7000);

  window.addEventListener('load', () => {
    const loader = document.getElementById('loadingScreen');
    if (loader) {
      setTimeout(() => loader.classList.add('hidden'), 1200);
    }
  });
}

window.addEventListener('DOMContentLoaded', init);
