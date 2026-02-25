/**
 * Generate a displacement map as a PNG data URL.
 *
 * The map encodes 2D displacement vectors in the Red (X) and Green (Y) channels:
 *   - 128 = no displacement (neutral)
 *   - 0   = max displacement in negative direction
 *   - 255 = max displacement in positive direction
 *
 * The map handles rounded corners by working in a coordinate system
 * relative to the nearest corner arc center.
 */
export function generateDisplacementMap(
  width: number,
  height: number,
  radius: number,
  bezelWidth: number,
  profile: Float64Array,
  maxDisplacement: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  // Initialize to neutral displacement (128, 128)
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 128;
    data[i + 1] = 128;
    data[i + 2] = 0;
    data[i + 3] = 255;
  }

  const r = radius;
  const rSq = r * r;
  const r1Sq = (r + 1) ** 2;
  const rBSq = Math.max(r - bezelWidth, 0) ** 2;
  const widthBody = width - r * 2;  // horizontal span between corner arcs
  const heightBody = height - r * 2; // vertical span between corner arcs
  const S = profile.length;

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      // Compute signed offset from nearest corner arc center
      const x = px < r ? px - r : px >= width - r ? px - r - widthBody : 0;
      const y = py < r ? py - r : py >= height - r ? py - r - heightBody : 0;

      const dSq = x * x + y * y;
      if (dSq > r1Sq || dSq < rBSq) continue;

      const dist = Math.sqrt(dSq);
      const fromSide = r - dist;

      // Anti-alias at the outer edge
      const opacity =
        dSq < rSq
          ? 1
          : 1 -
            (dist - Math.sqrt(rSq)) /
              (Math.sqrt(r1Sq) - Math.sqrt(rSq));
      if (opacity <= 0 || dist === 0) continue;

      // Direction from center of corner arc to this pixel
      const cos = x / dist;
      const sin = y / dist;

      // Look up displacement magnitude from pre-calculated profile
      const profileIndex = Math.min(
        ((fromSide / bezelWidth) * S) | 0,
        S - 1
      );
      const disp = profile[profileIndex] || 0;

      // Convert polar (angle, magnitude) to Cartesian and normalize
      const dX = (-cos * disp) / maxDisplacement;
      const dY = (-sin * disp) / maxDisplacement;

      // Encode into Red (X) and Green (Y) channels
      const idx = (py * width + px) * 4;
      data[idx] = (128 + dX * 127 * opacity + 0.5) | 0;
      data[idx + 1] = (128 + dY * 127 * opacity + 0.5) | 0;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL();
}

/**
 * Generate a specular highlight map as a PNG data URL.
 *
 * Brightness is the dot product of the surface normal direction
 * with a fixed light vector. Opacity encodes the strength.
 */
export function generateSpecularMap(
  width: number,
  height: number,
  radius: number,
  bezelWidth: number,
  lightAngle: number = Math.PI / 3
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;
  data.fill(0);

  const r = radius;
  const rSq = r * r;
  const r1Sq = (r + 1) ** 2;
  const rBSq = Math.max(r - bezelWidth, 0) ** 2;
  const widthBody = width - r * 2;
  const heightBody = height - r * 2;
  const lightVec: [number, number] = [
    Math.cos(lightAngle),
    Math.sin(lightAngle),
  ];

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const x = px < r ? px - r : px >= width - r ? px - r - widthBody : 0;
      const y = py < r ? py - r : py >= height - r ? py - r - heightBody : 0;
      const dSq = x * x + y * y;
      if (dSq > r1Sq || dSq < rBSq) continue;

      const dist = Math.sqrt(dSq);
      const fromSide = r - dist;
      const opacity =
        dSq < rSq
          ? 1
          : 1 -
            (dist - Math.sqrt(rSq)) /
              (Math.sqrt(r1Sq) - Math.sqrt(rSq));
      if (opacity <= 0 || dist === 0) continue;

      const cos = x / dist;
      const sin = -y / dist;
      const dot = Math.abs(cos * lightVec[0] + sin * lightVec[1]);

      // Edge falloff — stronger highlights near the rim
      const edge = Math.sqrt(Math.max(0, 1 - (1 - fromSide) ** 2));
      const coeff = dot * edge;
      const col = (255 * coeff) | 0;
      const alpha = (col * coeff * opacity) | 0;

      const idx = (py * width + px) * 4;
      data[idx] = col;
      data[idx + 1] = col;
      data[idx + 2] = col;
      data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL();
}
