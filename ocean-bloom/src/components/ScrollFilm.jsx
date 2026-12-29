import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MODEL, PACE, PLATE, SHOTS } from '../data/film.js'
import { frame, project } from '../lib/camera.js'
import { featherPlate, loadImage, paint } from '../lib/draw.js'
import { asset } from '../lib/asset.js'

gsap.registerPlugin(ScrollTrigger)

const STEP = PACE.move + PACE.hold
const LENGTH = 0.35 + STEP * (SHOTS.length - 1)

export default function ScrollFilm() {
  const section = useRef(null)
  const stage = useRef(null)
  const canvas = useRef(null)
  const flower = useRef(null)
  const hero = useRef(null)
  const veil = useRef(null)
  const captions = useRef([])

  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    const images = {}
    let alive = true
    let size = { width: 0, height: 0, ratio: 1 }

    const small = window.innerWidth * window.devicePixelRatio < 900
    loadImage(asset(small ? MODEL.small : MODEL.src)).then((image) => {
      if (!alive) return
      images.model = image
      stage.current.classList.add('is-ready')
      render()
    })
    loadImage(asset(PLATE.src)).then((image) => {
      if (!alive) return
      images.plate = featherPlate(image)
      render()
    })

    const state = { hero: 1, plate: 0, title: SHOTS.map(() => 0), text: SHOTS.map(() => 0), line: SHOTS.map(() => 0) }
    const cam = {}

    function measure() {
      const { clientWidth: width, clientHeight: height } = stage.current
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      size = { width, height, ratio }
      canvas.current.width = Math.round(width * ratio)
      canvas.current.height = Math.round(height * ratio)
    }

    function render() {
      const view = { ...project(cam, size.width, size.height), ratio: size.ratio }
      paint(ctx, view, images, state.plate)

      hero.current.style.opacity = state.hero
      hero.current.style.setProperty('--apart', 1 - state.hero)
      hero.current.style.visibility = state.hero < 0.01 ? 'hidden' : 'visible'
      const across = 1750 * view.scale
      flower.current.style.opacity = Math.max(0, 1 - Math.log(4350 / Math.exp(cam.zoom)) * 1.3)
      flower.current.style.transform =
        `translate(${view.left + 745 * view.scale}px, ${view.top + 760 * view.scale}px) translate(-50%, -50%) ` +
        `scale(${across / 1000}) rotate(${state.turn}deg)`

      // On phones the words sit over the photo, so a soft fade comes up behind them.
      veil.current.style.opacity = Math.max(...SHOTS.map((shot, i) => (shot.point ? state.title[i] : 0)))

      SHOTS.forEach((shot, i) => {
        const el = captions.current[i]
        if (!el) return
        const { words, title, text, svg, dash, reveal, dot } = el
        const on = state.title[i] > 0.01
        words.style.visibility = on ? 'visible' : 'hidden'
        title.style.opacity = state.title[i]
        text.style.opacity = state.text[i]
        if (!svg) return
        svg.style.visibility = on && state.line[i] > 0.01 ? 'visible' : 'hidden'
        if (!on) return
        const box = title.getBoundingClientRect()
        const frameBox = stage.current.getBoundingClientRect()
        const px = view.left + shot.point[0] * view.scale
        const py = view.top + shot.point[1] * view.scale
        let d
        if (size.width >= size.height) {
          const right = shot.side === 'right'
          const sx = right ? box.left - 18 : box.right + 18
          const sy = box.top - frameBox.top + 24
          const bend = (px - sx) * 0.5
          d = `M${sx} ${sy} C${sx + bend} ${sy} ${px - bend} ${py} ${px} ${py}`
        } else {
          const sx = box.left + 34
          const sy = box.top - frameBox.top - 12
          d = `M${sx} ${sy} C${sx} ${sy - (sy - py) * 0.55} ${px} ${py + (sy - py) * 0.5} ${px} ${py}`
        }
        dash.setAttribute('d', d)
        reveal.setAttribute('d', d)
        reveal.style.strokeDashoffset = 1 - state.line[i]
        dot.setAttribute('cx', px)
        dot.setAttribute('cy', py)
        dot.style.opacity = state.line[i] > 0.97 ? 1 : 0
      })
    }

    const media = gsap.matchMedia()
    media.add(
      { wide: '(min-aspect-ratio: 1/1)', tall: '(max-aspect-ratio: 1/1)', still: '(prefers-reduced-motion: reduce)' },
      ({ conditions }) => {
        const layout = conditions.wide ? 'wide' : 'tall'
        const still = conditions.still
        Object.assign(cam, frame(SHOTS[0][layout]))
        Object.assign(state, { hero: 1, plate: 0, turn: 0 })
        for (const key of ['title', 'text', 'line']) state[key].fill(0)
        measure()

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          onUpdate: render,
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: still ? true : 0.6,
          },
        })
        // With reduced motion the camera cuts from stop to stop instead of travelling.
        const move = still ? 0.001 : PACE.move
        SHOTS.slice(1).forEach((shot, n) => {
          const i = n + 1
          const at = 0.35 + n * STEP
          const cut = still ? at + PACE.move / 2 : at
          const land = at + PACE.move
          tl.to(cam, { ...frame(shot[layout]), duration: move, ease: still ? 'none' : 'power2.inOut' }, cut)
          tl.to(state, { plate: shot.plate ?? 0, duration: still ? 0.001 : 0.4 }, still ? cut : shot.plate ? at + 0.6 : at)
          if (n === 0) tl.to(state, { hero: 0, duration: still ? 0.001 : 0.4 }, cut)
          tl.to(state.title, { [i]: 1, duration: 0.2 }, land - 0.25)
          tl.to(state.text, { [i]: 1, duration: 0.2 }, land - 0.1)
          if (shot.point) tl.to(state.line, { [i]: 1, duration: 0.35 }, land)
          if (i < SHOTS.length - 1) {
            const out = land + PACE.hold
            tl.to(state.title, { [i]: 0, duration: 0.18 }, out)
            tl.to(state.text, { [i]: 0, duration: 0.18 }, out)
            tl.to(state.line, { [i]: 0, duration: 0.18 }, out)
          }
        })
        if (!still) tl.to(state, { turn: 60, duration: LENGTH }, 0)
        tl.set({}, {}, LENGTH)
        render()
      },
    )

    const observer = new ResizeObserver(() => {
      measure()
      render()
    })
    observer.observe(stage.current)
    document.fonts?.ready.then(() => alive && render())

    return () => {
      alive = false
      observer.disconnect()
      media.revert()
    }
  }, [])

  const register = (i) => (node) => {
    if (!node) return
    const find = (name) => node.querySelector(`[data-part="${name}"]`)
    captions.current[i] = {
      words: find('words'),
      title: find('title'),
      text: find('text'),
      svg: find('svg'),
      dash: find('dash'),
      reveal: find('reveal'),
      dot: find('dot'),
    }
  }

  return (
    <section ref={section} className="film" style={{ height: `${(LENGTH * PACE.screens + 1) * 100}svh` }} aria-label="A closer look at the outfit">
      <div ref={stage} className="film-stage">
        <img ref={flower} className="film-flower" src={asset('brand/flower.svg')} alt="" />
        <div ref={hero} className="film-hero">
          <h1>
            <span className="film-hero-left">Ocean</span> <span className="film-hero-right">Bloom</span>
          </h1>
          <p className="film-hero-intro">An embroidered top and wide trousers in organic double gauze.</p>
          <p className="film-hero-cue">Scroll to look closer</p>
        </div>
        <canvas ref={canvas} role="img" aria-label="A woman wearing the lilac Ocean Bloom top and trousers, carrying a woven bag" />
        <div ref={veil} className="film-veil" />
        {SHOTS.map((shot, i) =>
          shot.title ? (
            <div key={shot.id} ref={register(i)}>
              {shot.point && (
                <svg data-part="svg" className="film-line" aria-hidden="true">
                  <mask id={`draw-${shot.id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                    <path data-part="reveal" pathLength="1" />
                  </mask>
                  <path data-part="dash" mask={`url(#draw-${shot.id})`} />
                  <circle data-part="dot" r="4" />
                </svg>
              )}
              <div data-part="words" className={`film-words is-${shot.side}`}>
                <h2 data-part="title">{shot.title}</h2>
                <p data-part="text">{shot.text}</p>
              </div>
            </div>
          ) : null,
        )}
      </div>
    </section>
  )
}
