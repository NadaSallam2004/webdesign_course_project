/* =========================================================
   script.js — everything interactive on Chapter & Co.
   Sections:
     1. Helpers (money, saving to localStorage)
     2. Cart & wishlist
     3. Building HTML for covers, stars and book cards
     4. Header, footer, search and toast messages
     5. One "init" function per page
   ========================================================= */


/* ---------- 1. Helpers ---------- */

// Shortcut for document.querySelector
const $ = (selector) => document.querySelector(selector);

// Format a number as Egyptian pounds, e.g. 1500 → "EGP 1,500"
function money(amount) {
  return 'EGP ' + Math.round(amount).toLocaleString('en-US');
}

// Find one book by its id
function findBook(id) {
  return BOOKS.find((book) => book.id === id);
}

// Read and write data in localStorage (the browser's small storage).
// try/catch keeps the site working if storage is blocked.
function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* storage not available — ignore */
  }
}

// Make user text safe before putting it inside HTML
function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}


/* ---------- 2. Cart & wishlist ---------- */
// The cart is saved as a list like: [{ id: 'palace-walk', qty: 2 }, ...]

function getCart() { return load('cart', []); }
function saveCart(cart) { save('cart', cart); updateCounts(); }

function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((line) => line.id === id);
  if (item) {
    item.qty += qty;           // already in the cart → add more
  } else {
    cart.push({ id, qty });    // new book → new line
  }
  saveCart(cart);
  bumpBagIcon();
  showToast('Added to your bag', findBook(id), 'View bag', 'cart.html');
}

function setQty(id, qty) {
  const cart = getCart().map((line) => (line.id === id ? { ...line, qty: Math.max(1, qty) } : line));
  saveCart(cart);
}

function removeFromCart(id) {
  saveCart(getCart().filter((line) => line.id !== id));
}

function cartCount() {
  return getCart().reduce((total, line) => total + line.qty, 0);
}

function cartSubtotal() {
  return getCart().reduce((total, line) => {
    const book = findBook(line.id);
    return book ? total + book.price * line.qty : total;
  }, 0);
}

// Works out discount, delivery and total for the cart
function cartTotals(method = 'standard') {
  const subtotal = cartSubtotal();
  const promo = load('promo', null);
  const percent = promo ? PROMO_CODES[promo] || 0 : 0;
  const discount = Math.round(subtotal * percent / 100);
  const afterDiscount = subtotal - discount;
  let shipping = 0;
  if (subtotal > 0) {
    if (method === 'express') shipping = SHIPPING.express;
    else shipping = afterDiscount >= SHIPPING.freeOver ? 0 : SHIPPING.standard;
  }
  return { subtotal, promo, discount, shipping, total: afterDiscount + shipping };
}

function getWishlist() { return load('wishlist', []); }

function toggleWishlist(id) {
  let list = getWishlist();
  const saved = list.includes(id);
  list = saved ? list.filter((x) => x !== id) : [...list, id];
  save('wishlist', list);
  updateCounts();
  // update every heart button for this book on the page
  document.querySelectorAll(`[data-wish="${id}"]`).forEach((btn) => btn.classList.toggle('is-saved', !saved));
  showToast(saved ? 'Removed from wishlist' : 'Saved to wishlist', findBook(id), saved ? '' : 'View wishlist', 'wishlist.html');
}


/* ---------- 3. Building HTML ---------- */

// Small Lucide icons (lucide.dev) drawn as inline SVG
const ICONS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  pin: '<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
};
function icon(name, size = 20) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

// A book cover.
// 1) The real cover photo comes from the images folder (book.image in data.js).
// 2) Under the photo there is a backup cover drawn with CSS. If the photo can't load,
//    onerror removes the <img> and the CSS cover shows instead.
// The optional "src" lets the book page show a second edition's cover.
function coverHTML(book, src = book.image) {
  const c = book.cover;
  const longTitle = book.title.length > 24 ? ' cover__title--long' : '';
  const letter = book.title.replace(/^The /, '')[0];
  return `
    <div class="cover cover--${c.layout}" style="--bg:${c.bg};--ink:${c.ink};--accent:${c.accent}" role="img" aria-label="${escapeHTML(book.title)} by ${escapeHTML(book.author)}, cover">
      <span class="cover__art">${c.layout === 'initial' ? letter : ''}</span>
      <span class="cover__title${longTitle}">${book.title}</span>
      <span class="cover__author">${book.author}</span>
      ${src ? `<img class="cover__photo" src="${src}" alt="" loading="lazy" onerror="this.remove()">` : ''}
    </div>`;
}

// Five stars, filled according to the rating
function starsHTML(rating) {
  const percent = (rating / 5) * 100;
  return `<span class="stars" aria-label="${rating} out of 5"><span class="stars__fill" style="width:${percent}%">★★★★★</span>★★★★★</span>`;
}

function priceHTML(book) {
  let html = `<span class="price">${money(book.price)}</span>`;
  if (book.oldPrice) {
    const off = Math.round((1 - book.price / book.oldPrice) * 100);
    html += ` <s class="price--old">${money(book.oldPrice)}</s> <span class="price--off">−${off}%</span>`;
  }
  return html;
}

