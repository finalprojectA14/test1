// The scroll film. Each shot says where the camera stops and what it says there.
//
// Positions are pixels on public/photos/model.webp, which is 1440 x 3960.
//   x, y    the spot on the photo the camera looks at
//   span    how many photo pixels fit in the height of the screen (smaller = closer)
//   sx, sy  where that spot sits on the screen, from 0 (left/top) to 1 (right/bottom)
//   point   where the dashed line lands
//   side    which side of the screen the words sit on (wide screens only)
//   plate   1 fades in the sharper close-up of the embroidery

export const MODEL = { src: 'photos/model.webp', small: 'photos/model-small.webp', width: 1440, height: 3960 }

export const PLATE = { src: 'photos/detail-embroidery.webp', x: 263, y: 636, width: 429, height: 758 }

export const SHOTS = [
  {
    id: 'whole',
    wide: { x: 745, y: 1980, span: 4350, sx: 0.5, sy: 0.515 },
    tall: { x: 745, y: 1980, span: 6100, sx: 0.5, sy: 0.52 },
  },
  {
    id: 'embroidery',
    title: 'Embroidered sea life',
    text: 'A starfish, a shell and a sprig of coral sit across the front of the top. Each one is worked in thread, in coral pink and sea green.',
    side: 'right',
    point: [548, 1262],
    plate: 1,
    wide: { x: 560, y: 1200, span: 820, sx: 0.31, sy: 0.52 },
    tall: { x: 560, y: 1200, span: 1330, sx: 0.5, sy: 0.36 },
  },
  {
    id: 'gauze',
    title: 'Organic double gauze',
    text: 'Two thin layers of organic cloth, woven loosely and joined together. Air moves between them, so the outfit stays light in the heat.',
    side: 'left',
    point: [330, 2470],
    wide: { x: 560, y: 2420, span: 760, sx: 0.64, sy: 0.5 },
    tall: { x: 520, y: 2420, span: 1350, sx: 0.5, sy: 0.36 },
  },
  {
    id: 'frill',
    title: 'Careful stitching',
    text: 'The frill is gathered along a curved waist seam in small, even folds. It stands out softly and keeps its shape.',
    side: 'right',
    point: [900, 1462],
    wide: { x: 640, y: 1500, span: 740, sx: 0.29, sy: 0.5 },
    tall: { x: 640, y: 1510, span: 1330, sx: 0.5, sy: 0.36 },
  },
  {
    id: 'hem',
    title: 'A deep turned hem',
    text: 'The trouser edge is folded up and stitched flat, which helps such a light cloth hang straight.',
    side: 'left',
    point: [170, 3478],
    wide: { x: 480, y: 3330, span: 860, sx: 0.65, sy: 0.55 },
    tall: { x: 480, y: 3330, span: 1500, sx: 0.5, sy: 0.38 },
  },
  {
    id: 'end',
    title: 'Ocean Bloom Co-ords',
    text: 'A square-neck top and wide trousers, seen whole again.',
    side: 'left',
    wide: { x: 745, y: 1980, span: 4350, sx: 0.5, sy: 0.515 },
    tall: { x: 745, y: 1980, span: 6300, sx: 0.5, sy: 0.4 },
  },
]

// move: scrolling between two stops. hold: scrolling while the camera rests.
// screens: how many screen heights one unit of scrolling takes. Raise it to slow the film down.
export const PACE = { move: 1, hold: 1, screens: 0.62 }
