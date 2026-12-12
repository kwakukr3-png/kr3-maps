# Kr3 Maps

Make your own map posters and wallpapers: search any city, pick a theme and layout, set the text, and export
PNG, PDF or layered SVG. Every poster is credited "© Kr3 Maps".

**Use it live:** https://kwakukr3-png.github.io/kr3-maps/

## 🌐 New: the globe upgrade

Kr3 Maps adds a 3D globe to the poster maker. Press **Globe** under the poster to open it.

- **A spinning Earth in your poster's colours.** It uses the poster's own theme, with coastlines and country
  borders drawn in the theme's accent colour, and a pulsing pin on your city.
- **Fly in.** Press **Fly to *your city*** and the camera dives from space down to street level, then fades
  into the finished poster.
- **Pick a place on the globe.** Click anywhere on the Earth to fly there. That spot becomes the poster's
  location and its name fills in by itself.
- **Drag to spin, scroll to zoom.** Close the globe with **Close** or the Esc key.
- Changing the theme repaints the globe too. With "reduce motion" turned on in your system, the globe stays
  still and the fly-in is instant.

The globe lives in `src/features/map/ui/GlobeView.tsx` and is built with MapLibre's globe projection.

## Run it on your computer

```bash
npm install
npx vite --host
```

Then open http://localhost:5173.

## Put it online

The live site is served by GitHub Pages from the `gh-pages` branch. After changing the code, publish the
new version with:

```bash
sh scripts/deploy-pages.sh
```

## Credits and license

Kr3 Maps is based on the Terraink source code (https://github.com/yousifamanuel/terraink),
© 2026 Yousuf Amanuel, licensed under the GNU AGPL-3.0. See `LICENSE`.

- The Terraink name and logo are trademarks of their owner and are not used here; Kr3 Maps has its own name and logo.
- Because Kr3 Maps is online for anyone to use, its full source code is offered here, as the AGPL requires.
- Map data © OpenStreetMap contributors.

The original project README is kept in `UPSTREAM-README.md`.
