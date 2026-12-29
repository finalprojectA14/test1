import { useEffect, useRef } from 'react'
import { BRAND, PRODUCT } from '../data/product.js'
import { asset } from '../lib/asset.js'

export default function Bag({ open, items, onClose, onChange }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])

  return (
    <dialog ref={dialog} className="bag" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="bag-inside">
        <header>
          <h2 id="bag-title">Your bag</h2>
          <button type="button" className="text-link" onClick={onClose}>Close</button>
        </header>
        {items.length === 0 ? (
          <p>Your bag is empty. Choose a size and add the Ocean Bloom Co-ords to start.</p>
        ) : (
          <>
            <ul>
              {items.map((item) => (
                <li key={item.size}>
                  <img src={asset('photos/model-small.webp')} alt="" />
                  <div>
                    <p className="bag-name">{PRODUCT.name}</p>
                    <p>Size: {item.size}</p>
                    <div className="bag-count">
                      <button type="button" aria-label={`One fewer in size ${item.size}`} onClick={() => onChange(item.size, item.count - 1)}>−</button>
                      <span>{item.count}</span>
                      <button type="button" aria-label={`One more in size ${item.size}`} onClick={() => onChange(item.size, item.count + 1)}>+</button>
                      <button type="button" className="text-link" onClick={() => onChange(item.size, 0)}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <p>We take orders by message. Tell us your size and we will confirm the price and delivery.</p>
            <a className="button" href={BRAND.instagram} target="_blank" rel="noreferrer">Order on Instagram</a>
          </>
        )}
      </div>
    </dialog>
  )
}