// The product card used in grids (home, shop, wishlist, related)
function bookCardHTML(book, badge = '') {
  const saved = getWishlist().includes(book.id) ? ' is-saved' : '';
  if (!badge && book.oldPrice) badge = `<span class="badge badge--gold">−${Math.round((1 - book.price / book.oldPrice) * 100)}%</span>`;
  return `
    <article class="card">
      <div class="card__media">
        <a href="book.html#${book.id}" class="card__cover">${coverHTML(book)}</a>
        ${badge}
        <button class="card__wish${saved}" data-wish="${book.id}" aria-label="Save ${escapeHTML(book.title)} to wishlist">${icon('heart', 18)}</button>
        <button class="card__add" data-add="${book.id}">${icon('bag', 16)} Add to bag</button>
      </div>
      <div class="card__body">
        <p class="card__rating">${starsHTML(book.rating)} ${book.rating}</p>
        <a href="book.html#${book.id}" class="card__title">${book.title}</a>
        <p class="card__author">${book.author}</p>
        <div class="card__foot">
          <p>${priceHTML(book)}</p>
          <button class="card__plus" data-add="${book.id}" aria-label="Add ${escapeHTML(book.title)} to bag">${icon('plus', 17)}</button>
        </div>
      </div>
    </article>`;
}


/* ---------- 4. Header, footer, search, toast ---------- */

const NAV_LINKS = [
  ['index.html', 'Home'], ['shop.html', 'Shop'], ['shop.html#bestsellers', 'Best Sellers'], ['play', 'Play with us'], ['index.html#about', 'About'],
];
// The two games inside the "Play with us" menu
const PLAY_LINKS = [
  ['challenge.html', 'Book Challenge', 'Six questions, win 15% off'],
  ['gift.html', 'Secret Gift', 'Pick a box, reveal a surprise'],
];

function renderHeader() {
  const page = document.body.dataset.page;
  const links = NAV_LINKS.map(([href, label]) => {
    // "Play with us" is a dropdown menu with the two games under it
    if (href === 'play') {
      const active = page === 'quiz' || page === 'gift';
      return `
        <div class="dropdown">
          <button class="dropdown__toggle ${active ? 'is-active' : ''}" aria-haspopup="true">${label} ${icon('chevron', 14)}</button>
          <div class="dropdown__menu">
            ${PLAY_LINKS.map(([h, l, d]) => `<a href="${h}"><strong>${l}</strong><small>${d}</small></a>`).join('')}
          </div>
        </div>`;
    }
    const active = (page === 'home' && label === 'Home') || (page === 'shop' && label === 'Shop');
    return `<a href="${href}" class="${active ? 'is-active' : ''}">${label}</a>`;
  }).join('');

  $('#site-header').innerHTML = `
    <div class="topbar">Free delivery across Egypt on orders over ${money(SHIPPING.freeOver)} · <a href="gift.html">Play with us — open your secret gift</a></div>
    <div class="header">
      <div class="header__inner container">
        <button class="icon-btn header__menu" id="menu-open" aria-label="Open menu">${icon('menu', 22)}</button>
        <nav class="header__nav" aria-label="Main">${links}</nav>
        <a href="index.html" class="logo">CHAPTER <em>&amp;</em> CO.</a>
        <div class="header__icons">
          <button class="icon-btn" id="search-open" aria-label="Search">${icon('search')}</button>
          <a class="icon-btn" href="wishlist.html" aria-label="Wishlist">${icon('heart')}<span class="count" id="wish-count"></span></a>
          <a class="icon-btn" href="cart.html" aria-label="Shopping bag" id="bag-icon">${icon('bag')}<span class="count" id="cart-count"></span></a>
        </div>
      </div>
      <form class="search" id="search-panel" role="search">
        <div class="container search__inner">
          ${icon('search', 22)}
          <input id="search-input" type="search" placeholder="Search titles or authors" aria-label="Search books" autocomplete="off">
          <button type="button" class="icon-btn" id="search-close" aria-label="Close search">${icon('close')}</button>
        </div>
        <div class="container search__results" id="search-results"></div>
      </form>
    </div>
    <div class="drawer" id="menu">
      <div class="drawer__panel">
        <div class="drawer__top"><a href="index.html" class="logo">CHAPTER <em>&amp;</em> CO.</a><button class="icon-btn" id="menu-close" aria-label="Close menu">${icon('close', 22)}</button></div>
        ${NAV_LINKS.filter(([href]) => href !== 'play').map(([href, label]) => `<a href="${href}" class="drawer__link">${label}</a>`).join('')}
        <a href="wishlist.html" class="drawer__link">Wishlist</a>
        <p class="drawer__label">Play with us</p>
        ${PLAY_LINKS.map(([href, label]) => `<a href="${href}" class="drawer__link">${label}</a>`).join('')}
        <p class="drawer__label">Categories</p>
        <div class="drawer__cats">${CATEGORIES.map((c) => `<a href="shop.html#${c.id}">${c.name}</a>`).join('')}</div>
      </div>
    </div>
    <div class="toast" id="toast" role="status"></div>`;

  // Mobile menu open / close
  $('#menu-open').onclick = () => $('#menu').classList.add('is-open');
  $('#menu-close').onclick = () => $('#menu').classList.remove('is-open');
  $('#menu').onclick = (e) => { if (e.target.id === 'menu') $('#menu').classList.remove('is-open'); };

  // Search panel: live results while typing
  $('#search-open').onclick = () => { $('#search-panel').classList.add('is-open'); $('#search-input').focus(); };
  $('#search-close').onclick = () => $('#search-panel').classList.remove('is-open');
  $('#search-input').oninput = (e) => {
    const results = searchBooks(e.target.value).slice(0, 5);
    $('#search-results').innerHTML = e.target.value.trim()
      ? (results.length ? results.map((b) => `<a href="book.html#${b.id}" class="search__item"><span class="search__cover">${coverHTML(b)}</span><span><strong>${b.title}</strong><small>${b.author}</small></span><span>${money(b.price)}</span></a>`).join('') : '<p class="muted">No books found.</p>')
      : '';
  };
  // Pressing Enter opens the shop page with the search filled in
  $('#search-panel').onsubmit = (e) => {
    e.preventDefault();
    sessionStorage.setItem('search', $('#search-input').value);
    location.href = 'shop.html';
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#search-panel').classList.remove('is-open'); $('#menu').classList.remove('is-open'); } });

  updateCounts();
}

function renderFooter() {
  $('#site-footer').innerHTML = `
    <div class="footer container">
      <div>
        <a href="index.html" class="logo logo--light">CHAPTER <em>&amp;</em> CO.</a>
        <p>An independent bookshop for careful readers. Every title is chosen by a person, not an algorithm.</p>
        <p class="footer__line">${icon('pin', 16)} 14 Shagaret El Dor St, Zamalek, Cairo</p>
      </div>
      <div><h4>Shop</h4><a href="shop.html">All books</a><a href="shop.html#bestsellers">Best sellers</a><a href="wishlist.html">Wishlist</a><a href="cart.html">Your bag</a></div>
      <div><h4>Categories</h4>${CATEGORIES.map((c) => `<a href="shop.html#${c.id}">${c.name}</a>`).join('')}</div>
      <div><h4>Play with us</h4><a href="challenge.html">Book Challenge</a><a href="gift.html">Secret Gift</a><a href="index.html#about">About us</a></div>
    </div>
    <p class="footer__bottom container">© ${new Date().getFullYear()} Chapter &amp; Co. Student project — no real payments are taken.</p>`;
}

// Update the little numbers on the heart and bag icons
function updateCounts() {
  const c = cartCount(), w = getWishlist().length;
  if ($('#cart-count')) { $('#cart-count').textContent = c || ''; $('#cart-count').hidden = !c; }
  if ($('#wish-count')) { $('#wish-count').textContent = w || ''; $('#wish-count').hidden = !w; }
}

function bumpBagIcon() {
  const bag = $('#bag-icon');
  if (!bag) return;
  bag.classList.remove('bump');
  void bag.offsetWidth;        // restart the CSS animation
  bag.classList.add('bump');
}

// The small message that slides in at the bottom right
let toastTimer;
function showToast(title, book, linkText, linkHref) {
  const toast = $('#toast');
  if (!toast || !book) return;
  toast.innerHTML = `
    <span class="toast__cover">${coverHTML(book)}</span>
    <span class="toast__text"><small>${title}</small>${book.title}</span>
    ${linkText ? `<a href="${linkHref}">${linkText}</a>` : ''}`;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

// Search by title, author or category
function searchBooks(query) {
  const q = query.trim().toLowerCase();
  if (!q) return BOOKS;
  return BOOKS.filter((b) => (b.title + ' ' + b.author + ' ' + b.category).toLowerCase().includes(q));
}

// One click listener for the whole page handles every "add" and "heart" button
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  const wish = e.target.closest('[data-wish]');
  if (add) addToCart(add.dataset.add);
  if (wish) toggleWishlist(wish.dataset.wish);
});

