import { useState } from 'react'
import { BRAND, PHOTOS, PRODUCT } from '../data/product.js'
import { asset } from '../lib/asset.js'

export default function Shop({ onAdd, saved, onSave }) {
  const [photo, setPhoto] = useState(0)
  const [size, setSize] = useState(null)
  const [missing, setMissing] = useState(false)
  const current = PHOTOS[photo]

  function add() {
    if (!size) {
      setMissing(true)
      document.getElementById('size-first')?.focus()
      return
    }
    onAdd(size)
  }

  return (
    <section className="shop" id="shop" aria-labelledby="shop-title">
      <div className="shop-gallery">
        <div className="shop-thumbs">
          {PHOTOS.map((item, i) => (
            <button key={item.src} type="button" aria-label={`Show photo ${i + 1}: ${item.alt}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}>
              <img src={asset(item.cutout ? 'photos/model-small.webp' : item.src)} alt="" className={item.cutout ? 'is-cutout' : ''} />
            </button>
          ))}
        </div>
        <div className="shop-photo">
          <img src={asset(current.src)} alt={current.alt} className={current.cutout ? 'is-cutout' : ''} />
        </div>
      </div>

      <div className="shop-info">
        <h2 id="shop-title">{PRODUCT.name}</h2>
        <p className="shop-summary">{PRODUCT.summary}</p>
        <p className="shop-price">{PRODUCT.price ?? 'Price on request'}</p>

        <fieldset className="shop-sizes">
          <legend>Size</legend>
          {PRODUCT.sizes.map((name, i) => (
            <label key={name}>
              <input
                id={i === 0 ? 'size-first' : undefined}
                type="radio"
                name="size"
                value={name}
                checked={size === name}
                aria-describedby={missing ? 'size-help' : undefined}
                onChange={() => {
                  setSize(name)
                  setMissing(false)
                }}
              />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <p id="size-help" className="shop-help" role="status">
          {missing
            ? 'Choose a size, then add it to your bag.'
            : size === 'Made to order'
              ? 'Send us your measurements on Instagram and we will sew it to fit.'
              : ''}
        </p>

        <dl className="shop-facts">
          {PRODUCT.facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <h3>Care</h3>
        <ul className="shop-care">
          {PRODUCT.care.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <p className="shop-ask">
          Not sure of your size? <a className="text-link" href={BRAND.instagram} target="_blank" rel="noreferrer">Message us on Instagram</a>
        </p>

        <div className="shop-actions">
          <button type="button" className="button is-quiet" aria-pressed={saved} onClick={onSave}>
            {saved ? 'Saved' : 'Save'}
          </button>
          <button type="button" className="button" onClick={add}>Add to bag</button>
        </div>
      </div>
    </section>
  )
}
