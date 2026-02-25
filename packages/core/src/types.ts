/** Surface profile function: maps normalized distance from edge [0,1] to height [0,1] */
export type SurfaceFunction = (x: number) => number;

/** Built-in surface profile names */
export type SurfaceType = 'convex_squircle' | 'convex_circle' | 'concave' | 'lip';

/** Core refraction options for the glass effect */
export interface RefractionOptions {
  /** Surface profile type or custom function. Default: 'convex_squircle' */
  surface?: SurfaceType | SurfaceFunction;
  /** Glass thickness in virtual units (affects refraction strength). Default: 80 */
  glassThickness?: number;
  /** Width of the curved bezel in pixels. Default: 24 */
  bezelWidth?: number;
  /** Index of refraction (1.0 = no refraction, 1.5 = glass, 2.0+ = heavy). Default: 1.5 */
  refractiveIndex?: number;
  /** Multiplier on the displacement scale. Default: 1.0 */
  scaleRatio?: number;
  /** Number of samples along the radius for the displacement profile. Default: 128 */
  samples?: number;
}

/** Specular highlight options */
export interface SpecularOptions {
  /** Opacity of the specular highlight layer (0–1). Default: 0.45 */
  opacity?: number;
  /** Light angle in radians. Default: Math.PI / 3 */
  angle?: number;
  /** Color saturation boost applied to the refracted image (0–12). Default: 5 */
  saturation?: number;
}

/** Visual enhancement options (tint, blur, shadow, noise) */
export interface EnhancementOptions {
  /** Gaussian blur amount applied before displacement (px). Default: 0.4 */
  blur?: number;
  /** Glass tint color as [r, g, b] (0–255). Default: [255, 255, 255] */
  tintColor?: [number, number, number];
  /** Glass tint opacity (0–1). Default: 0.05 */
  tintOpacity?: number;
  /** Inner shadow blur in pixels. Default: 22 */
  innerShadowBlur?: number;
  /** Inner shadow spread in pixels (negative = inset). Default: -4 */
  innerShadowSpread?: number;
  /** Inner shadow color (CSS color string). Default: 'rgba(255, 255, 255, 0.45)' */
  innerShadowColor?: string;
  /** Outer box-shadow blur in pixels. Default: 24 */
  outerShadowBlur?: number;
  /** Border radius in pixels. Default: 32 */
  borderRadius?: number;
}

/** Complete looks-glassy configuration */
export interface LooksGlassyConfig {
  refraction?: RefractionOptions;
  specular?: SpecularOptions;
  enhancement?: EnhancementOptions;
  /** Width of the glass element in pixels (required for map generation) */
  width: number;
  /** Height of the glass element in pixels (required for map generation) */
  height: number;
}

/** Result from generating the looks-glassy filter */
export interface LooksGlassyFilter {
  /** Unique filter ID for referencing in CSS */
  filterId: string;
  /** Complete SVG markup to inject into the DOM */
  svgMarkup: string;
  /** CSS styles to apply to the glass element */
  elementStyles: Record<string, string>;
  /** CSS styles for the ::before pseudo-element (tint + inner shadow) */
  beforeStyles: Record<string, string>;
  /** CSS styles for the ::after pseudo-element (backdrop-filter) */
  afterStyles: Record<string, string>;
  /** Whether the full refraction effect is supported in the current browser */
  isFullEffectSupported: boolean;
}
