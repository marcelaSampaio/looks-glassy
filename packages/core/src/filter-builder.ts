import type {
  LiquidGlassConfig,
  LiquidGlassFilter,
  RefractionOptions,
  SpecularOptions,
  EnhancementOptions,
} from './types.js';
import { resolveSurface } from './surfaces.js';
import { calculateRefractionProfile } from './refraction.js';
import {
  generateDisplacementMap,
  generateSpecularMap,
} from './displacement-map.js';
import { supportsBackdropSvgFilter } from './detect.js';

let _filterCounter = 0;

/** Generate a unique filter ID */
function nextFilterId(): string {
  return `liquid-glass-${++_filterCounter}-${Date.now().toString(36)}`;
}

const DEFAULT_REFRACTION: Required<RefractionOptions> = {
  surface: 'convex_squircle',
  glassThickness: 80,
  bezelWidth: 24,
  refractiveIndex: 1.5,
  scaleRatio: 1.0,
  samples: 128,
};

const DEFAULT_SPECULAR: Required<SpecularOptions> = {
  opacity: 0.45,
  angle: Math.PI / 3,
  saturation: 5,
};

const DEFAULT_ENHANCEMENT: Required<EnhancementOptions> = {
  blur: 0.4,
  tintColor: [255, 255, 255],
  tintOpacity: 0.05,
  innerShadowBlur: 22,
  innerShadowSpread: -4,
  innerShadowColor: 'rgba(255, 255, 255, 0.45)',
  outerShadowBlur: 24,
  borderRadius: 32,
};

// ── Per-instance displacement map cache ──
// The displacement map is the expensive canvas operation.
// It depends only on geometry (size, surface, bezel, thickness, IOR, radius),
// NOT on specular angle. Caching it avoids full rebuilds when only
// the light direction changes.

interface DispCacheEntry {
  key: string;
  dispUrl: string;
  scale: number;
}

const _dispCacheMap = new Map<string, DispCacheEntry>();
const MAX_CACHE = 32;

function makeDispKey(
  w: number, h: number,
  ref: Required<RefractionOptions>,
  enh: Required<EnhancementOptions>,
  clampedBezel: number
): string {
  return `${w}|${h}|${String(ref.surface)}|${ref.glassThickness}|${clampedBezel}|${ref.refractiveIndex}|${ref.scaleRatio}|${ref.samples}|${enh.borderRadius}`;
}

/**
 * Build the complete Liquid Glass filter.
 *
 * The displacement map (expensive) is cached per geometry configuration.
 * Only the specular map (cheap) is regenerated when the light angle changes.
 */