// Fade sections in as they scroll into view
function revealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-in')); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  items.forEach((el) => observer.observe(el));
}


/* ---------- 5. Pages ---------- */

/* HOME ------------------------------------------------- */
function initHome() {
  // Hero books
  ['pride-and-prejudice', 'harry-potter-1', 'the-alchemist'].forEach((id, i) => {
    $(`#hero-book-${i + 1}`).innerHTML = coverHTML(findBook(id));
  });
  const month = findBook('the-silent-patient');
  $('#book-of-month').innerHTML = `<span class="botm__cover">${coverHTML(month)}</span><span><small>Book of the month</small><strong>${month.title}</strong>${starsHTML(month.rating)}</span>`;
  $('#book-of-month').href = `book.html#${month.id}`;

  // Category cards, each with three fanned covers
  $('#collections').innerHTML = CATEGORIES.map((cat, i) => {
    const books = BOOKS.filter((b) => b.category === cat.id).slice(0, 3);
    return `
      <a href="shop.html#${cat.id}" class="collection ${i < 2 ? 'collection--big' : ''} reveal" style="background:${cat.color}">
        <h3>${cat.name}</h3>
        <p>${cat.text}</p>
        <span class="link">${BOOKS.filter((b) => b.category === cat.id).length} titles ${icon('arrow', 14)}</span>
        <span class="collection__books">${books.map((b) => `<span class="collection__book">${coverHTML(b)}</span>`).join('')}</span>
      </a>`;
  }).join('');

  // Best sellers with category tabs
  const tabs = [{ id: 'all', name: 'All' }, ...CATEGORIES];
  $('#bestseller-tabs').innerHTML = tabs.map((t) => `<button data-tab="${t.id}" class="${t.id === 'all' ? 'is-active' : ''}">${t.name}</button>`).join('');
  function showBestsellers(tab) {
    const list = BOOKS.filter((b) => b.bestseller && (tab === 'all' || b.category === tab)).slice(0, 8);
    $('#bestsellers').innerHTML = list.length ? list.map((b) => bookCardHTML(b)).join('') : '<p class="muted">No best sellers in this category yet.</p>';
  }
  $('#bestseller-tabs').onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    document.querySelectorAll('#bestseller-tabs button').forEach((b) => b.classList.toggle('is-active', b === btn));
    showBestsellers(btn.dataset.tab);
  };
  showBestsellers('all');

  // New arrivals: horizontal scrolling row
  $('#new-arrivals').innerHTML = BOOKS.filter((b) => b.isNew).map((b) => `
    <article class="arrival">
      <a href="book.html#${b.id}" class="arrival__media"><span class="badge">NEW</span>${coverHTML(b)}</a>
      <div class="arrival__body">
        <small class="muted">${b.year} · ${b.pages} pages</small>
        <a href="book.html#${b.id}" class="arrival__title">${b.title}</a>
        <p class="muted">${b.author}</p>
        <p class="arrival__text">${b.description}</p>
        <div class="arrival__foot"><span>${priceHTML(b)}</span><button class="btn btn--small" data-add="${b.id}">${icon('bag', 15)} Add</button></div>
      </div>
    </article>`).join('');
  const row = $('#new-arrivals');
  $('#arrivals-prev').onclick = () => row.scrollBy({ left: -row.clientWidth * 0.8, behavior: 'smooth' });
  $('#arrivals-next').onclick = () => row.scrollBy({ left: row.clientWidth * 0.8, behavior: 'smooth' });

  // Special collection banner
  $('#edit-books').innerHTML = ['harry-potter-3', 'a-court-of-thorns-and-roses', 'harry-potter-7', 'the-midnight-library', 'harry-potter-6']
    .map((id) => `<a href="book.html#${id}" class="edit__book">${coverHTML(findBook(id))}</a>`).join('');

  // "Play with us" section
  $('#quiz-books').innerHTML = ['harry-potter-4', 'the-silent-patient', 'the-psychology-of-money']
    .map((id) => `<span class="mystery">${coverHTML(findBook(id))}<span class="mystery__q">?</span></span>`).join('');

  // Newsletter form with a simple email check
  $('#newsletter').onsubmit = (e) => {
    e.preventDefault();
    const email = $('#newsletter-email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      $('#newsletter-msg').textContent = 'Please enter a valid email address.';
      $('#newsletter-msg').className = 'form-msg is-error';
      return;
    }
    $('#newsletter').innerHTML = `<p class="success">${icon('check')} Thank you — your first letter arrives next month.</p>`;
  };
}

