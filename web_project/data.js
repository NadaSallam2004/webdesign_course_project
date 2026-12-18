/* =========================================================
   data.js — the shop's catalogue
   Real books and real editions: publisher, year, pages and ISBN
   match the edition shown on each cover (checked against Open Library
   and booksellers). Prices (EGP), ratings and stock are sample values.
   ========================================================= */

const CATEGORIES = [
  { id: 'fantasy',  name: 'Fantasy',  text: 'Wizards, faerie courts and very old magic.', color: '#CDC7D2' },
  { id: 'thriller', name: 'Thriller', text: 'Twists you will not see coming.',            color: '#CFD3C8' },
  { id: 'romance',  name: 'Romance',  text: 'Love stories that stay with you.',            color: '#E4D6C6' },
  { id: 'fiction',  name: 'Fiction',  text: 'Modern novels about the lives we choose.',   color: '#D9CFC0' },
  { id: 'classics', name: 'Classics', text: 'Timeless books in beautiful editions.',       color: '#DCCDBB' },
  { id: 'business', name: 'Money & Business', text: 'Clear thinking about wealth and work.', color: '#D6D0C4' },
];

/*
  Each book:
  image     = the cover photo in the images folder
  image2    = (optional) a second edition's cover, shown on the book page
  price     = what the customer pays (EGP)
  oldPrice  = the price before discount (only if the book is on sale)
  cover     = colours for the backup cover drawn with CSS, used only if the photo can't load
*/
const BOOKS = [
  // ---------- Fantasy ----------
  { id: 'harry-potter-1', title: 'Harry Potter and the Philosopher’s Stone', author: 'J. K. Rowling', category: 'fantasy',
    image: 'images/harry-potter-1.jpg', image2: 'images/harry-potter-1-adult.jpg',
    price: 520, rating: 4.9, reviews: 5120, pages: 223, publisher: 'Bloomsbury', year: 1997, format: 'Paperback', isbn: '9780747532743',
    bestseller: true, isNew: false, cover: { bg: '#B12F55', ink: '#F0D85A', accent: '#2A7F6F', layout: 'frame' },
    description: 'On his eleventh birthday, Harry Potter learns that he is a wizard and leaves his miserable life with the Dursleys for Hogwarts School of Witchcraft and Wizardry. The book that started it all: friendship, magic and a mystery hidden deep inside the school.' },

  { id: 'harry-potter-2', title: 'Harry Potter and the Chamber of Secrets', author: 'J. K. Rowling', category: 'fantasy',
    image: 'images/harry-potter-2.jpg',
    price: 560, rating: 4.7, reviews: 3410, pages: 384, publisher: 'Bloomsbury', year: 2018, format: 'Paperback (adult edition)', isbn: '9781408894637',
    bestseller: false, isNew: false, cover: { bg: '#232323', ink: '#3CC3B8', accent: '#EDEDED', layout: 'arcs' },
    description: 'Harry’s second year at Hogwarts begins with a warning from a house-elf and a flying car. Soon students are found frozen in the corridors, and a message on the wall says the Chamber of Secrets has been opened again.' },

  { id: 'harry-potter-3', title: 'Harry Potter and the Prisoner of Azkaban', author: 'J. K. Rowling', category: 'fantasy',
    image: 'images/harry-potter-3.jpg',
    price: 610, oldPrice: 680, rating: 4.9, reviews: 3880, pages: 463, publisher: 'Bloomsbury', year: 2018, format: 'Paperback (adult edition)', isbn: '9781408894644',
    bestseller: true, isNew: false, cover: { bg: '#3A3A3A', ink: '#D8559E', accent: '#EDEDED', layout: 'horizon' },
    description: 'A dangerous prisoner has escaped from the wizard prison of Azkaban, and everyone believes he is coming for Harry. Many readers call the third book the best of the series.' },

  { id: 'harry-potter-4', title: 'Harry Potter and the Goblet of Fire', author: 'J. K. Rowling', category: 'fantasy',
    image: 'images/harry-potter-4.jpg',
    price: 720, rating: 4.8, reviews: 3290, pages: 640, publisher: 'Bloomsbury', year: 2018, format: 'Paperback (adult edition)', isbn: '9781408894651',
    bestseller: false, isNew: false, cover: { bg: '#2A2A2A', ink: '#E8413F', accent: '#EDEDED', layout: 'initial' },
    description: 'Hogwarts hosts the Triwizard Tournament, and Harry is chosen as a fourth champion even though he never entered. Dragons, a lake full of secrets and a maze lead to a very dark ending.' },

  { id: 'harry-potter-5', title: 'Harry Potter and the Order of the Phoenix', author: 'J. K. Rowling', category: 'fantasy',
    image: 'images/harry-potter-5.jpg',
    price: 820, rating: 4.7, reviews: 2950, pages: 816, publisher: 'Bloomsbury', year: 2018, format: 'Paperback (adult edition)', isbn: '9781408894750',
    bestseller: false, isNew: false, cover: { bg: '#1E1E1E', ink: '#F5C518', accent: '#EDEDED', layout: 'sun' },
    description: 'Few people believe Harry that Voldemort has returned, and the Ministry of Magic sends a strict new teacher to control Hogwarts. Harry and his friends start a secret group to train themselves.' },

  { id: 'harry-potter-6', title: 'Harry Potter and the Half-Blood Prince', author: 'J. K. Rowling', category: 'fantasy',
    image: 'images/harry-potter-6.jpg',
    price: 880, rating: 4.8, reviews: 2870, pages: 607, publisher: 'Bloomsbury', year: 2005, format: 'Hardcover (adult edition)', isbn: '9780747581109',
    bestseller: false, isNew: false, cover: { bg: '#2B1B12', ink: '#E2C277', accent: '#7A4A2E', layout: 'frame' },
    description: 'Dumbledore gives Harry private lessons about Voldemort’s past, while an old potions book signed by “the Half-Blood Prince” makes Harry the star of his class.' },

  { id: 'harry-potter-7', title: 'Harry Potter and the Deathly Hallows', author: 'J. K. Rowling', category: 'fantasy',
    image: 'images/harry-potter-7.jpg',
    price: 760, oldPrice: 850, rating: 4.9, reviews: 3650, pages: 608, publisher: 'Bloomsbury', year: 2008, format: 'Paperback (adult edition)', isbn: '9780747595830',
    bestseller: true, isNew: false, cover: { bg: '#1E2833', ink: '#E2C277', accent: '#2E8C7A', layout: 'initial' },
    description: 'Harry, Ron and Hermione leave Hogwarts behind to hunt the secret objects that keep Voldemort alive. The final book brings the whole story to its end.' },

  { id: 'a-court-of-thorns-and-roses', title: 'A Court of Thorns and Roses', author: 'Sarah J. Maas', category: 'fantasy',
    image: 'images/a-court-of-thorns-and-roses.jpg',
    price: 650, rating: 4.4, reviews: 2410, pages: 432, publisher: 'Bloomsbury', year: 2020, format: 'Paperback', isbn: '9781526605399',
    bestseller: true, isNew: true, cover: { bg: '#E23F52', ink: '#F2E64A', accent: '#5A1018', layout: 'bands' },
    description: 'Feyre kills a wolf in the forest to feed her family, and a faerie lord comes to claim her as payment. Taken to the land of Prythian, she discovers a dark curse and starts to fall for her captor.' },

  // ---------- Thriller ----------
  { id: 'the-silent-patient', title: 'The Silent Patient', author: 'Alex Michaelides', category: 'thriller',
    image: 'images/the-silent-patient.jpg',
    price: 690, rating: 4.3, reviews: 2860, pages: 336, publisher: 'Celadon Books', year: 2019, format: 'Hardcover', isbn: '9781250301697',
    bestseller: true, isNew: true, cover: { bg: '#EFE6D8', ink: '#A61E22', accent: '#A61E22', layout: 'frame' },
    description: 'A famous painter shoots her husband and then never speaks another word. Years later, a psychotherapist becomes obsessed with making her talk, and with finding out why she did it.' },

  { id: 'the-housemaid', title: 'The Housemaid', author: 'Freida McFadden', category: 'thriller',
    image: 'images/the-housemaid.jpg',
    price: 520, rating: 4.4, reviews: 3120, pages: 336, publisher: 'Bookouture / Little, Brown', year: 2023, format: 'Paperback', isbn: '9781408728512',
    bestseller: true, isNew: true, cover: { bg: '#1B3FA8', ink: '#F2E43A', accent: '#FFFFFF', layout: 'initial' },
    description: 'Millie needs a fresh start, so she takes a live-in job cleaning for the wealthy Winchester family. But her attic room locks from the outside, and the perfect family is hiding something.' },

  // ---------- Romance ----------
  { id: 'it-ends-with-us', title: 'It Ends with Us', author: 'Colleen Hoover', category: 'romance',
    image: 'images/it-ends-with-us.jpg',
    price: 490, oldPrice: 560, rating: 4.4, reviews: 3980, pages: 384, publisher: 'Atria / Simon & Schuster', year: 2016, format: 'Paperback', isbn: '9781501110368',
    bestseller: true, isNew: false, cover: { bg: '#EBD9C4', ink: '#A0216E', accent: '#C76BB0', layout: 'bands' },
    description: 'Lily moves to Boston, opens her own flower shop and falls for a confident neurosurgeon. When her first love unexpectedly returns, she has to face a painful choice about the life she wants.' },

  { id: 'november-9', title: 'November 9', author: 'Colleen Hoover', category: 'romance',
    image: 'images/november-9.jpg',
    price: 480, rating: 4.3, reviews: 1870, pages: 310, publisher: 'Atria Paperback', year: 2015, format: 'Paperback', isbn: '9781501110344',
    bestseller: false, isNew: true, cover: { bg: '#4FA3D1', ink: '#FFFFFF', accent: '#E8456F', layout: 'sun' },
    description: 'Fallon and Ben meet on the day before she moves across the country, and decide to meet again on the same date every year. A love story told one November 9 at a time.' },

  // ---------- Fiction ----------
  { id: 'the-alchemist', title: 'The Alchemist', author: 'Paulo Coelho', category: 'fiction',
    image: 'images/the-alchemist.jpg',
    price: 420, rating: 4.4, reviews: 3820, pages: 208, publisher: 'HarperOne', year: 2014, format: 'Paperback', isbn: '9780062315007',
    bestseller: true, isNew: false, cover: { bg: '#E2541E', ink: '#FFF3D6', accent: '#F7C531', layout: 'sun' },
    description: 'A young Andalusian shepherd crosses the desert to Egypt in search of treasure near the pyramids, and learns to read the signs along the way. A short fable loved by readers in many languages.' },

  { id: 'the-midnight-library', title: 'The Midnight Library', author: 'Matt Haig', category: 'fiction',
    image: 'images/the-midnight-library.jpg',
    price: 553, oldPrice: 650, rating: 4.3, reviews: 2184, pages: 288, publisher: 'Canongate', year: 2021, format: 'Paperback', isbn: '9781786892737',
    bestseller: true, isNew: false, cover: { bg: '#1E2C5A', ink: '#F5E24B', accent: '#FFFFFF', layout: 'arcs' },
    description: 'Between life and death sits a library where every book holds a version of the life you might have lived. Nora Seed gets to try them on, one regret at a time. A warm, quick read about choices and second chances.' },

  // ---------- Classics ----------
  { id: 'pride-and-prejudice', title: 'Pride and Prejudice', author: 'Jane Austen', category: 'classics',
    image: 'images/pride-and-prejudice.jpg',
    price: 750, rating: 4.6, reviews: 3120, pages: 368, publisher: 'Barnes & Noble (Sterling)', year: 2015, format: 'Flexibound collectible edition', isbn: '9781435159631',
    bestseller: false, isNew: false, cover: { bg: '#1E7E9E', ink: '#FFFFFF', accent: '#C9A66B', layout: 'frame' },
    description: 'Elizabeth Bennet and Mr Darcy misjudge each other badly before they begin to understand each other. Austen’s sharpest, most quotable comedy of manners, in a beautiful collectible edition.' },

  // ---------- Money & Business ----------
  { id: 'the-psychology-of-money', title: 'The Psychology of Money', author: 'Morgan Housel', category: 'business',
    image: 'images/the-psychology-of-money.jpg',
    price: 544, oldPrice: 640, rating: 4.7, reviews: 3050, pages: 250, publisher: 'Harriman House', year: 2020, format: 'Paperback', isbn: '9780857197689',
    bestseller: true, isNew: false, cover: { bg: '#F4F2EC', ink: '#1D1D1D', accent: '#7FA08A', layout: 'bands' },
    description: 'Short stories about how people really think about wealth, greed and happiness. Doing well with money, Housel argues, has more to do with behaviour than with intelligence.' },
];

/* Promo codes the cart accepts: code → percent off */
const PROMO_CODES = { CHAPTER10: 10, PLAYER15: 15, GIFT10: 10, GIFT15: 15, GIFT20: 20 };

/* Delivery prices in EGP */
const SHIPPING = { standard: 60, express: 150, freeOver: 1500 };

/* The 27 governorates of Egypt, for the checkout form */
const GOVERNORATES = ['Cairo', 'Giza', 'Alexandria', 'Qalyubia', 'Sharqia', 'Dakahlia', 'Gharbia', 'Monufia', 'Beheira',
  'Kafr El Sheikh', 'Damietta', 'Port Said', 'Ismailia', 'Suez', 'North Sinai', 'South Sinai', 'Faiyum', 'Beni Suef',
  'Minya', 'Assiut', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'Red Sea', 'New Valley', 'Matrouh'];
