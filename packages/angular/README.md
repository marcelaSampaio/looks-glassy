# @liquid-glass/angular

Angular component and directive for the Liquid Glass UI effect — refractive glass with specular highlights, powered by SVG displacement maps.

## Installation

```bash
npm install @liquid-glass/core @liquid-glass/angular
```

**Requires:** Angular 17+

## Component Usage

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

## Directive Usage

Apply the effect to any existing element:

```typescript
import { LiquidGlassDirective } from '@liquid-glass/angular';

@Component({
  standalone: true,
  imports: [LiquidGlassDirective],
  template: `
    <div liquidGlass [lgWidth]="300" [lgHeight]="200"
         style="width: 300px; height: 200px;">
      Content
    </div>
  `,
})
export class DemoComponent {}
```

The directive uses `lgWidth` / `lgHeight` instead of `width` / `height` to avoid conflicts with native HTML attributes.

## Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `surface` | `SurfaceType \| SurfaceFunction` | `'convex_squircle'` | Surface profile shape |
| `glassThickness` | `number` | `80` | Virtual glass thickness |
| `bezelWidth` | `number` | `24` | Curved bezel width (px) |
| `refractiveIndex` | `number` | `1.5` | Index of refraction |
| `scaleRatio` | `number` | `1.0` | Displacement scale multiplier |
| `specularOpacity` | `number` | `0.45` | Specular highlight opacity (0-1) |
| `specularAngle` | `number` | `Math.PI / 3` | Light angle (radians) |
| `specularSaturation` | `number` | `5` | Color saturation boost (0-12) |
| `blur` | `number` | `0.4` | Pre-displacement blur (px) |
| `tintColor` | `[r, g, b]` | `[255, 255, 255]` | Glass tint RGB |
| `tintOpacity` | `number` | `0.05` | Tint opacity (0-1) |
| `innerShadowBlur` | `number` | `22` | Inner shadow blur (px) |
| `innerShadowSpread` | `number` | `-4` | Inner shadow spread (px) |
| `innerShadowColor` | `string` | `'rgba(255,255,255,0.45)'` | Inner shadow color |
| `outerShadowBlur` | `number` | `24` | Outer box-shadow blur (px) |
| `borderRadius` | `number` | `32` | Border radius (px) |

Both the component and directive accept all inputs above. The component uses `width`/`height`, while the directive uses `lgWidth`/`lgHeight`.

## Documentation

See the [main repository](https://github.com/ArkDev7/looks-glassy) for full documentation, examples, and demos.

## License

[MIT](../../LICENSE)