/* SHOP ------------------------------------------------- */
function initShop() {
  // Fill the category checkboxes
  $('#filter-categories').innerHTML = CATEGORIES.map((c) => `
    <label class="check"><input type="checkbox" value="${c.id}"><span>${c.name}</span><small>${BOOKS.filter((b) => b.category === c.id).length}</small></label>`).join('');

  // The address can open the shop on a category, e.g. shop.html#fantasy, or best sellers
  function applyHash() {
    const hash = location.hash.slice(1);
    document.querySelectorAll('#filter-categories input').forEach((box) => { box.checked = box.value === hash; });
    $('#sort').value = hash === 'bestsellers' ? 'popular' : 'featured';
    $('#only-bestsellers').checked = hash === 'bestsellers';
    $('#shop-title').textContent = hash === 'bestsellers' ? 'Best Sellers' : (CATEGORIES.find((c) => c.id === hash)?.name || 'All Books');
    render();
  }

  // Search typed in the header on another page
  const fromHeader = sessionStorage.getItem('search');
  if (fromHeader) { $('#shop-search').value = fromHeader; sessionStorage.removeItem('search'); }

  function render() {
    const query = $('#shop-search').value;
    const cats = [...document.querySelectorAll('#filter-categories input:checked')].map((box) => box.value);
    const maxPrice = Number($('#price-range').value);
    const minRating = Number($('#min-rating').value);
    const onlyBest = $('#only-bestsellers').checked;
    const onSale = $('#on-sale').checked;
    $('#price-value').textContent = money(maxPrice);

    let list = searchBooks(query).filter((b) =>
      (cats.length === 0 || cats.includes(b.category)) &&
      b.price <= maxPrice &&
      b.rating >= minRating &&
      (!onlyBest || b.bestseller) &&
      (!onSale || b.oldPrice));

    // Sorting
    const sort = $('#sort').value;
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    if (sort === 'popular') list.sort((a, b) => b.reviews - a.reviews);
    if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title));

    $('#result-count').textContent = `${list.length} ${list.length === 1 ? 'book' : 'books'}`;
    const grid = $('#shop-grid');

    // Show grey skeleton cards for a moment, then the real results
    grid.innerHTML = Array(6).fill('<div class="skeleton-card"><div class="skeleton"></div><div class="skeleton skeleton--line"></div><div class="skeleton skeleton--short"></div></div>').join('');
    clearTimeout(render.timer);
    render.timer = setTimeout(() => {
      grid.innerHTML = list.length
        ? list.map((b) => bookCardHTML(b, b.isNew ? '<span class="badge">NEW</span>' : '')).join('')
        : '<div class="empty"><h3>Nothing on this shelf yet</h3><p class="muted">Try removing a filter.</p></div>';
    }, 250);
  }

  // Re-render whenever any filter changes
  $('#filters').addEventListener('input', render);
  $('#shop-search').addEventListener('input', render);
  $('#sort').addEventListener('change', render);
  $('#clear-filters').onclick = () => { $('#filters').reset(); $('#shop-search').value = ''; $('#price-value').textContent = money(1000); history.replaceState(null, '', 'shop.html'); applyHash(); };
  $('#filters-toggle').onclick = () => $('#filters').classList.toggle('is-open');
  window.addEventListener('hashchange', applyHash);
  applyHash();
}

