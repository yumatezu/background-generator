# Prism Background Generator

A browser-based procedural graphics tool for creating colorful, customizable wallpapers using the Prism character, geometric shapes, and spatial sampling algorithms.

Prism Background Generator combines generative art with computational geometry, producing layouts that range from organic, randomized distributions to structured lattices and spirals. Everything runs locally in the browser, from pattern generation to high-resolution image export.

![A Full HD wallpaper generated using Poisson disc sampling and the Prism Pop palette](examples/prism-pop.png)

## Features

- **11 sampling algorithms** for organic patterns, space-filling curves, spirals, and geometric grids
- **Customizable artwork** — filled and outlined Prism characters, mixed variants, and circles
- **Color controls** — locally generated harmonious palettes, curated presets, full-spectrum randomization, and custom background and foreground colors
- **Geometry controls** — adjustable density, size variation, and rotation
- **Interactive generation** — animated placement with pause, resume, speed adjustment, and accelerated completion
- **High-resolution output** — presets for desktop and mobile wallpapers, including Full HD, QHD, and 4K, plus custom dimensions
- **PNG, JPEG, and SVG export** — raster images or scalable vector artwork
- **Responsive interface** — works on desktop and mobile browsers

## Sampling algorithms

| Category | Algorithms |
| --- | --- |
| Organic sampling | Poisson Disc, Organic Flow Field, Mitchell's Best-Candidate, Random Rejection |
| Curves and spirals | Hilbert Curve, Golden Spiral (Phyllotaxis), Archimedean Spiral |
| Structured layouts | Hexagonal Grid, Honeycomb, Square Grid, Concentric Rings |

Organic algorithms use circular clearance approximations and a spatial grid to accelerate collision and nearest-neighbor queries. Structured layouts retain ordered placement, allowing overlapping artwork when randomized sizes exceed the lattice spacing.

## Random palette generation

The **Random harmonious palette** mode creates a new, reusable palette for each
background instead of independently randomizing every shape. Choose between
3 and 10 colors and select an analogous, complementary, split-complementary,
triadic, tetradic, monochromatic, or randomly selected harmony. Tetradic
harmonies require at least four colors.

Palettes are generated locally in OKLCH, mapped into the sRGB gamut, and
adjusted for contrast with the selected background color. The active palette
is shown in the settings panel and shared by the Canvas and SVG renderers.
No external palette service or API key is needed.

## Technical overview

The application is built with **HTML, CSS, native JavaScript ES modules, Canvas 2D, and SVG**, without external runtime dependencies, a backend, or a build pipeline.

```mermaid
flowchart LR
    A[Configuration] --> B[Generation controller]
    B --> C[Sampling engine]
    C <--> D[Sampling algorithms]
    C <--> E[Spatial grid]
    P[Palette generator] --> C
    C --> F[Point records]
    F --> G[Canvas renderer]
    F --> H[SVG renderer]
    I[Shared vector artwork] --> G
    I --> H
    G --> J[Live preview / PNG / JPEG]
    H --> K[SVG export]
```

- **Incremental generation:** sampling and rendering are scheduled in small batches using `requestAnimationFrame`, allowing generation to be paused or resumed.
- **Spatial indexing:** point placement uses neighborhood queries rather than comparing every candidate against every existing point.
- **Shared geometry:** Canvas previews and vector exports use the same Prism artwork definitions, ensuring consistent shapes across formats.
- **Efficient rendering:** a bounded sprite cache and offscreen Canvas layer reduce repeated drawing work.
- **Palette generation:** a standalone, testable color module generates coherent palettes without network requests.
- **Extensible algorithms:** each algorithm is an independent generator function registered through a common interface.

### Project structure

```text
background-generator/
├── index.html             # Application interface
├── styles/                # Theme and responsive layout
├── src/
│   ├── main.js             # Application entry point
│   ├── config.js           # Defaults, palettes and presets
│   ├── algorithms/         # Sampling algorithms and registry
│   ├── core/               # Point placement and scheduling
│   ├── render/             # Artwork, Canvas, SVG and exports
│   └── ui/                 # Controls and workspace
├── examples/               # Generated wallpaper examples
├── tests/                  # Automated tests
└── .github/workflows/      # Continuous integration
```

## Getting started

Clone the repository and serve it with any static HTTP server:

```bash
git clone https://github.com/yumatezu/background-generator.git
cd background-generator
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a modern browser. No package installation or compilation is required.

On Windows, `py -m http.server 8000` can be used with the Python launcher.

## Development

New sampling algorithms can be implemented as generator functions and registered in [`src/algorithms/index.js`](src/algorithms/index.js). Palettes, presets, and configuration limits are managed in [`src/config.js`](src/config.js), while vector artwork is defined in [`src/render/shapes.js`](src/render/shapes.js). Local palette generation lives in [`src/core/palette.js`](src/core/palette.js).

Run the test suite with Node.js 20 or newer:

```bash
npm test
```

The tests cover all 11 sampling algorithms, configuration validation, spatial collision detection, palette generation, SVG serialization, and the generation lifecycle. Tests are also configured to run on GitHub Actions.

## Limitations

Very large canvases and dense patterns can require substantial browser memory and processing time. The placement model uses approximate bounding circles, rather than exact silhouette collisions. Generated patterns are randomized, so regenerating with the same settings produces a different result.
