import { asset } from '../lib/asset.js'

export default function Worn() {
  return (
    <section className="worn" aria-label="The outfit worn outdoors">
      <img className="worn-a" src={asset('photos/shoreline.webp')} alt="Worn on the sand at the edge of the sea, with gold bangles and a yellow bag" width="714" height="1280" loading="lazy" />
      <p className="worn-quote">Soft, breathable double gauze, made to be lived in.</p>
      <img className="worn-b" src={asset('photos/yellow-wall.webp')} alt="Worn beside a yellow wall, with a straw bag full of daisies" width="714" height="1280" loading="lazy" />
      <img className="worn-c" src={asset('photos/beach-chair.webp')} alt="Worn with a headscarf and white sunglasses beside a wooden beach chair" width="594" height="1160" loading="lazy" />
    </section>
  )
}
