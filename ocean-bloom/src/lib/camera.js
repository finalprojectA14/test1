// Turns a camera position into numbers the canvas and the caption lines can use.
const FAR = 4350 // span of the full-length shot
const WIDE = 1.86 // screen shape the wide framing was set for

export function project(cam, width, height) {
  // On squarer screens, step back a little in the close-ups so the words keep clear of the outfit.
  const aspect = width / height
  const closeness = Math.min(1, Math.max(0, Math.log(FAR) - cam.zoom))
  const stepBack = aspect > 1 ? Math.max(1, WIDE / aspect) ** closeness : 1
  const scale = height / Math.exp(cam.zoom) / stepBack
  return { scale, left: cam.sx * width - cam.x * scale, top: cam.sy * height - cam.y * scale }
}

// span is stored as a logarithm so that zooming feels even from far to near.
export const frame = ({ span, ...rest }) => ({ ...rest, zoom: Math.log(span) })
