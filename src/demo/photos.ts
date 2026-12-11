// Asal foto contoh di public/foto. Semua foto stok berlisensi bebas (Unsplash License, Pexels License, atau domain publik
// CC0 lewat Openverse untuk menu tambahan Desember; satu foto CC BY 2.0 yang wajib mencantumkan nama), dipotong 4:3 dan dikompres ke WebP 640 px. Bukan foto asli tenant.
export type PhotoCredit = {
  file: string
  photographer: string
  source: 'Unsplash' | 'Pexels' | 'StockSnap' | 'Flickr' | 'rawpixel' | 'WordPress Photo Directory'
  license?: 'CC0' | 'Public Domain Mark' | 'CC BY 2.0'
  page: string
}

export const PHOTO_CREDITS: PhotoCredit[] = [
  { file: 'kopi-susu.webp', photographer: "Suryadhityas", source: 'Unsplash', page: 'https://unsplash.com/photos/a-tall-glass-filled-with-liquid-sitting-on-top-of-a-wooden-table-tno6eSEQ1EI' },
  { file: 'americano.webp', photographer: "Nathan Dumlao", source: 'Unsplash', page: 'https://unsplash.com/photos/white-ceramic-mug-filled-with-coffee-nBJHO6wmRWw' },
  { file: 'matcha-latte.webp', photographer: "Gaia&Co", source: 'Unsplash', page: 'https://unsplash.com/photos/iced-matcha-latte-on-table-VKWjhlgFFwc' },
  { file: 'roti-mentega.webp', photographer: "Seriously Low Carb", source: 'Unsplash', page: 'https://unsplash.com/photos/bread-on-white-ceramic-plate-8XMvyAUphCQ' },
  { file: 'truffle-mushroom.webp', photographer: "Kunal Lakhotia", source: 'Pexels', page: 'https://www.pexels.com/photo/delicious-cheesy-mushroom-pizza-slices-29699537/' },
  { file: 'triple-cheese.webp', photographer: "Artem Mihailov", source: 'Unsplash', page: 'https://unsplash.com/photos/a-pizza-sitting-on-top-of-a-wooden-cutting-board-7wM-Ad3p56E' },
  { file: 'pepperoni.webp', photographer: "Oscar Ramirez", source: 'Unsplash', page: 'https://unsplash.com/photos/a-slice-of-pizza-on-a-white-plate-VFYWEYXeALE' },
  { file: 'waffle-choco-milky.webp', photographer: "Erion Dalti", source: 'Unsplash', page: 'https://unsplash.com/photos/a-blue-plate-topped-with-a-waffle-covered-in-chocolate-S8Aroj0Y4TA' },
  { file: 'waffle-chocolate.webp', photographer: "Gustavo Peres", source: 'Pexels', page: 'https://www.pexels.com/photo/cake-with-strawberry-9501440/' },
  { file: 'waffle-choco-oreo.webp', photographer: "Rodrigo kokama", source: 'Pexels', page: 'https://www.pexels.com/photo/close-up-of-cake-with-ice-cream-and-cookies-18857697/' },
  { file: 'waffle-choco-cheese.webp', photographer: "Kunal Lakhotia", source: 'Pexels', page: 'https://www.pexels.com/photo/chocolate-waffle-with-dark-and-white-chocolate-34964956/' },
  { file: 'waffle-choco-banana.webp', photographer: "Deivis Sandoval", source: 'Pexels', page: 'https://www.pexels.com/photo/close-up-of-a-dessert-23157990/' },
  { file: 'air-mineral.webp', photographer: "charlesdeluvio", source: 'Unsplash', page: 'https://unsplash.com/photos/clear-plastic-bottle-on-white-table-edBR3b2JAuA' },
  { file: 'nasi-ayam-katsu.webp', photographer: "UNDO KIM", source: 'Pexels', page: 'https://www.pexels.com/photo/delicious-chicken-katsu-with-rice-and-salad-34628051/' },
  { file: 'nasi-ayam-grill.webp', photographer: "Bayu Syaits", source: 'Unsplash', page: 'https://unsplash.com/photos/grilled-chicken-rice-bowl-dinner-APkN840aeh4' },
  { file: 'burger.webp', photographer: "amirali mirhashemian", source: 'Unsplash', page: 'https://unsplash.com/photos/burger-with-lettuce-and-tomatoes-sc5sTPMrVfk' },
  { file: 'spaghetti.webp', photographer: "Homescreenify", source: 'Unsplash', page: 'https://unsplash.com/photos/spaghetti-on-white-ceramic-plate-sA3wymYqyaI' },
  { file: 'kentang-goreng.webp', photographer: "Pixzolo Photography", source: 'Unsplash', page: 'https://unsplash.com/photos/fries-and-ketchup-8YBHgP0WrEo' },
  { file: 'bakso-malang.webp', photographer: "David Kristianto", source: 'Unsplash', page: 'https://unsplash.com/photos/bowl-of-meatballs-with-noodles-and-chili-sauce-eMi4avHvImY' },
  { file: 'rice-bowl.webp', photographer: "Jahra Tasfia Reza", source: 'Pexels', page: 'https://www.pexels.com/photo/crispy-chicken-katsu-with-steamed-rice-39853089/' },
  { file: 'chicken-katsu.webp', photographer: "Masaaki Komori", source: 'Unsplash', page: 'https://unsplash.com/photos/a-plate-of-food-with-rice-meat-and-sauces-_4WB0KKk-iU' },
  { file: 'teriyaki.webp', photographer: "Anya Dunes", source: 'Pexels', page: 'https://www.pexels.com/photo/teriyaki-chicken-with-rice-and-sesame-garnish-35064952/' },
  { file: 'chicken-wings.webp', photographer: "Chad Montano", source: 'Unsplash', page: 'https://unsplash.com/photos/buffalo-chicken-wings-appetizer-gE28aTnlqJA' },
  { file: 'mi-ayam.webp', photographer: "Mufid Majnun", source: 'Unsplash', page: 'https://unsplash.com/photos/a-close-up-of-a-bowl-of-food-with-noodles-raUhnwikJ14' },
  { file: 'nasi-goreng.webp', photographer: "Iosi Pratama", source: 'Unsplash', page: 'https://unsplash.com/photos/a-white-plate-topped-with-rice-and-vegetables-g0dBbrGmMe0' },
  { file: 'mie-goreng.webp', photographer: "R Eris", source: 'Unsplash', page: 'https://unsplash.com/photos/a-white-plate-topped-with-noodles-and-veggies-qpikY2wPP-g' },
  { file: 'kwetiau-goreng.webp', photographer: "Ahmad Shakir Shamsulbadri", source: 'Pexels', page: 'https://www.pexels.com/photo/delicious-malaysian-char-kway-teow-on-plate-38467981/' },
  { file: 'nasi-rames.webp', photographer: "Mufid Majnun", source: 'Unsplash', page: 'https://unsplash.com/photos/a-plate-of-food-PHOf-72Iw-A' },
  { file: 'sayur-lodeh.webp', photographer: "ds rexy", source: 'Pexels', page: 'https://www.pexels.com/photo/traditional-indonesian-vegetable-soup-in-black-bowl-36957554/' },
  // Menu tambahan D1 (Desember 2026), dicari lewat Openverse dengan saringan CC0 dan domain publik.
  { file: 'cappuccino.webp', photographer: "Hello Goodbye", source: 'StockSnap', license: 'CC0', page: 'https://stocksnap.io/photo/coffee-cappuccino-UXO5P8KFS5' },
  { file: 'margherita.webp', photographer: "Cole Kennedy", source: 'Flickr', license: 'Public Domain Mark', page: 'https://www.flickr.com/photos/123529748@N03/16754522983' },
  { file: 'chicken-bbq.webp', photographer: "Cole Kennedy", source: 'Flickr', license: 'Public Domain Mark', page: 'https://www.flickr.com/photos/123529748@N03/18092872879' },
  { file: 'es-teh-manis.webp', photographer: "Saigon Time", source: 'Flickr', license: 'CC0', page: 'https://www.flickr.com/photos/117673294@N04/43670804651' },
  { file: 'chicken-karaage.webp', photographer: "rawpixel (tanpa nama)", source: 'rawpixel', license: 'CC0', page: 'https://www.rawpixel.com/image/5939885/free-public-domain-cc0-photo' },
  { file: 'mi-ayam-komplit.webp', photographer: "rawpixel (tanpa nama)", source: 'rawpixel', license: 'CC0', page: 'https://www.rawpixel.com/image/3304380/free-photo-image-chinese-food-malaysia-chop-stick' },
  { file: 'mie-rebus.webp', photographer: "Foodie Girl", source: 'StockSnap', license: 'CC0', page: 'https://stocksnap.io/photo/ramen-noodles-KKMQPWQK6H' },
  { file: 'bihun-goreng.webp', photographer: "chooyutshing", source: 'Flickr', license: 'Public Domain Mark', page: 'https://www.flickr.com/photos/25802865@N08/55294979047' },
  { file: 'bakso-urat.webp', photographer: "rawpixel (tanpa nama)", source: 'rawpixel', license: 'CC0', page: 'https://www.rawpixel.com/image/5905520/photo-image-public-domain-food-free' },
  { file: 'bakso-kuah.webp', photographer: "Faisal Ahammad", source: 'WordPress Photo Directory', license: 'CC0', page: 'https://wordpress.org/photos/photo/44865b8d7d/' },
  { file: 'bakso-bakar.webp', photographer: "sarahstierch", source: 'Flickr', license: 'CC0', page: 'https://www.flickr.com/photos/7633518@N08/54131806670' },
  { file: 'pangsit-goreng.webp', photographer: "Manjil Aryal", source: 'WordPress Photo Directory', license: 'CC0', page: 'https://wordpress.org/photos/photo/808697a13f/' },
  { file: 'bakso-telur.webp', photographer: "rawpixel (tanpa nama)", source: 'rawpixel', license: 'CC0', page: 'https://www.rawpixel.com/image/5918976/image-public-domain-food-free' },
  { file: 'telur-balado.webp', photographer: "Gary Soup", source: 'Flickr', license: 'CC BY 2.0', page: 'https://www.flickr.com/photos/87117631@N00/1088225259' },
]
