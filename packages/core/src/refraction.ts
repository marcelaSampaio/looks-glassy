import type { SurfaceFunction } from './types.js';

/**
 * Apply Snell's law to compute a refracted ray direction.
 *
 * @param nx  Surface normal x-component (unnormalized OK — will be used with ny)
 * @param ny  Surface normal y-component
 * @param eta Ratio n1/n2 (for air→glass with IOR 1.5, eta = 1/1.5 ≈ 0.667)
 * @returns [rx, ry] refracted direction, or null for total internal reflection
 */
function refract(
  nx: number,
  ny: number,
  eta: number
): [number, number] | null {
  const dot = ny; // incident ray is (0, -1), so dot(incident, normal) = -ny → ny
  const k = 1 - eta * eta * (1 - dot * dot);
  if (k < 0) return null; // total internal reflection
  const sq = Math.sqrt(k);
  return [-(eta * dot + sq) * nx, eta - (eta * dot + sq) * ny];
}

/**
 * Pre-calculate the displacement profile along one radius.
 *
 * For each sample point at a given distance from the bezel edge,
 * we compute the surface normal (via numerical derivative), apply
 * Snell's law to trace a refracted ray through the glass, and record
 * how far it lands from its original position.
 *
 * @param glassThickness  Virtual thickness of the glass slab
 * @param bezelWidth      Width of the curved bezel region (px)
 * @param heightFn        Surface profile function mapping [0,1] → [0,1]
 * @param ior             Index of refraction (e.g. 1.5 for glass)
 * @param samples         Number of samples (default 128, matches SVG encoding)
 * @returns Float64Array of displacement magnitudes for each sample
 */
export function calculateRefractionProfile(
  glassThickness: number,
  bezelWidth: number,
  heightFn: SurfaceFunction,
  ior: number,
  samples: number = 128
): Float64Array {
  const eta = 1 / ior;
  const profile = new Float64Array(samples);

  for (let i = 0; i < samples; i++) {
    const x = i / samples; // normalized position along radius
    const y = heightFn(x); // surface height at this position

    // Numerical derivative for the surface normal
    const delta = 0.0001;
    const y2 = heightFn(x + (x < 1 ? delta : -delta));
    const deriv = (y2 - y) / (x < 1 ? delta : -delta);

    // Normal is perpendicular to tangent: (-deriv, 1), normalized
    const mag = Math.sqrt(deriv * deriv + 1);
    const ref = refract(-deriv / mag, -1 / mag, eta);

    if (!ref) {
      profile[i] = 0;
      continue;
    }

    // Displacement = horizontal offset after passing through glass of given thickness
    // Ray travels through height y * bezelWidth + glassThickness vertically,
    // displaced horizontally by ref[0]/ref[1] * that distance
    profile[i] = ref[0] * ((y * bezelWidth + glassThickness) / ref[1]);
  }

  return profile;
}
