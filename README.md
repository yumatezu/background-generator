# Prism Background Generator

A browser-based wallpaper generator that arranges the Prism character (filled and
outline variants) or circles into random and structured patterns. Generate,
pause, resume, or finish a pattern, then download it as PNG, JPEG, or editable SVG.

![Example Prism Pop background](examples/prism-pop.png)

This version refactors the original single-page generator into native JavaScript
modules. It is a static website with no backend, no required package downloads,
no CDN dependencies, and no build step.

## Run locally

Use a local HTTP server because native JavaScript modules must be served over HTTP,
rather than opened directly from the filesystem.

With Python 3:

```sh
python3 -m http.server 8000
```

On Windows, if Python is installed via the Python launcher:

```powershell
py -m http.server 8000
```

Open http://localhost:8000.

Alternatively, `npm run dev` starts the Python 3 server. Node.js 20+ is needed
only for running the automated tests.

## Deploy to GitHub Pages

The project is ready for the `yumatezu/background-generator` repository. Commit
the **contents** of this folder to the root of that repository, including
`.nojekyll` and the hidden `.github/` folder. No compiled output is necessary.

In the repository's GitHub Pages settings, choose deployment from a branch,
select your default branch (usually `main`), and select `/ (root)` as its source.
The usual project page address is:

https://yumatezu.github.io/background-generator/

All paths use relative URLs, so the site also works under a different repository
name or a custom domain. GitHub Pages configuration and publication are separate
from this source package; they are not performed by the code.

## How it is organized

```
background-generator/
├── index.html                  # Semantic HTML, controls, and preview
├── styles/
│   └── main.css                 # Theme variables, layout, responsive behavior
├── src/
│   ├── main.js                  # Application entry point; connects UI and engine
│   ├── config.js                # Defaults, validation, limits, palettes, swatches
│   ├── algorithms/
│   │   ├── index.js             # Algorithm registry and UI menu metadata
│   │   ├── organic.js           # Poisson, flow field, Mitchell, rejection
│   │   ├── curves.js            # Hilbert, phyllotaxis, Archimedean spiral
│   │   └── grids.js             # Hex, honeycomb, square, concentric rings
│   ├── core/
│   │   ├── sampler.js           # Point attributes and algorithm execution
│   │   ├── spatial-grid.js      # Collision and nearest-neighbor queries
│   │   └── generator.js         # Animation scheduling and playback lifecycle
│   ├── render/
│   │   ├── shapes.js            # Single source of truth for Prism vector artwork
│   │   ├── canvas.js            # Cached sprite renderer and preview animation
│   │   ├── svg.js               # Vector serialization and artwork previews
│   │   └── export.js            # PNG, JPEG and SVG download handlers
│   └── ui/
│       ├── controls.js          # Form defaults, listeners, and state snapshots
│       └── workspace.js         # Responsive sidebar, preview size and status
├── examples/
│   └── prism-pop.png            # Sample generated wallpaper
├── tests/
│   ├── sampler.test.js          # Algorithms, collisions, configuration, SVG
│   └── generator.test.js        # Playback scheduling and lifecycle
├── .github/workflows/test.yml  # Automated tests on GitHub Actions
├── .nojekyll
└── package.json
```

### Architectural flow

The settings panel captures an immutable configuration when Regenerate is clicked.
The entry point passes that configuration to the generation controller. The
controller advances a sampler in small animation-frame batches. The sampler uses
a selected algorithm and a spatial grid to create point records, then hands
accepted records to the Canvas renderer. The vector exporter serializes the same
records with the same shape geometry, independently of Canvas.

Settings changes take effect on the next regeneration; animation speed takes effect
during generation. Exports are snapshots of the points placed so far. Raster
exports settle their current animation before encoding; SVG uses the final shapes.

### Common changes

| Change | File |
| --- | --- |
| Add or edit a palette, resolution preset, or swatch | `src/config.js` |
| Change default image size or density | `src/config.js` |
| Change the Prism artwork | `src/render/shapes.js` |
| Add a new sampling algorithm | `src/algorithms/` and `src/algorithms/index.js` |
| Change animation duration/easing | `src/render/canvas.js` |
| Change generation speed or scheduling | `src/core/generator.js` |
| Add an export format | `src/render/export.js`, `index.html` |
| Restyle the controls or workspace | `styles/main.css` |
| Change the settings panel | `index.html`, `src/ui/controls.js` |

### Add an algorithm

Each algorithm is a generator function that accepts a Sampler. Call
`sampler.place(x, y)` to construct and store a point if the candidate is valid.
Yield the accepted point (or `null` if rejected). Returning ends generation,
so no algorithm needs to manage animation or update the DOM itself.

For example:

```js
export function* diagonal(sampler) {
  const { width, height, prismSize, gap } = sampler.config;
  const step = prismSize + gap;

  for (let x = 0; x < width; x += step) {
    yield sampler.place(x, x / width * height);
  }
}
```

Import the function into `src/algorithms/index.js` and register an entry with
a unique ID, a label, and the function:

```js
{ id: 'diagonal', label: 'Diagonal Line', generate: diagonal }
```

It automatically appears in the selection menu. Add tests covering its visual
bounds or layout invariants. The Sampler also exposes `radius()`, `random()`
(an injectable random function), and `grid.nearestDistanceSquared(x, y)`.

## Testing

```sh
npm test
```

No install is necessary. Node's built-in test runner checks all eleven sampling
algorithms, configuration limits, point clearance, artwork serialization and
generation lifecycle. GitHub Actions runs the same tests after pushes and pull requests.

For a manual browser smoke test, load the page, pause/resume, finish, test all
three downloads, change the settings and regenerate, then resize to mobile width.

## Notes and intentional behavior

- Random layouts and colors vary from one generation to another.
- Organic sampling uses approximate circular bounding radii rather than exact
  silhouette collision detection. Fixed-lattice layouts intentionally preserve
  grid positions even with random sizes, so they can have overlapping artwork.
- Finish Instantly prioritizes speed but yields between batches so the browser
  can remain responsive. Very large or dense images may still take time and
  consume substantial memory; reduce the resolution/size density if needed.
- PNG and JPEG are raster images; SVG uses reusable vector symbols, not a
  raster screenshot. The on-screen preview is scaled without reducing the
  resolution of the actual output.
- The artwork and algorithms are preserved from the supplied page, with a
  refreshed dependency-free stylesheet, bounded sprite cache, and minor
  implementation differences. Generated images are not pixel-identical to the
  original random output.
