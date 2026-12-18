# Chapter & Co. — Online Bookstore (HTML, CSS, JavaScript)

An online bookstore for Egypt, built with plain HTML, CSS and JavaScript. You don't need to install anything: open `index.html` in a browser.

## Files

```
index.html      Home page: hero, categories, best sellers, new arrivals, games teaser, reviews, newsletter
shop.html       All books with search, category / price / rating filters and sorting
book.html       One book's details (book.html#palace-walk)
cart.html       Shopping bag with quantities, promo code and delivery bar
wishlist.html   Saved books
checkout.html   Egyptian address form, delivery and payment, then order confirmation
challenge.html  Book Challenge: 6 quick questions about the books
gift.html       Secret Gift: pick one of three boxes to reveal a discount
css/style.css   All the design
js/data.js      The books, categories, promo codes, delivery prices and governorates
js/script.js    Everything interactive
images/         Book cover photos
```

## How it works (useful for explaining the project)

- **Books come from one list.** `data.js` has an array called `BOOKS`. Each page uses JavaScript to turn that list into HTML (`bookCardHTML()` in `script.js`), so adding a book to the array shows it everywhere.
- **Cart and wishlist use `localStorage`.** It's a small storage space in the browser, which is why your bag is still there after a refresh or when you change pages (`getCart()`, `saveCart()`).
- **The book page reads the address.** In `book.html#palace-walk`, the part after `#` is the book's `id`. `location.hash` reads it.
- **Filters** (`initShop()`) run `BOOKS.filter(...)` with the chosen category, price, rating and search text, then sort the result.
- **Form validation** (`initCheckout()`) checks each field with a rule, for example an Egyptian mobile number must match `01X XXXX XXXX`, and shows the error under the field.
- **Play with us** is a dropdown menu in the header (`PLAY_LINKS` in `script.js`) with two games.
- **Secret Gift** (`initGift()`) picks a random prize with `Math.random()` (some prizes are rarer than others), saves it in `localStorage` so each visitor gets one gift, and the code can be applied to the bag.
- **Book Challenge** (`initQuiz()`) builds 6 random questions from the books, runs a 15-second timer with `setInterval`, and if you score 5 or more it gives the code `PLAYER15`.
- **Covers** are real photos stored in the `images` folder; each book in `data.js` points to its file with `image`. If a photo can't load, the `onerror` code removes it and a backup cover drawn with CSS (`.cover` in `style.css`) shows instead. Harry Potter 1 also has `image2`, so its page lets you switch between two editions.
- **Header and footer** are written once in `script.js` (`renderHeader()`, `renderFooter()`) and added to every page, so the menu doesn't have to be copied into 7 files.

## Try it

- Promo codes: `CHAPTER10` (10% off), `PLAYER15` (15% off, won in the Book Challenge), `GIFT10` / `GIFT15` / `GIFT20` (from the secret gift)
- Test card: any 16 digits, e.g. 4242 4242 4242 4242, expiry like 12/29
- Mobile number: 01012345678

## Notes

The books are real; publisher, year, pages and ISBN match the edition on each cover (checked against Open Library and booksellers). Prices in EGP, ratings and reviews are sample data. No real payment is taken.
Icons are from Lucide (lucide.dev). Fonts are Playfair Display and Inter from Google Fonts. They need internet; without it the browser uses similar fonts.
