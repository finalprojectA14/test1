import { asset } from '../lib/asset.js'
import GauzeLayers from './GauzeLayers.jsx'

export default function Details() {
  return (
    <section className="details" id="details" aria-labelledby="details-title">
      <h2 id="details-title" className="details-title">How it is made</h2>

      <article className="detail">
        <div className="detail-photo is-embroidery">
          <img src={asset('photos/detail-embroidery.webp')} alt="Pink starfish and green coral embroidered beside a row of covered buttons" width="900" height="1592" loading="lazy" />
        </div>
        <div className="detail-words">
          <img className="detail-shape" src={asset('brand/star.svg')} alt="" loading="lazy" />
          <h3>The embroidery</h3>
          <p>The design comes from things you might pick up on a walk along the shore. A starfish rests near the strap, a shell sits on the other side, and a sprig of coral grows beside the buttons.</p>
          <p>The stitches follow each shape. They run along the arms of the starfish, fan out across the ribs of the shell and branch with the coral. You can feel them slightly raised under your fingers.</p>
          <p>The motifs are spaced well apart, so the crinkle of the cloth still shows.</p>
        </div>
      </article>

      <article className="detail is-flipped">
        <div className="detail-photo is-gauze">
          <img src={asset('photos/detail-gauze.webp')} alt="Crinkled lilac gauze gathered into a frill over the trousers" width="792" height="1192" loading="lazy" />
        </div>
        <div className="detail-words">
          <img className="detail-shape" src={asset('brand/flower.svg')} alt="" loading="lazy" />
          <h3>The cloth</h3>
          <p>Double gauze is two thin, open layers of cloth held together by tiny stitches. The gap between them lets air through, which is why it feels cool on a hot day and soft against the skin.</p>
          <p>Ours is organic, which means the fibre is grown without synthetic pesticides or fertilisers. It is a gentler way to make something you will wear often.</p>
          <p>The crinkle is part of the cloth, so you can skip the iron. Wash it by hand, dry it in the shade, and it will soften with time.</p>
          <GauzeLayers />
        </div>
      </article>

      <article className="detail">
        <div className="detail-photo is-hem">
          <img src={asset('photos/detail-hem.webp')} alt="The neat folded hem of the trousers above a strappy sandal" width="788" height="1024" loading="lazy" />
        </div>
        <div className="detail-words">
          <img className="detail-shape" src={asset('brand/cross.svg')} alt="" loading="lazy" />
          <h3>The stitching</h3>
          <p>Loose cloth needs careful sewing. The frill is gathered a little at a time so the folds stay even all the way around the waist.</p>
          <p>At the ankle, the hem is turned up deep and stitched flat. That bit of extra weight helps the wide leg fall straight and move well when you walk.</p>
          <p>The buttons down the front are covered in the same lilac cloth, so nothing breaks the line of the top.</p>
        </div>
      </article>
    </section>
  )
}