/* BOOK DETAILS ----------------------------------------- */
function initBook() {
  const book = findBook(location.hash.slice(1)) || BOOKS[0];   // book.html#palace-walk
  const cat = CATEGORIES.find((c) => c.id === book.category);
  document.title = `${book.title} — Chapter & Co.`;
  let qty = 1;

  $('#book').innerHTML = `
    <nav class="crumbs"><a href="index.html">Home</a> / <a href="shop.html#${cat.id}">${cat.name}</a> / <span>${book.title}</span></nav>
    <div class="book">
      <div class="book__stage" style="background:${cat.color}">
        <div class="book__3d" id="main-cover">${coverHTML(book)}</div>
        ${book.image2 ? `<div class="editions">
          <button class="is-active" data-src="${book.image}">${coverHTML(book)}<span>Classic</span></button>
          <button data-src="${book.image2}">${coverHTML(book, book.image2)}<span>Adult edition</span></button>
        </div>` : ''}
      </div>
      <div class="book__info">
        <a href="shop.html#${cat.id}" class="eyebrow-link">${cat.name}</a>
        <h1>${book.title}</h1>
        <p class="book__author">by <strong>${book.author}</strong></p>
        <p class="book__rating">${starsHTML(book.rating)} <strong>${book.rating}</strong> · ${book.reviews.toLocaleString()} ratings</p>
        <div class="book__price">${priceHTML(book)}</div>
        <p class="book__desc">${book.description}</p>
        <div class="book__buy">
          <div class="qty"><button id="qty-minus" aria-label="Fewer">${icon('minus', 16)}</button><span id="qty">1</span><button id="qty-plus" aria-label="More">${icon('plus', 16)}</button></div>
          <button class="btn" id="add-main">${icon('bag', 18)} Add to bag</button>
          <button class="btn btn--outline card__wish-inline ${getWishlist().includes(book.id) ? 'is-saved' : ''}" data-wish="${book.id}">${icon('heart', 18)} Wishlist</button>
        </div>
        <p class="book__note">${icon('truck', 18)} Delivery anywhere in Egypt · free over ${money(SHIPPING.freeOver)}</p>
        <table class="specs">
          <tr><th>Publisher</th><td>${book.publisher}</td></tr>
          <tr><th>Format</th><td>${book.format}</td></tr>
          <tr><th>Published</th><td>${book.year}</td></tr>
          <tr><th>Pages</th><td>${book.pages}</td></tr>
          <tr><th>Language</th><td>English</td></tr>
          <tr><th>ISBN</th><td>${book.isbn}</td></tr>
        </table>
      </div>
    </div>`;

  // Two editions? Clicking a small cover swaps the big one
  document.querySelectorAll('.editions button').forEach((btn) => {
    btn.onclick = () => {
      $('#main-cover').innerHTML = coverHTML(book, btn.dataset.src);
      document.querySelectorAll('.editions button').forEach((b) => b.classList.toggle('is-active', b === btn));
    };
  });

  // Quantity buttons
  $('#qty-minus').onclick = () => { qty = Math.max(1, qty - 1); $('#qty').textContent = qty; };
  $('#qty-plus').onclick = () => { qty = Math.min(20, qty + 1); $('#qty').textContent = qty; };
  $('#add-main').onclick = () => addToCart(book.id, qty);

  // Related: same category first
  const related = BOOKS.filter((b) => b.id !== book.id && b.category === book.category)
    .concat(BOOKS.filter((b) => b.category !== book.category)).slice(0, 4);
  $('#related').innerHTML = related.map((b) => bookCardHTML(b)).join('');

  // Opening another book from "related" only changes the #hash, so reload the page
  window.addEventListener('hashchange', () => location.reload());
}

/* CART ------------------------------------------------- */
function initCart() {
  function render() {
    const cart = getCart();
    if (cart.length === 0) {
      $('#cart').innerHTML = `<div class="empty"><h3>Your bag is empty</h3><p class="muted">Every great reading list starts with one book.</p><a href="shop.html" class="btn">Browse books ${icon('arrow', 16)}</a></div>`;
      return;
    }
    const t = cartTotals();
    const toFree = Math.max(0, SHIPPING.freeOver - (t.subtotal - t.discount));
    $('#cart').innerHTML = `
      <div class="cart">
        <div>
          <div class="freebar">
            <p>${toFree > 0 ? `Add <strong>${money(toFree)}</strong> more for free delivery` : 'You have free delivery'}</p>
            <div class="freebar__track"><div style="width:${Math.min(100, ((t.subtotal - t.discount) / SHIPPING.freeOver) * 100)}%"></div></div>
          </div>
          ${cart.map((line) => {
            const b = findBook(line.id);
            if (!b) return '';
            return `
              <div class="line">
                <a href="book.html#${b.id}" class="line__cover">${coverHTML(b)}</a>
                <div>
                  <a href="book.html#${b.id}" class="line__title">${b.title}</a>
                  <p class="muted">${b.author}</p>
                  <div class="line__actions">
                    <div class="qty"><button data-minus="${b.id}" aria-label="Fewer">${icon('minus', 15)}</button><span>${line.qty}</span><button data-plus="${b.id}" aria-label="More">${icon('plus', 15)}</button></div>
                    <button class="text-btn" data-remove="${b.id}">${icon('trash', 15)} Remove</button>
                  </div>
                </div>
                <p class="line__price">${money(b.price * line.qty)}</p>
              </div>`;
          }).join('')}
        </div>
        <aside class="summary">
          <h3>Order summary</h3>
          <p><span>Subtotal</span><span>${money(t.subtotal)}</span></p>
          ${t.promo ? `<p class="accent"><span>Promo ${t.promo} <button class="text-btn" id="remove-promo">remove</button></span><span>−${money(t.discount)}</span></p>` : ''}
          <p><span>Delivery</span><span>${t.shipping ? money(t.shipping) : 'Free'}</span></p>
          <p class="summary__total"><span>Total</span><span>${money(t.total)}</span></p>
          ${t.promo ? '' : `<form id="promo-form" class="promo"><input id="promo-input" placeholder="Promo code" aria-label="Promo code"><button class="btn btn--outline">Apply</button></form><p class="form-msg" id="promo-msg"></p>`}
          <a href="checkout.html" class="btn btn--full">Checkout</a>
          <p class="muted small">Prices include VAT. Delivery to all 27 governorates.</p>
        </aside>
      </div>`;
  }

  // Clicks inside the cart: + / − / remove / promo
  $('#cart').addEventListener('click', (e) => {
    const plus = e.target.closest('[data-plus]'), minus = e.target.closest('[data-minus]'), remove = e.target.closest('[data-remove]');
    const qtyOf = (id) => getCart().find((l) => l.id === id).qty;
    if (plus) setQty(plus.dataset.plus, qtyOf(plus.dataset.plus) + 1);
    if (minus) setQty(minus.dataset.minus, qtyOf(minus.dataset.minus) - 1);
    if (remove) removeFromCart(remove.dataset.remove);
    if (e.target.id === 'remove-promo') save('promo', null);
    if (plus || minus || remove || e.target.id === 'remove-promo') render();
  });
  $('#cart').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = $('#promo-input').value.trim().toUpperCase();
    if (PROMO_CODES[code]) { save('promo', code); render(); }
    else { $('#promo-msg').textContent = 'That code is not valid. Try CHAPTER10.'; $('#promo-msg').className = 'form-msg is-error'; }
  });
  render();
}

