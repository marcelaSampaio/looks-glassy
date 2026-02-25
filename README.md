# @liquid-glass

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-3178c6.svg)](https://www.typescriptlang.org/)

Refractive **Liquid Glass** UI components for **React** and **Angular** — physics-based SVG displacement maps that approximate Apple's iOS 26 glass effect, with graceful fallbacks for all browsers.

<!-- Add a screenshot or GIF of the demo here -->

## Packages

| Package | Description |
|---------|-------------|
| `@liquid-glass/core` | Framework-agnostic refraction pipeline, displacement map generation, SVG filter builder |
| `@liquid-glass/react` | `<LiquidGlass>` React component with typed props and ref support |
| `@liquid-glass/angular` | `LiquidGlassComponent` and `LiquidGlassDirective` for Angular 17+ |

## Installation

```bash
# React
npm install @liquid-glass/core @liquid-glass/react

# Angular
npm install @liquid-glass/core @liquid-glass/angular
```

## Quick Start — React

```tsx
import { LiquidGlass } from '@liquid-glass/react';

function App() {
  return (
    <LiquidGlass style={{ width: 300, height: 200 }}>
      <p>Content behind glass</p>
    </LiquidGlass>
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
import { LiquidGlassComponent } from '@liquid-glass/angular';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [LiquidGlassComponent],
  template: `
    <liquid-glass [width]="300" [height]="200">
      <p>Content behind glass</p>
    </liquid-glass>
  `,
})
export class DemoComponent {}
```

### Directive Usage

Apply the effect to any existing element:

```typescript
import { LiquidGlassDirective } from '@liquid-glass/angular';

@Component({
  standalone: true,
  imports: [LiquidGlassDirective],
  template: `
    <div liquidGlass
         [lgWidth]="300"
         [lgHeight]="200"
         style="width: 300px; height: 200px;">
      Content
    </div>
  `,
})
export class DemoComponent {}
```

Both `LiquidGlassComponent` and `LiquidGlassDirective` accept the same inputs as the React props above. The directive uses `lgWidth` / `lgHeight` instead of `width` / `height` to avoid conflicts with native HTML attributes.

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
  createLiquidGlassFilter,
  injectSvgFilter,
} from '@liquid-glass/core';

const filter = createLiquidGlassFilter({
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

### Angular Example App

```bash
cd examples/angular-app && npm install && npm start
```

## Performance Notes

- Changing shape, size, or bezel width **regenerates the displacement map** (canvas operation). The library caches maps by geometry with an LRU cache (32 entries).
- For static glass panels, the map is generated once and reused as a data URL.
- The SVG filter itself runs on the GPU and is performant for static or slowly-changing content.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup and guidelines.

## Acknowledgments

- [Liquid Glass in the Browser — kube.io](https://kube.io/blog/liquid-glass-css-svg/) — refraction, displacement maps, and specular technique
- [archisvaze/liquid-glass](https://github.com/archisvaze/liquid-glass) — demo inspiration and additional controls

## License

[MIT](./LICENSE)
