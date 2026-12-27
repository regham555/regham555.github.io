# Ram Ghimire — Portfolio

A responsive React portfolio featuring an experience timeline, projects,
photography, contact information, dark mode, and a downloadable resume.

Live at [regham555.github.io](https://regham555.github.io/).

## Technical features

### Home: mountains and sky

- **WebGPU particle ridge.** Up to 40,000 particles form a mountain range from a
  height map generated in the browser. They part around the cursor.
  (`HeroRidge.jsx`, `range.js`)
- **Labels pinned to a 3D scene.** The particle camera's projection is repeated
  in JavaScript, so the HTML labels for Tserko Ri, Gosaikunda and Langtang
  Valley land on the terrain. Each opens a photo card. (`HeroPeaks.jsx`)
- **Flags you can plant.** A click on the ridge is matched to the nearest point
  of the terrain. A dotted trail follows the ground between flags, which are
  saved in `localStorage`. (`HeroFlags.jsx`, `flags.js`)
- **Dust greeting.** The greeting breaks into dots that blow away on the wind
  while the next language settles into place: English, Spanish and Hindi.
  (`Greeting.jsx`, `greetingDust.js`)

### Day and night: Home, Work and Contact

- **Draggable sun and moon.** Dragging changes the time of day, blending the sky
  and ridge colors, and setting one raises the other and switches the theme. The
  time carries over between pages. (`Sky.jsx`, `daylight.js`)
- **Constellations.** Stars link to the cursor, and hidden shapes draw
  themselves when it comes near. (`stars.js`)
- **Clouds and birds.** Dotted clouds part around the cursor, and a flock flies
  in formation, scatters and regroups. (`clouds.js`)
- **Bats.** At night they hang from a branch, take short flights and scatter
  from the cursor before returning to their places. (`bats.js`)

### Experience: the trail

- **Ridge to trail.** Scrolling pours grains from the ridge into a single dot,
  which then walks a winding path through each job, leaving footprints and dust.
  (`useTrail.js`, `pour.js`, `dust.js`)
- **Fast path following.** The curve is sampled once and searched with a binary
  search, avoiding slow `getPointAtLength` calls on every frame.
- **Generated contour map.** The background map lines are drawn from noise with
  marching squares. (`contours.js`)
- **Dusk while scrolling.** The page color deepens with progress along the trail,
  using a CSS variable and `color-mix()`.
- **Landscape in the margins.** Dotted peaks, pines, a flowing river and hills
  drift past at different speeds, and a goat looks up as the dot goes by.
  (`scenery.js`)
- **Job sketches.** A small SVG drawing for each job draws itself on arrival.
  (`Sketch.jsx`)
- **Nightfall.** Part of the way down, a light page fades to night using
  registered CSS color properties, with stars, fireflies and a campfire.
  (`theme.js`, `scenery.js`)
- **Compass.** At the end of the trail, its needle follows the cursor and its
  points link to the other pages. (`Compass.jsx`)

### Photography

- **Pushback transition.** Each photo slides up with the scroll while the one
  before it shrinks, darkens and recedes. Only `transform`, `opacity` and corner
  radius change. (`useGallery.js`)
- **Layouts by screen shape.** Tall photos sit side by side on wide screens, and
  wide photos stack on tall ones.
- **Loading ahead.** Only nearby photos are loaded, over small WebP previews, and
  they are decoded before they appear.
- **Lightbox.** Supports arrow keys, swiping and Escape, and keeps keyboard focus
  inside while open. (`Lightbox.jsx`)

### Across the site

- **No theme flash.** The theme is set before the first paint, from the saved
  choice or the system preference.
- **Reduced motion.** With `prefers-reduced-motion`, animations are cut back, the
  trail is shown complete and the gallery becomes a plain list.
- **Fallback without WebGPU.** The rest of the page works without the ridge.
- **Keyboard access.** The sun and moon work as a slider with the arrow keys, and
  the labels, flags and gallery can be used without a mouse.
- **Less work in the background.** The shader library loads separately from the
  page, and the sky stops drawing when it is off screen.

## Built with

React 19, React Router, Vite, the [`shaders`](https://www.npmjs.com/package/shaders)
library, Canvas 2D, SVG and plain CSS. Pushing to `main` deploys to GitHub Pages
through GitHub Actions.

## Running it locally

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `dist` |
| `npm run preview` | Serves the built site |
| `npm run lint` | Checks the code with oxlint |
| `npm run thumbs` | Regenerates the photo previews |
