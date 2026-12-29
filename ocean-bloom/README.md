# Ocean Bloom Co-ords, by Crinkled Loom

A one-page website for the lilac Ocean Bloom outfit. As you scroll, the camera moves in on the embroidery, the organic double gauze and the stitching, then pulls back to show the whole outfit. Below that are the shop section, a longer read on how it is made, and the outdoor photos.

## Run it on your computer

You only need to do steps 1 and 2 once.

**1. Install Node.js.** Go to https://nodejs.org, download the version marked LTS and install it with the default options. Node 22.12 or newer is needed. To check, open a terminal and type:

```bash
node -v
```

**2. Unzip the project and open a terminal inside the `ocean-bloom` folder.**

- Windows: right-click the zip and choose Extract All. Open the `ocean-bloom` folder that has `package.json` in it, click the address bar, type `cmd` and press Enter.
- Mac: double-click the zip. Open Terminal, type `cd ` with a space after it, drag the `ocean-bloom` folder into the window and press Enter.
- VS Code: File, Open Folder, choose `ocean-bloom`, then Terminal, New Terminal.

Then install the parts the project uses. This needs the internet and takes a minute or so.

```bash
npm install
```

**3. Start the website.**

```bash
npm run dev
```

Your browser opens on its own. If it does not, go to http://localhost:5173. Leave the terminal open while you work. Changes you save show up straight away. To stop, press Ctrl + C in the terminal.

Opening `index.html` by double-clicking will show a blank page. The site has to be started with the command above.

### See it on your phone

Connect the phone to the same Wi-Fi, then run this and open the "Network" address it prints:

```bash
npm run dev -- --host
```

## Change things

| I want to change | Open this file |
| --- | --- |
| The price, sizes, care and fabric lines | `src/data/product.js` |
| The words in the scrolling part | `src/data/film.js` |
| Where the camera stops, and how close it gets | `src/data/film.js` |
| How long the scrolling part lasts | `PACE.screens` in `src/data/film.js` |
| The longer text about embroidery, cloth and stitching | `src/components/Details.jsx` |
| Colours and fonts | top of `src/index.css` |
| Photos | replace the files in `public/photos`, keeping the same names |

The price is empty for now, so the page says "Price on request". Put the real one in `price` in `src/data/product.js`, for example `price: '₹4,999'`.

## Put it online

```bash
npm run build
```

This makes a `dist` folder. Upload what is inside it to any web host. To look at that finished version on your own computer first:

```bash
npm run preview
```

## Before it goes live

- **Cravelo is a demo font.** The file supplied has letters only, with no numbers or punctuation, and demo fonts usually cannot be used commercially. Buy the full version and replace `public/fonts/cravelo.woff2`. Check that you have a web licence for Sloop too.
- **Check the claims.** The page says the double gauze is organic. Keep the supplier's certificate or paperwork that backs this up.
- **Use larger photos if you have them.** The studio photo was small, so the garment was enlarged and sharpened with software for the close-ups. Original camera files will look better.
- **Orders go through Instagram.** The bag is saved only in the visitor's browser. There is no payment step.

## If something goes wrong

- `node` or `npm` is not recognised: close the terminal, open it again, and reinstall Node.js if it still fails.
- `Could not read package.json`: the terminal is in the wrong folder. Go into the one that contains `package.json`.
- Errors after `npm install`: delete the `node_modules` folder and run `npm install` again.