/* WISHLIST --------------------------------------------- */
function initWishlist() {
  function render() {
    const books = getWishlist().map(findBook).filter(Boolean);
    $('#wishlist').innerHTML = books.length
      ? `<div class="grid">${books.map((b) => bookCardHTML(b)).join('')}</div>`
      : `<div class="empty"><h3>Nothing saved yet</h3><p class="muted">Tap the heart on any book to keep it here.</p><a href="shop.html" class="btn">Browse books ${icon('arrow', 16)}</a></div>`;
  }
  // when a heart is clicked here, redraw the list after the toggle runs
  document.addEventListener('click', (e) => { if (e.target.closest('[data-wish]')) setTimeout(render, 0); });
  render();
}

/* CHECKOUT --------------------------------------------- */
function initCheckout() {
  if (getCart().length === 0) {
    $('#checkout').innerHTML = `<div class="empty"><h3>Your bag is empty</h3><a href="shop.html" class="btn">Browse books</a></div>`;
    return;
  }
  // Fill the governorate list
  $('#governorate').innerHTML = GOVERNORATES.map((g) => `<option>${g}</option>`).join('');

  function renderSummary() {
    const method = document.querySelector('input[name="shipping"]:checked').value;
    const t = cartTotals(method);
    $('#checkout-summary').innerHTML = `
      ${getCart().map((l) => { const b = findBook(l.id); return `<div class="mini"><span class="mini__cover">${coverHTML(b)}<b>${l.qty}</b></span><span>${b.title}<small>${b.author}</small></span><span>${money(b.price * l.qty)}</span></div>`; }).join('')}
      <p><span>Subtotal</span><span>${money(t.subtotal)}</span></p>
      ${t.promo ? `<p class="accent"><span>Promo ${t.promo}</span><span>−${money(t.discount)}</span></p>` : ''}
      <p><span>Delivery</span><span>${t.shipping ? money(t.shipping) : 'Free'}</span></p>
      <p class="summary__total"><span>Total</span><span>${money(t.total)}</span></p>`;
  }

  // Clear a field's error message as soon as the user edits it
  $('#checkout-form').addEventListener('input', (e) => {
    if (e.target.classList.contains('is-invalid')) {
      e.target.classList.remove('is-invalid');
      e.target.nextElementSibling.textContent = '';
    }
  });

  // Show card fields only when "Card" is chosen
  $('#checkout-form').addEventListener('change', (e) => {
    if (e.target.name === 'payment') $('#card-fields').hidden = e.target.value !== 'card';
    if (e.target.name === 'shipping') renderSummary();
  });
  renderSummary();

  // Each rule returns an error message, or '' if the field is fine
  const rules = {
    firstName: (v) => v.trim() ? '' : 'Please enter your first name',
    lastName: (v) => v.trim() ? '' : 'Please enter your last name',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email',
    phone: (v) => /^(\+?20|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter an Egyptian mobile number, e.g. 010 1234 5678',
    city: (v) => v.trim() ? '' : 'Please enter your city or district',
    street: (v) => v.trim().length >= 3 ? '' : 'Please enter your street',
    building: (v) => v.trim() ? '' : 'Building, floor and apartment',
    postal: (v) => !v.trim() || /^\d{5}$/.test(v.trim()) ? '' : 'Egyptian postal codes have 5 digits',
  };
  const cardRules = {
    cardName: (v) => v.trim().length >= 3 ? '' : 'Name as written on the card',
    cardNumber: (v) => /^\d{16}$/.test(v.replace(/\s/g, '')) ? '' : 'Card number must be 16 digits',
    cardExpiry: (v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v) ? '' : 'Use MM/YY',
    cardCvc: (v) => /^\d{3}$/.test(v) ? '' : '3 digits on the back',
  };

  // Format card number as "4242 4242 4242 4242" while typing
  $('#cardNumber').oninput = (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); };
  $('#cardExpiry').oninput = (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; };

  $('#checkout-form').onsubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const payment = form.payment.value;
    const allRules = payment === 'card' ? { ...rules, ...cardRules } : rules;
    let firstError = null;

    // Check every field and show its message under it
    for (const name in allRules) {
      const input = form[name];
      const message = allRules[name](input.value);
      input.classList.toggle('is-invalid', !!message);
      input.nextElementSibling.textContent = message;
      if (message && !firstError) firstError = input;
    }
    if (firstError) { firstError.focus(); return; }

    // Everything is valid → save the order
    const method = form.shipping.value;
    const t = cartTotals(method);
    const order = {
      number: 'CC-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toISOString(),
      name: form.firstName.value + ' ' + form.lastName.value,
      address: `${form.street.value}, ${form.building.value}, ${form.city.value}, ${form.governorate.value}, Egypt`,
      items: getCart(), total: t.total, shipping: method,
      payment: { cod: 'Cash on delivery', card: 'Card', wallet: 'Mobile wallet' }[payment],
    };
    const orders = load('orders', []);
    orders.unshift(order);
    save('orders', orders);
    save('promo', null);
    saveCart([]);

    // Show the confirmation
    const days = method === 'express' ? 1 : ['Cairo', 'Giza'].includes(form.governorate.value) ? 3 : 5;
    const arrival = new Date(Date.now() + days * 86400000).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#checkout').innerHTML = `
      <div class="confirm">
        <span class="confirm__tick">${icon('check', 36)}</span>
        <p class="eyebrow-link">Order ${order.number}</p>
        <h1>Thank you, ${escapeHTML(form.firstName.value)}.</h1>
        <p class="muted">Your books are being wrapped in our Zamalek shop.</p>
        <div class="confirm__facts">
          <div><small>Arriving by</small>${arrival}</div>
          <div><small>Deliver to</small>${escapeHTML(order.address)}</div>
          <div><small>Payment</small>${order.payment} · ${money(order.total)}</div>
        </div>
        <a href="shop.html" class="btn">Keep browsing ${icon('arrow', 16)}</a>
      </div>`;
    window.scrollTo(0, 0);
  };
}

/* BOOK CHALLENGE (quiz game) ------------------------------------------------- */
function initQuiz() {
  const ROUNDS = 6, SECONDS = 15, WIN_SCORE = 5, CODE = 'PLAYER15';
  let questions = [], round = 0, score = 0, timeLeft = SECONDS, timer = null, answered = false;

  // Shuffle an array (Fisher–Yates)
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Build 6 random questions from the catalogue
  function makeQuestions() {
    const authors = [...new Set(BOOKS.map((b) => b.author))];
    return shuffle(BOOKS).slice(0, ROUNDS).map((book, i) => {
      if (i % 3 === 1) {
        // Which shelf (category) is this book on?
        const wrong = shuffle(CATEGORIES.filter((c) => c.id !== book.category)).slice(0, 3).map((c) => c.name);
        const right = CATEGORIES.find((c) => c.id === book.category).name;
        return { book, text: `Which shelf would you find <em>${book.title}</em> on?`, options: shuffle([right, ...wrong]), answer: right };
      }
      // Who wrote this book?
      const wrong = shuffle(authors.filter((a) => a !== book.author)).slice(0, 3);
      return { book, text: `Who wrote <em>${book.title}</em>?`, options: shuffle([book.author, ...wrong]), answer: book.author };
    });
  }

  function start() {
    questions = makeQuestions();
    round = 0; score = 0;
    if (document.activeElement) document.activeElement.blur();
    $('#quiz-intro').hidden = true;
    $('#quiz-end').hidden = true;
    $('#quiz-play').hidden = false;
    showQuestion();
  }

  function showQuestion() {
    const q = questions[round];
    answered = false;
    timeLeft = SECONDS;
    $('#quiz-progress').textContent = `Question ${round + 1} of ${ROUNDS}`;
    $('#quiz-score').textContent = `Score ${score}`;
    $('#quiz-cover').innerHTML = coverHTML(q.book);
    $('#quiz-question').innerHTML = q.text;
    $('#quiz-options').innerHTML = q.options.map((opt, i) => `<button class="option" data-option="${escapeHTML(opt)}"><b>${i + 1}</b>${opt}</button>`).join('');
    $('#quiz-feedback').innerHTML = '';
    $('#quiz-dots').innerHTML = questions.map((_, i) => `<span class="${i < round ? 'done' : i === round ? 'now' : ''}"></span>`).join('');
    updateTimer();
    clearInterval(timer);
    timer = setInterval(() => {
      timeLeft--;
      updateTimer();
      if (timeLeft <= 0) choose(null);       // time ran out
    }, 1000);
  }

  function updateTimer() {
    $('#quiz-timer').style.width = (timeLeft / SECONDS) * 100 + '%';
    $('#quiz-timer').classList.toggle('is-low', timeLeft <= 5);
    $('#quiz-seconds').textContent = timeLeft + 's';
  }

  function choose(option) {
    if (answered) return;
    answered = true;
    clearInterval(timer);
    const q = questions[round];
    const correct = option === q.answer;
    if (correct) score++;
    // Colour the buttons: green for the right answer, red for a wrong pick
    document.querySelectorAll('.option').forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.option === q.answer) btn.classList.add('is-right');
      else if (btn.dataset.option === option) btn.classList.add('is-wrong');
    });
    const label = correct ? '<strong class="ok">Correct!</strong>' : option === null ? '<strong class="bad">Time’s up.</strong>' : '<strong class="bad">Not quite.</strong>';
    $('#quiz-feedback').innerHTML = `<p>${label} <a href="book.html#${q.book.id}">${q.book.title}</a> · ${q.book.author}</p>
      <button class="btn" id="quiz-next">${round + 1 === ROUNDS ? 'See your score' : 'Next question'} ${icon('arrow', 16)}</button>`;
    $('#quiz-score').textContent = `Score ${score}`;
    $('#quiz-next').onclick = next;
  }

  function next() {
    round++;
    if (round < ROUNDS) showQuestion(); else finish();
  }

  function finish() {
    $('#quiz-play').hidden = true;
    $('#quiz-end').hidden = false;
    const best = Math.max(score, load('quizBest', 0));
    save('quizBest', best);
    const won = score >= WIN_SCORE;
    $('#quiz-end').innerHTML = `
      <p class="eyebrow-link">Challenge complete</p>
      <p class="big-score">${score}<span>/${ROUNDS}</span></p>
      <h2>${score === ROUNDS ? 'A perfect shelf. Bravo!' : won ? 'Well read!' : 'Good try — play again?'}</h2>
      ${won
        ? `<div class="reward"><small>Your reward: 15% off</small><strong>${CODE}</strong><button class="btn" id="apply-code">Apply to my bag</button></div>`
        : `<p class="muted">Score ${WIN_SCORE} or more to win 15% off. The questions change every game.</p>`}
      <div class="row-center"><button class="btn btn--outline" id="quiz-again">Play again</button><a class="btn btn--ghost" href="shop.html">Browse books</a></div>
      <p class="muted small">Your best score: ${best}/${ROUNDS}</p>`;
    $('#quiz-again').onclick = start;
    if (won) $('#apply-code').onclick = (e) => { save('promo', CODE); e.target.textContent = 'Applied ✓'; e.target.disabled = true; };
  }

  // Click an answer, or press keys 1–4
  $('#quiz-options').addEventListener('click', (e) => { const b = e.target.closest('.option'); if (b) choose(b.dataset.option); });
  document.addEventListener('keydown', (e) => {
    if ($('#quiz-play').hidden) return;
    const n = Number(e.key);
    if (!answered && n >= 1 && n <= 4) choose(questions[round].options[n - 1]);
    else if (answered && e.key === 'Enter') { e.preventDefault(); next(); }   // preventDefault stops Enter also "clicking" a focused button
  });
  $('#quiz-start').onclick = start;
  const best = load('quizBest', 0);
  if (best) $('#quiz-best').textContent = `Your best score: ${best}/${ROUNDS}`;
  $('#quiz-art').innerHTML = ['the-midnight-library', 'the-housemaid', 'it-ends-with-us']
    .map((id) => `<span class="mystery">${coverHTML(findBook(id))}<span class="mystery__q">?</span></span>`).join('');
}


/* SECRET GIFT ------------------------------------------ */
function initGift() {
  // The possible surprises. "weight" = how often each one comes up.
  const PRIZES = [
    { code: 'GIFT10', title: '10% off your order', text: 'A little something for your next book.', weight: 5 },
    { code: 'GIFT15', title: '15% off your order', text: 'Nice pick! Treat yourself to a new story.', weight: 3 },
    { code: 'GIFT20', title: '20% off your order', text: 'The best box of all. Lucky you!', weight: 1 },
  ];

  // Choose a prize at random, using the weights
  function randomPrize() {
    const total = PRIZES.reduce((sum, p) => sum + p.weight, 0);
    let r = Math.random() * total;
    return PRIZES.find((p) => (r -= p.weight) < 0) || PRIZES[0];
  }

  // Draw the three wrapped boxes, each in a different colour
  const colours = ['burgundy', 'gold', 'charcoal'];
  $('#gifts').innerHTML = colours.map((c, i) => `
    <button class="gift gift--${c}" data-gift="${i}" aria-label="Open gift box ${i + 1}">
      <span class="gift__lid"><span class="gift__bow"></span></span>
      <span class="gift__box"></span>
    </button>`).join('');

  // Show the prize card under the boxes
  function reveal(prize, boxIndex, animate) {
    document.querySelectorAll('.gift').forEach((box, i) => {
      box.disabled = true;
      box.classList.toggle('is-open', i === boxIndex);
      box.classList.toggle('is-dim', i !== boxIndex);
    });
    const applied = load('promo', null) === prize.code;
    $('#gift-result').innerHTML = `
      <div class="reward ${animate ? 'reward--pop' : ''}">
        <small>${icon('gift', 16)} Your secret gift</small>
        <h2>${prize.title}</h2>
        <p class="muted">${prize.text}</p>
        <strong>${prize.code}</strong>
        <button class="btn" id="apply-gift" ${applied ? 'disabled' : ''}>${applied ? 'Applied to your bag ✓' : 'Apply to my bag'}</button>
        <p class="muted small" style="margin-top:14px">One gift per visitor. Use it at checkout.</p>
      </div>`;
    $('#apply-gift').onclick = (e) => { save('promo', prize.code); e.target.textContent = 'Applied to your bag ✓'; e.target.disabled = true; };
  }

  // Already opened a box before? Show the same gift again (saved in localStorage)
  const saved = load('secretGift', null);
  if (saved) {
    reveal(PRIZES.find((p) => p.code === saved.code) || PRIZES[0], saved.box, false);
    $('#gift-hint').textContent = 'You already opened your gift. Here it is again:';
    return;
  }

  // Click a box → it shakes, opens, and shows the prize
  $('#gifts').onclick = (e) => {
    const box = e.target.closest('.gift');
    if (!box || box.disabled) return;
    const index = Number(box.dataset.gift);
    const prize = randomPrize();
    box.classList.add('is-shaking');
    document.querySelectorAll('.gift').forEach((b) => { b.disabled = true; });
    setTimeout(() => {
      save('secretGift', { code: prize.code, box: index });
      $('#gift-hint').textContent = 'You opened your gift!';
      reveal(prize, index, true);
    }, 700);
  };
}


/* ---------- Start: run the right code for this page ---------- */
renderHeader();
renderFooter();
const pages = { home: initHome, shop: initShop, book: initBook, cart: initCart, wishlist: initWishlist, checkout: initCheckout, quiz: initQuiz, gift: initGift };
const page = document.body.dataset.page;
if (pages[page]) pages[page]();
revealOnScroll();
