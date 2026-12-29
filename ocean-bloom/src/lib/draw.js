import { MODEL, PLATE } from '../data/film.js'

export function loadImage(src) {
  const image = new Image()
  image.src = src
  return image.decode().then(() => image)
}

// Softens the edges of the close-up so it melts into the full photo.
export function featherPlate(image) {
  const { naturalWidth: w, naturalHeight: h } = image
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.globalCompositeOperation = 'destination-in'
  const fade = (x1, y1, stops) => {
    const g = ctx.createLinearGradient(0, 0, x1, y1)
    stops.forEach(([at, alpha]) => g.addColorStop(at, `rgba(0,0,0,${alpha})`))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  fade(w, 0, [[0, 0], [0.08, 0], [0.24, 1], [0.86, 1], [1, 0]])
  fade(0, h, [[0, 0], [0.62, 0], [0.74, 1], [0.94, 1], [1, 0]])
  return canvas
}

export function paint(ctx, view, images, plateAlpha) {
  const { canvas } = ctx
  const ratio = view.ratio
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (!images.model) return
  ctx.setTransform(view.scale * ratio, 0, 0, view.scale * ratio, view.left * ratio, view.top * ratio)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(images.model, 0, 0, MODEL.width, MODEL.height)
  if (images.plate && plateAlpha > 0.01) {
    ctx.globalAlpha = plateAlpha
    ctx.drawImage(images.plate, PLATE.x, PLATE.y, PLATE.width, PLATE.height)
    ctx.globalAlpha = 1
  }
}
