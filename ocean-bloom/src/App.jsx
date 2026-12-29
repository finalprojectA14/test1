import { useEffect, useState } from 'react'
import Bag from './components/Bag.jsx'
import Details from './components/Details.jsx'
import Logo from './components/Logo.jsx'
import ScrollFilm from './components/ScrollFilm.jsx'
import Shop from './components/Shop.jsx'
import Worn from './components/Worn.jsx'
import { BRAND } from './data/product.js'

// The bag and the saved mark live only in this browser.
function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Private windows may block storage. The page still works without it.
    }
  }, [key, value])
  return [value, setValue]
}

export default function App() {
  const [items, setItems] = useStored('ocean-bloom-bag', [])
  const [saved, setSaved] = useStored('ocean-bloom-saved', false)
  const [open, setOpen] = useState(false)
  const count = items.reduce((sum, item) => sum + item.count, 0)

  function change(size, amount) {
    setItems((old) => old.map((item) => (item.size === size ? { ...item, count: amount } : item)).filter((item) => item.count > 0))
  }
  function add(size) {
    setItems((old) => {
      const found = old.find((item) => item.size === size)
      return found
        ? old.map((item) => (item === found ? { ...item, count: item.count + 1 } : item))
        : [...old, { size, count: 1 }]
    })
    setOpen(true)
  }

  return (
    <>
      <a className="skip" href="#shop">Skip to the outfit</a>
      <header className="top">
        <a href="#top" aria-label="Crinkled Loom, back to the top"><Logo className="top-logo" /></a>
        <nav>
          <a href="#shop">Shop</a>
          <a href="#details">Details</a>
          <button type="button" onClick={() => setOpen(true)}>{count ? `Bag (${count})` : 'Bag'}</button>
        </nav>
      </header>
      <main id="top">
        <ScrollFilm />
        <Shop onAdd={add} saved={saved} onSave={() => setSaved(!saved)} />
        <Details />
        <Worn />
      </main>
      <footer className="foot">
        <svg className="foot-wave" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
          <path className="is-back" d="M0 96C190 10 420 4 690 70s500 78 750-30v120H0Z" />
          <path d="M0 128C230 40 470 50 730 106s480 40 710-26v80H0Z" />
        </svg>
        <div className="foot-inside">
          <Logo stacked className="foot-logo" />
          <p>{BRAND.tagline}</p>
          <a href={BRAND.instagram} target="_blank" rel="noreferrer">{BRAND.handle}</a>
          <p>Made in India</p>
        </div>
      </footer>
      <Bag open={open} items={items} onClose={() => setOpen(false)} onChange={change} />
    </>
  )
}
