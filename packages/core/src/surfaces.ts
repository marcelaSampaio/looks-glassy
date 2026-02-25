import type { SurfaceFunction, SurfaceType } from './types.js';

/**
 * Built-in surface profile functions.
 *
 * Each maps a normalized distance-from-edge x ∈ [0, 1] to a height y ∈ [0, 1].
 * The derivative of the height function determines the surface normal,
 * which in turn drives Snell's-law refraction.
 */
export const SURFACE_FUNCTIONS: Record<SurfaceType, SurfaceFunction> = {
  /** Squircle dome — Apple's preferred shape; produces smooth gradients. */
  convex_squircle: (x: number): number =>
    Math.pow(1 - Math.pow(1 - x, 4), 0.25),

  /** Spherical dome — sharp refraction at the edges. */
  convex_circle: (x: number): number =>
    Math.sqrt(1 - (1 - x) * (1 - x)),

  /** Bowl shape — diverges rays outward. */
  concave: (x: number): number =>
    1 - Math.sqrt(1 - (1 - x) * (1 - x)),

  /** Blended rim (convex) + center dip (concave) via smootherstep. */
  lip: (x: number): number => {
    const convex = Math.pow(1 - Math.pow(1 - Math.min(x * 2, 1), 4), 0.25);
    const concave = 1 - Math.sqrt(1 - (1 - x) * (1 - x)) + 0.1;
    // Smootherstep interpolation: 6x^5 - 15x^4 + 10x^3
    const t = 6 * x ** 5 - 15 * x ** 4 + 10 * x ** 3;
    return convex * (1 - t) + concave * t;
  },
};

/** Resolve a surface type string or custom function to a SurfaceFunction. */
export function resolveSurface(
  surface: SurfaceType | SurfaceFunction | undefined
): SurfaceFunction {
  if (typeof surface === 'function') return surface;
  return SURFACE_FUNCTIONS[surface ?? 'convex_squircle'];
}
