# CLASSICCC launch motion graphic

The 35-second launch film (16:9, 3840×2160, 60 fps) is built as one HTML page in which
every frame is a pure function of time: `render(t)`. That makes it exact and re-renderable.

- `index.html` — the whole animation (scenes, timings and the walking character rig).
  Product photos are read straight from `public/products/`.
- `img/pg-*.jpg` — real desktop screenshots of the store used in the 3D page stack.
- `preview.js` — stills: `node preview.js <outdir> 2.5 10 21`
- `render.js` — video: `node render.js out.mp4 <fps> <scale> <jpeg-quality> [t0] [t1]`
  e.g. `node render.js launch-4k.mp4 60 2 95` (scale 2 = 4K). Needs Playwright + ffmpeg.

Scenes (seconds): 0 the walk · 4.5 the touch · 5.7 brand loader · 9.7 the shop builds,
3D page stack · 14.5 product page, size + add to bag · 19.6 the collection orbit ·
24.8 checkout + Paystack · 29.6 finale “classiccc.shop” · 33.2 collapses back to the dot
(the last frame meets the first, so it loops).
