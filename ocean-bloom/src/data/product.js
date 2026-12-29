// Everything the shop part of the page says about the outfit.

export const PRODUCT = {
  id: 'ocean-bloom-coords',
  name: 'Ocean Bloom Co-ords',
  summary: 'An embroidered square-neck top with a gathered frill, and wide-leg trousers to match.',
  // Type the price here, for example '₹4,999'. While it is null the page says "Price on request".
  price: null,
  sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Made to order'],
  facts: [
    ['Fabric', 'Organic double gauze'],
    ['Colour', 'Lilac'],
    ['Top', 'Square neck, wide straps, covered buttons'],
    ['Trousers', 'Wide leg, full length'],
  ],
  care: ['Gentle handwash', 'Do not bleach', 'Dry in shade'],
}

export const PHOTOS = [
  { src: 'photos/model.webp', alt: 'The full outfit from the front, with a woven bag', cutout: true },
  { src: 'photos/detail-embroidery.webp', alt: 'Starfish and coral embroidery beside the covered buttons' },
  { src: 'photos/detail-gauze.webp', alt: 'The gathered frill over crinkled gauze trousers' },
  { src: 'photos/detail-hem.webp', alt: 'The trouser hem above a strappy sandal' },
  { src: 'photos/yellow-wall.webp', alt: 'The outfit worn beside a yellow wall and a green door' },
  { src: 'photos/shoreline.webp', alt: 'The outfit worn on the beach at the edge of the sea' },
  { src: 'photos/beach-chair.webp', alt: 'The outfit worn with a headscarf beside a wooden beach chair' },
]

export const BRAND = {
  tagline: 'Thoughtful clothing for modern women',
  instagram: 'https://www.instagram.com/crinkled_loom',
  handle: '@crinkled_loom',
}