export function createLiquidGlassFilter(
  config: LiquidGlassConfig
): LiquidGlassFilter {
  const { width, height } = config;
  const ref: Required<RefractionOptions> = { ...DEFAULT_REFRACTION, ...config.refraction };
  const spec: Required<SpecularOptions> = { ...DEFAULT_SPECULAR, ...config.specular };
  const enh: Required<EnhancementOptions> = { ...DEFAULT_ENHANCEMENT, ...config.enhancement };

  const filterId = nextFilterId();
  const isSupported = supportsBackdropSvgFilter();

  // Clamp bezel to reasonable bounds
  const clampedBezel = Math.min(
    ref.bezelWidth,
    enh.borderRadius - 1,
    Math.min(width, height) / 2 - 1
  );

  let svgMarkup = '';

  if (isSupported && width > 0 && height > 0) {
    // --- Displacement map (cached by geometry) ---
    const cacheKey = makeDispKey(width, height, ref, enh, clampedBezel);
    let cached = _dispCacheMap.get(cacheKey);

    if (!cached) {
      const heightFn = resolveSurface(ref.surface);
      const profile = calculateRefractionProfile(
        ref.glassThickness,
        clampedBezel,
        heightFn,
        ref.refractiveIndex,
        ref.samples
      );
      const maxDisp =
        Math.max(...Array.from(profile).map(Math.abs)) || 1;

      const dispUrl = generateDisplacementMap(
        width,
        height,
        enh.borderRadius,
        clampedBezel,
        profile,
        maxDisp
      );
      const scale = maxDisp * ref.scaleRatio;
      cached = { key: cacheKey, dispUrl, scale };

      // LRU-ish eviction
      if (_dispCacheMap.size >= MAX_CACHE) {
        const oldest = _dispCacheMap.keys().next().value;
        if (oldest !== undefined) _dispCacheMap.delete(oldest);
      }
      _dispCacheMap.set(cacheKey, cached);
    }

    // --- Specular map (cheap — regenerated on angle change) ---
    const specUrl = generateSpecularMap(
      width,
      height,
      enh.borderRadius,
      clampedBezel * 2.5,
      spec.angle
    );

    // SVG filter chain — matches the proven demo playground.
    // blur is used as-is for stdDeviation (user range 0–5).
    // Filter region is exactly 100% — no overflow beyond element.
    // Displacement map already initialises to neutral (128,128),
    // so uncovered pixels produce zero displacement.
    svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;overflow:hidden" color-interpolation-filters="sRGB">
  <defs>
    <filter id="${filterId}" x="0%" y="0%" width="100%" height="100%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="${enh.blur}" result="frost"/>
      <feImage href="${cached.dispUrl}" x="0" y="0" width="${width}" height="${height}" result="dmap"/>
      <feDisplacementMap in="frost" in2="dmap" scale="${cached.scale}" xChannelSelector="R" yChannelSelector="G" result="refracted"/>
      <feColorMatrix in="refracted" type="saturate" values="${spec.saturation}" result="sat"/>
      <feImage href="${specUrl}" x="0" y="0" width="${width}" height="${height}" result="spec"/>
      <feComposite in="sat" in2="spec" operator="in" result="specMask"/>
      <feComponentTransfer in="spec" result="specDim">
        <feFuncA type="linear" slope="${spec.opacity}"/>
      </feComponentTransfer>
      <feBlend in="specMask" in2="refracted" mode="normal" result="merged"/>
      <feBlend in="specDim" in2="merged" mode="normal"/>
    </filter>
  </defs>
</svg>`;
  }

  // --- CSS for the glass element ---
  const tintRgb = enh.tintColor.join(', ');

  // Backdrop-filter lives directly on the wrapper so that the element's own
  // border-radius clips the SVG displacement output.
  const backdropValue = isSupported && svgMarkup
    ? `url(#${filterId})`
    : `blur(${Math.max(enh.blur * 8, 10)}px)`;

  const elementStyles: Record<string, string> = {
    position: 'relative',
    borderRadius: `${enh.borderRadius}px`,
    overflow: 'hidden',
    isolation: 'isolate',
    backdropFilter: backdropValue,
    WebkitBackdropFilter: backdropValue,
    // mask forces Chrome to composite backdrop-filter within border-radius
    WebkitMaskImage: 'linear-gradient(#fff 0 0)',
    maskImage: 'linear-gradient(#fff 0 0)',
    boxShadow: `0 6px ${enh.outerShadowBlur}px rgba(0, 0, 0, 0.22)`,
  };

  const beforeStyles: Record<string, string> = {
    content: "''",
    position: 'absolute',
    inset: '0',
    zIndex: '1',
    borderRadius: 'inherit',
    boxShadow: `inset 0 0 ${enh.innerShadowBlur}px ${enh.innerShadowSpread}px ${enh.innerShadowColor}`,
    backgroundColor: `rgba(${tintRgb}, ${enh.tintOpacity})`,
    pointerEvents: 'none',
  };

  // afterStyles kept as an empty positioned layer for backward compat
  const afterStyles: Record<string, string> = {};

  return {
    filterId,
    svgMarkup,
    elementStyles,
    beforeStyles,
    afterStyles,
    isFullEffectSupported: isSupported,
  };
}

/**
 * Inject the SVG filter markup into the DOM.
 * Returns a cleanup function to remove it.
 */
export function injectSvgFilter(svgMarkup: string): () => void {
  if (!svgMarkup) return () => {};

  const container = document.createElement('div');
  container.setAttribute('data-liquid-glass', 'true');
  container.style.position = 'absolute';
  container.style.width = '0';
  container.style.height = '0';
  container.style.overflow = 'hidden';
  container.innerHTML = svgMarkup;
  document.body.appendChild(container);

  return () => {
    container.remove();
  };
}
