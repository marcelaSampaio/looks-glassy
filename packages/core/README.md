# @looks-glassy/core

Framework-agnostic core for the looks-glassy UI effect — physics-based refraction, SVG displacement map generation, and filter building.

## Installation

```bash
npm install @looks-glassy/core
```

## Usage

```typescript
import { createLooksGlassyFilter, injectSvgFilter } from '@looks-glassy/core';

const filter = createLooksGlassyFilter({
  width: 300,
  height: 200,
  refraction: { surface: 'convex_squircle', glassThickness: 80 },
  specular: { opacity: 0.45 },
  enhancement: { blur: 0.4, borderRadius: 32 },
});

const cleanup = injectSvgFilter(filter.svgMarkup);
Object.assign(myElement.style, filter.elementStyles);

// Clean up when done
cleanup();
```

## Exports

| Export | Description |
|--------|-------------|
| `createLooksGlassyFilter()` | Build a complete SVG filter + CSS styles for a given size and config |
| `injectSvgFilter()` | Inject SVG markup into the DOM, returns a cleanup function |
| `generateDisplacementMap()` | Generate a displacement map as a PNG data URL |
| `generateSpecularMap()` | Generate a specular highlight map as a PNG data URL |
| `calculateRefractionProfile()` | Pre-calculate Snell's law displacement profile |
| `SURFACE_FUNCTIONS` | Record of built-in surface profile functions |
| `resolveSurface()` | Resolve a surface type string to its function |
| `supportsBackdropSvgFilter()` | Detect browser support for SVG backdrop-filter |

All TypeScript types (`LooksGlassyConfig`, `LooksGlassyFilter`, `SurfaceType`, `SurfaceFunction`, etc.) are also exported.

## Documentation

See the [main repository](https://github.com/marcelaSampaio/looks-glassy) for full documentation, examples, and demos.

## License

[MIT](../../LICENSE)
