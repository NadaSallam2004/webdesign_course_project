# Chapter & Co. — Online Bookstore

**Chapter & Co.** is an online bookstore for readers in Egypt. It is a student web project built with plain **HTML, CSS and JavaScript**: no frameworks, libraries or installs.

The design is meant to look like a calm, high-end editorial shop: warm ivory pages, deep burgundy and muted gold, elegant serif headings, and real book covers.

**Author:** Yousef Salah

![Chapter & Co. home page](screenshots/home.jpg)

---

## Table of contents

1. [How to run it](#how-to-run-it)
2. [Screenshots](#screenshots)
3. [Features](#features)
4. [Pages](#pages)
5. [Folder structure](#folder-structure)
6. [How the code works](#how-the-code-works)
7. [The data](#the-data)
8. [Design](#design)
9. [Try it yourself](#try-it-yourself)
10. [Publishing online](#publishing-online)
11. [Limitations and ideas for the future](#limitations-and-ideas-for-the-future)
12. [Credits](#credits)

---

## How to run it

1. Unzip the project folder.
2. Double-click **`index.html`**. It opens in any modern browser (Chrome, Edge, Firefox, Safari).

There is nothing to install. An internet connection is only needed for the fonts (Playfair Display and Inter from Google Fonts); without it the browser uses similar fonts.

---

## Screenshots

### Best sellers on the home page
![Best sellers with category tabs](screenshots/bestsellers.jpg)

### Shop: search, filters and sorting
![Shop page with filters](screenshots/shop.jpg)

### Book details
![Book page with two editions](screenshots/book.jpg)

### Shopping bag with a promo code
![Shopping bag](screenshots/cart.jpg)

### Checkout for Egypt, with form validation
![Checkout page showing error messages](screenshots/checkout.jpg)

### Play with us: Book Challenge
![Book Challenge question](screenshots/challenge.jpg)

### Play with us: Secret Gift
![Secret Gift box opened](screenshots/gift.jpg)

### On a phone
![Home, shop and book pages on a phone](screenshots/mobile.jpg)

---

## Features

### Shopping

- **16 real books** in 6 categories, with real cover photos.
- **Search** by title, author or category, with live results as you type in the header.
- **Filters** for category, maximum price, rating, best sellers only, and books on sale.
- **Sorting** by popularity, price (low to high, high to low), rating, or title A–Z.
- **Book details page** with the cover in 3D, description, rating, price and discount, quantity selector, and publisher, format, year, pages, language and ISBN.
- **Two editions** for *Harry Potter and the Philosopher's Stone*: click the small covers to switch.
- **Related books** under every book.

### Cart and checkout

- **Shopping bag** with quantity buttons, remove, a free-delivery progress bar and **promo codes**.
- **Wishlist**: save books with the heart icon and move them to the bag later.
- **Checkout for Egypt**:
  - all 27 governorates
  - city or district, street, building / floor / apartment, optional postal code
  - Egyptian mobile number check (`010`, `011`, `012`, `015`)
  - standard delivery (EGP 60, free over EGP 1,500) or express (EGP 150)
  - cash on delivery, card, or mobile wallet / InstaPay
- **Form validation**: every field shows a clear message under it if something is wrong.
- **Order confirmation** with order number, arrival date, address and payment.

Cart, wishlist and orders are **saved in the browser**, so they are still there after a refresh or when you move between pages.

### Play with us

Two small games in the **Play with us** menu:

- **Book Challenge**: 6 random questions about the books, 15 seconds each. *Who wrote this book? Which shelf is it on?* Score 5 or more to win the code **PLAYER15** (15% off). Answer with the mouse or keys 1–4.
- **Secret Gift**: pick one of three gift boxes. It shakes, opens and reveals a discount (10%, 15% or 20%; 20% is the rarest). Each visitor gets one gift.

### Interface details

- Works on phones, tablets and computers (responsive design).
- Mobile menu, search panel and filters drawer.
- Small animations: sections fade in on scroll, the bag icon bounces when you add a book, a message slides in at the bottom, and grey "skeleton" cards show while results load.
- Animations turn off for people who choose "reduce motion" in their system settings.

---

## Pages

| Page | What it shows |
| --- | --- |
| `index.html` | Home: hero, featured categories, best sellers (with tabs), new arrivals, special collection, games, reviews, about, newsletter |
| `shop.html` | All books with search, filters and sorting. `shop.html#fantasy` opens a category, `shop.html#bestsellers` opens best sellers |
| `book.html` | One book. The part after `#` is the book's id, e.g. `book.html#the-alchemist` |
| `cart.html` | Shopping bag, promo code and order summary |
| `wishlist.html` | Saved books |
| `checkout.html` | Contact, Egyptian address, delivery, payment, then the order confirmation |
| `challenge.html` | Book Challenge game |
| `gift.html` | Secret Gift game |

---

## Folder structure

```
chapter-html/
├── index.html          Home page
├── shop.html           Catalogue
├── book.html           Book details
├── cart.html           Shopping bag
├── wishlist.html       Saved books
├── checkout.html       Checkout and confirmation
├── challenge.html      Book Challenge game
├── gift.html           Secret Gift game
├── css/
│   └── style.css       All the design
├── js/
│   ├── data.js         Books, categories, promo codes, delivery prices, governorates
│   └── script.js       Everything interactive
├── images/             Book cover photos (17 .jpg files)
├── screenshots/        Pictures of the site used in this README
└── README.md           This file
```

Every page loads the same two scripts at the bottom: `data.js` first (the information), then `script.js` (what the site does with it).

---

## How the code works

### 1. One list of books

All books live in one array called `BOOKS` in `js/data.js`. Pages don't contain book HTML. JavaScript builds it from the array. For example, `bookCardHTML(book)` returns the HTML for one product card, and the shop page does:

```js
grid.innerHTML = list.map((book) => bookCardHTML(book)).join('');
```

So adding a book to the array makes it appear everywhere: shop, search, categories, games.

### 2. One script for every page

Each page tells the script which page it is:

```html
<body data-page="shop">
```

At the end of `script.js`, the right function runs for that page:

```js
const pages = { home: initHome, shop: initShop, book: initBook, cart: initCart,
                wishlist: initWishlist, checkout: initCheckout, quiz: initQuiz, gift: initGift };
pages[document.body.dataset.page]();
```

The header, menu, search and footer are also built in JavaScript (`renderHeader()` and `renderFooter()`), so they are written once instead of being copied into 8 files.

### 3. Saving data with localStorage

`localStorage` is a small storage space inside the browser. The site saves:

| Key | What it holds |
| --- | --- |
| `cart` | e.g. `[{ "id": "the-alchemist", "qty": 2 }]` |
| `wishlist` | list of book ids |
| `promo` | the promo code applied to the bag |
| `orders` | placed orders |
| `quizBest` | best Book Challenge score |
| `secretGift` | the gift this visitor already opened |

The helper functions `load(key)` and `save(key, value)` wrap it in `try/catch`, so the site still works if storage is blocked.

### 4. Main parts of `script.js`

| Section | Functions | What they do |
| --- | --- | --- |
| Helpers | `money()`, `findBook()`, `load()`, `save()`, `escapeHTML()` | Format prices, find books, save data, keep typed text safe |
| Cart & wishlist | `addToCart()`, `setQty()`, `removeFromCart()`, `cartTotals()`, `toggleWishlist()` | Change the bag and work out discount, delivery and total |
| Building HTML | `coverHTML()`, `starsHTML()`, `priceHTML()`, `bookCardHTML()` | Turn book data into covers, stars, prices and cards |
| Layout | `renderHeader()`, `renderFooter()`, `showToast()`, `searchBooks()` | Menu, search, footer and pop-up messages |
| Pages | `initHome()`, `initShop()`, `initBook()`, `initCart()`, `initWishlist()`, `initCheckout()`, `initQuiz()`, `initGift()` | The code for each page |

### 5. Filters and sorting

`initShop()` reads every filter, then keeps only the books that pass all of them:

```js
let list = searchBooks(query).filter((b) =>
  (cats.length === 0 || cats.includes(b.category)) &&
  b.price <= maxPrice &&
  b.rating >= minRating);
```

and sorts with `list.sort(...)`, for example by price: `list.sort((a, b) => a.price - b.price)`.

### 6. Form validation

In `initCheckout()`, each field has a rule that returns an error message or nothing:

```js
phone: (v) => /^(\+?20|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, ''))
  ? '' : 'Enter an Egyptian mobile number, e.g. 010 1234 5678',
```

If a rule fails, the message appears under the field and the field turns red. The order is only saved when every field is valid. Card fields are only checked if "Card" is chosen.

### 7. The games

- **Book Challenge** (`initQuiz()`): shuffles the books, builds 6 questions, and runs a 15-second timer with `setInterval`. It colours the right answer green and a wrong pick red, and shows the reward code at the end.
- **Secret Gift** (`initGift()`): each prize has a *weight*, so some come up more often. The chosen prize is saved in `localStorage` so a visitor can't keep opening boxes.

### 8. Book covers

Each book has an `image` (a photo in the `images` folder). Under the photo there is also a **backup cover drawn with CSS** using the book's colours. If a photo can't load, `onerror` removes it and the drawn cover shows instead, so the page never has an empty space.

---

## The data

The books are real, and the publisher, year, pages and ISBN match the edition shown on each cover. They were checked against Open Library and booksellers. Prices in EGP, ratings, discounts and reviews are **sample values** for the project.

| Category | Books |
| --- | --- |
| Fantasy | Harry Potter 1–7 (J. K. Rowling), A Court of Thorns and Roses (Sarah J. Maas) |
| Thriller | The Silent Patient (Alex Michaelides), The Housemaid (Freida McFadden) |
| Romance | It Ends with Us, November 9 (Colleen Hoover) |
| Fiction | The Alchemist (Paulo Coelho), The Midnight Library (Matt Haig) |
| Classics | Pride and Prejudice (Jane Austen) |
| Money & Business | The Psychology of Money (Morgan Housel) |

**To add a book:** put its cover in `images/`, then copy one book in `data.js` and change its details:

```js
{ id: 'my-book', title: 'My Book', author: 'Author Name', category: 'fiction',
  image: 'images/my-book.jpg',
  price: 450, rating: 4.5, reviews: 100, pages: 300, publisher: 'Publisher', year: 2024,
  format: 'Paperback', isbn: '9780000000000', bestseller: false, isNew: true,
  cover: { bg: '#542B35', ink: '#F8F5EF', accent: '#B49A70', layout: 'frame' },
  description: 'A short description of the book.' },
```

---

## Design

| | |
| --- | --- |
| Warm ivory (background) | `#F8F5EF` |
| Deep burgundy (main colour, buttons) | `#542B35` |
| Charcoal (text) | `#252321` |
| Muted gold (details) | `#B49A70` |
| Soft beige (cards) | `#EAE3D8` |
| Headings font | Playfair Display |
| Text font | Inter |
| Icons | Lucide (drawn as inline SVG) |

The colours are saved as CSS variables at the top of `style.css` (`--burgundy`, `--gold`…), so changing one value changes it across the whole site. `style.css` is split into 12 labelled sections: basics, buttons, header, covers, cards, home, shop, book page, cart and checkout, games, footer, animations and phone layout.

The layout uses **CSS Grid** and **Flexbox**. Two breakpoints adjust it for tablets (`max-width: 1000px`) and phones (`max-width: 600px`).

---

## Try it yourself

| What | Value |
| --- | --- |
| Promo codes | `CHAPTER10` (10%), `PLAYER15` (15%, from the Book Challenge), `GIFT10` / `GIFT15` / `GIFT20` (from the Secret Gift) |
| Test mobile number | `01012345678` |
| Test card | any 16 digits, e.g. `4242 4242 4242 4242`, expiry like `12/29`, CVC `123` |

To play the Secret Gift again, open the site in a private/incognito window, or clear the site's data in the browser.

**No real payment is ever taken.** This is a student project.

---

## Publishing online

The site is static (only files), so it can be hosted for free. For example, with **Netlify Drop**:

1. Go to `app.netlify.com/drop` and drag the project folder (or zip) onto the page.
2. Sign in and change the project name (e.g. to `chapter-and-co`) to get a link like `chapter-and-co.netlify.app`.
3. To update the site, drag the new folder onto the project's deploys page.

---

## Limitations and ideas for the future

**Limitations**
- Data is saved only in the visitor's own browser. Another device won't see the same cart or orders.
- There is no real login, payment or stock system.

**Ideas**
- A database and accounts (for example with Supabase or Firebase) so carts and orders are shared across devices.
- An admin page to add books, change prices and manage orders.
- Real payments through an Egyptian gateway such as Paymob or Fawry.
- An Arabic version of the site (right-to-left).
- Customer reviews that people can write themselves.

---

## Credits

- Book information: Open Library (openlibrary.org) and booksellers' listings.
- Cover images belong to their publishers and are used here only for a non-commercial student project.
- Icons: Lucide (lucide.dev), ISC licence.
- Fonts: Playfair Display and Inter, Google Fonts.
