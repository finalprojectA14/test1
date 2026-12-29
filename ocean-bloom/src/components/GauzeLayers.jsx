import { useState } from 'react'

const N = 15
const threads = Array.from({ length: N }, (_, i) => i / (N - 1))
// One corner-on sheet of open weave, drawn as threads in two directions.
const at = (u, v) => [210 + (u - v) * 190, 40 + (u + v) * 88]
const wobble = (t, k) => Math.sin(t * 9 + k * 1.7) * 1.6

function strand(fixed, along, k) {
  return threads
    .map((t, i) => {
      const [x, y] = along === 'u' ? at(t, fixed) : at(fixed, t)
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y + wobble(t, k)).toFixed(1)}`
    })
    .join('')
}
const SHEET = threads.map((t, k) => strand(t, 'u', k) + strand(t, 'v', k + 5)).join('')
const TIES = [2, 7, 12].flatMap((a) => [2, 7, 12].map((b) => at(threads[a], threads[b])))

export default function GauzeLayers() {
  const [apart, setApart] = useState(false)
  return (
    <figure className="gauze" data-apart={apart}>
      <svg viewBox="0 0 420 330" role="img" aria-label="Drawing of double gauze: two loosely woven layers joined by small stitches">
        <path className="gauze-sheet is-under" d={SHEET} />
        {TIES.map(([x, y], i) => (
          <line key={i} className="gauze-tie" x1={x} x2={x} y1={y} y2={y + 90} pathLength="1" />
        ))}
        <path className="gauze-sheet is-over" d={SHEET} />
      </svg>
      <button type="button" className="text-link" onClick={() => setApart(!apart)}>
        {apart ? 'Put the layers back together' : 'Pull the layers apart'}
      </button>
    </figure>
  )
}
