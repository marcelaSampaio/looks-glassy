# @looks-glassy

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-3178c6.svg)](https://www.typescriptlang.org/)

Refractive **looks-glassy** UI components for **React** and **Angular** — physics-based SVG displacement maps that approximate Apple's iOS 26 glass effect, with graceful fallbacks for all browsers.

<p align="center">
  <img src="docs/images/hero.png" alt="@looks-glassy demo — refractive glass UI components" width="720" />
</p>

## Packages

| Package | Description |
|---------|-------------|
| `@looks-glassy/core` | Framework-agnostic refraction pipeline, displacement map generation, SVG filter builder |
| `@looks-glassy/react` | `<LooksGlassy>` React component with typed props and ref support |
| `@looks-glassy/angular` | `LooksGlassyComponent` and `LooksGlassyDirective` for Angular 17+ |

## Installation

```bash
# React
npm install @looks-glassy/core @looks-glassy/react

# Angular
npm install @looks-glassy/core @looks-glassy/angular
```

## Quick Start — React

```tsx
import { LooksGlassy } from '@looks-glassy/react';

function App() {
  return (
    <LooksGlassy style={{ width: 300, height: 200 }}>
      <p>Content behind glass</p>
    </LooksGlassy>
  );
}
```

All props are optional — the defaults produce a subtle, Apple-style glass panel out of the box.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `surface` | `SurfaceType \| SurfaceFunction` | `'convex_squircle'` | Surface profile shape |
| `glassThickness` | `number` | `80` | Virtual glass thickness (affects refraction strength) |
| `bezelWidth` | `number` | `24` | Curved bezel width (px) |
| `refractiveIndex` | `number` | `1.5` | Index of refraction (1.0 = none, 1.5 = glass, 2.0+ = heavy) |
| `scaleRatio` | `number` | `1.0` | Displacement scale multiplier |
| `specularOpacity` | `number` | `0.45` | Specular highlight opacity (0-1) |
| `specularAngle` | `number` | `Math.PI / 3` | Light angle (radians) |
| `specularSaturation` | `number` | `5` | Color saturation boost (0-12) |
| `blur` | `number` | `0.4` | Pre-displacement Gaussian blur (px) |
| `tintColor` | `[r, g, b]` | `[255, 255, 255]` | Glass tint RGB |
| `tintOpacity` | `number` | `0.05` | Tint opacity (0-1) |
| `innerShadowBlur` | `number` | `22` | Inner shadow blur (px) |
| `innerShadowSpread` | `number` | `-4` | Inner shadow spread (px) |
| `innerShadowColor` | `string` | `'rgba(255,255,255,0.45)'` | Inner shadow CSS color |
| `outerShadowBlur` | `number` | `24` | Outer box-shadow blur (px) |
| `borderRadius` | `number` | `32` | Border radius (px) |
| `width` / `height` | `number` | auto-measured | Override element dimensions |

## Quick Start — Angular

```typescript
import { Component } from '@angular/core';
import { LooksGlassyComponent } from '@looks-glassy/angular';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [LooksGlassyComponent],
  template: `
    <looks-glassy [width]="300" [height]="200">
      <p>Content behind glass</p>
    </looks-glassy>
  `,
})
export class DemoComponent {}
```

### Directive Usage

Apply the effect to any existing element:

```typescript
import { LooksGlassyDirective } from '@looks-glassy/angular';

@Component({
  standalone: true,
  imports: [LooksGlassyDirective],
  template: `
    <div looksGlassy
         [lgWidth]="300"
         [lgHeight]="200"
         style="width: 300px; height: 200px;">
      Content
    </div>
  `,
})
export class DemoComponent {}
```

Both `LooksGlassyComponent` and `LooksGlassyDirective` accept the same inputs as the React props above. The directive uses `lgWidth` / `lgHeight` instead of `width` / `height` to avoid conflicts with native HTML attributes.

## Surface Types

| Type | Description |
|------|-------------|
| `convex_squircle` | Apple's preferred shape — smooth gradients, soft edges |
| `convex_circle` | Spherical dome — sharper refraction at edges |
| `concave` | Bowl shape — diverges rays outward |
| `lip` | Blended rim (convex) + center dip (concave) |

You can also pass a custom `SurfaceFunction: (x: number) => number` where `x` is normalized distance from edge `[0, 1]` and the return value is height `[0, 1]`.

## Using the Core Directly

```typescript
import {
  createLooksGlassyFilter,
  injectSvgFilter,
} from '@looks-glassy/core';

const filter = createLooksGlassyFilter({
  width: 300,
  height: 200,
  refraction: { surface: 'convex_squircle', glassThickness: 80 },
  specular: { opacity: 0.45 },
  enhancement: { blur: 0.4, borderRadius: 32 },
});

// Inject SVG into DOM
const cleanup = injectSvgFilter(filter.svgMarkup);

// Apply styles to your element
Object.assign(myElement.style, filter.elementStyles);

// Clean up when done
cleanup();
```

## How It Works

1. A **surface function** defines the glass curvature profile
2. **Snell's law** traces refracted rays through the glass for 128 samples along the radius
3. Displacement magnitudes are normalized and converted to a **2D vector field**
4. Vectors are encoded into an **SVG displacement map** (Red = X, Green = Y; 128 = neutral)
5. An **SVG filter chain** applies blur, displacement, saturation, and specular blending
6. The filter is applied via `backdrop-filter: url(#filterId)` (Chromium only)
7. A **specular highlight** map is blended on top for rim light

## Browser Support

| Browser | Effect |
|---------|--------|
| **Chrome / Chromium** | Full refraction + specular highlights via SVG `backdrop-filter` |
| **Safari** | Fallback: `backdrop-filter: blur(...)` + tint overlay |
| **Firefox** | Fallback: `backdrop-filter: blur(...)` + tint overlay |

The library auto-detects support and degrades gracefully. The fallback still looks good — it just lacks the refractive distortion.

## Demo

### Interactive Playground (vanilla JS)

```bash
cd demo && npx serve .
```

Open in **Chrome** for the full effect.

### React Example App

```bash
cd examples/react-app && npm install && npm run dev
```

<img src="docs/images/react-example.png" alt="React example app" width="720" />

### Angular Example App

```bash
cd examples/angular-app && npm install && npm start
```

<img src="docs/images/angular-example.png" alt="Angular example app" width="720" />

## Performance Notes

- Changing shape, size, or bezel width **regenerates the displacement map** (canvas operation). The library caches maps by geometry with an LRU cache (32 entries).
- For static glass panels, the map is generated once and reused as a data URL.
- The SVG filter itself runs on the GPU and is performant for static or slowly-changing content.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup and guidelines.

## Acknowledgments

- [looks-glassy in the Browser — kube.io](https://kube.io/blog/looks-glassy-css-svg/) — refraction, displacement maps, and specular technique
- [archisvaze/looks-glassy](https://github.com/archisvaze/looks-glassy) — demo inspiration and additional controls

## License

[MIT](./LICENSE)
