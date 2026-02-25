export {
  createLiquidGlassFilter,
  injectSvgFilter,
} from './filter-builder.js';

export { SURFACE_FUNCTIONS, resolveSurface } from './surfaces.js';
export { calculateRefractionProfile } from './refraction.js';
export {
  generateDisplacementMap,
  generateSpecularMap,
} from './displacement-map.js';
export { supportsBackdropSvgFilter } from './detect.js';

export type {
  SurfaceFunction,
  SurfaceType,
  RefractionOptions,
  SpecularOptions,
  EnhancementOptions,
  LiquidGlassConfig,
  LiquidGlassFilter,
} from './types.js';
