import React, {
  useRef,
  useEffect,
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle,
  type CSSProperties,
  type ReactNode,
  type HTMLAttributes,
} from 'react';
import {
  createLiquidGlassFilter,
  type SurfaceType,
  type SurfaceFunction,
  type LiquidGlassFilter,
} from '@liquid-glass/core';

export interface LiquidGlassProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'style'> {
  children?: ReactNode;

  // --- Refraction ---
  /** Surface profile type or custom function. Default: 'convex_squircle' */
  surface?: SurfaceType | SurfaceFunction;
  /** Glass thickness in virtual units. Default: 80 */
  glassThickness?: number;
  /** Bezel width in pixels. Default: 24 */
  bezelWidth?: number;
  /** Index of refraction (1.0–3.0). Default: 1.5 */
  refractiveIndex?: number;
  /** Displacement scale multiplier. Default: 1.0 */
  scaleRatio?: number;

  // --- Specular ---
  /** Specular highlight opacity (0–1). Default: 0.45 */
  specularOpacity?: number;
  /** Specular light angle in radians. Default: Math.PI / 3 */
  specularAngle?: number;
  /** Color saturation boost (0–12). Default: 5 */
  specularSaturation?: number;

  // --- Enhancement ---
  /** Pre-displacement blur (px). Default: 0.4 */
  blur?: number;
  /** Tint color as [r, g, b]. Default: [255, 255, 255] */
  tintColor?: [number, number, number];
  /** Tint opacity (0–1). Default: 0.05 */
  tintOpacity?: number;
  /** Inner shadow blur (px). Default: 22 */
  innerShadowBlur?: number;
  /** Inner shadow spread (px). Default: -4 */
  innerShadowSpread?: number;
  /** Inner shadow CSS color. Default: 'rgba(255, 255, 255, 0.45)' */
  innerShadowColor?: string;
  /** Outer box-shadow blur (px). Default: 24 */
  outerShadowBlur?: number;
  /** Border radius (px). Default: 32 */
  borderRadius?: number;

  /** Additional inline styles on the outer wrapper */
  style?: CSSProperties;
  /** Width override (if not set, measured from DOM) */
  width?: number;
  /** Height override (if not set, measured from DOM) */
  height?: number;
}

// Instance counter for stable filter IDs
let _instanceId = 0;

/**
 * `<LiquidGlass>` — a React component that applies a refractive glass effect
 * using SVG displacement maps and `backdrop-filter`.
 *
 * The SVG filter is maintained in a persistent DOM node and updated in-place
 * so the `backdrop-filter: url(#id)` reference never breaks (no blink).
 *
 * Falls back to `backdrop-filter: blur(...)` on non-Chromium browsers.
 */
export const LiquidGlass = forwardRef<HTMLDivElement, LiquidGlassProps>(
  function LiquidGlass(props, ref) {
    const {
      children,
      surface,
      glassThickness,
      bezelWidth,
      refractiveIndex,
      scaleRatio,
      specularOpacity,
      specularAngle,
      specularSaturation,
      blur,
      tintColor,
      tintOpacity,
      innerShadowBlur,
      innerShadowSpread,
      innerShadowColor,
      outerShadowBlur,
      borderRadius,
      style,
      width: widthProp,
      height: heightProp,
      className,
      ...rest
    } = props;

    const innerRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => innerRef.current!);

    // Stable filter ID that never changes for this instance
    const stableIdRef = useRef<string>('');
    if (!stableIdRef.current) {
      stableIdRef.current = `lg-r-${++_instanceId}`;
    }
    const filterId = stableIdRef.current;

    // Persistent SVG container — created once, updated in-place
    const svgContainerRef = useRef<HTMLDivElement | null>(null);

    const [measured, setMeasured] = useState<{ w: number; h: number }>({
      w: 0,
      h: 0,
    });

    // Measure element size
    useEffect(() => {
      const el = innerRef.current;
      if (!el || (widthProp && heightProp)) return;

      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width: w, height: h } = entry.contentRect;
          setMeasured((prev) =>
            prev.w === Math.round(w) && prev.h === Math.round(h)
              ? prev
              : { w: Math.round(w), h: Math.round(h) }
          );
        }
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, [widthProp, heightProp]);

    const width = widthProp ?? measured.w;
    const height = heightProp ?? measured.h;

    // Build the filter
    const filter: LiquidGlassFilter | null = useMemo(() => {
      if (width <= 0 || height <= 0) return null;
      return createLiquidGlassFilter({
        width,
        height,
        refraction: {
          surface,
          glassThickness,
          bezelWidth,
          refractiveIndex,
          scaleRatio,
        },
        specular: {
          opacity: specularOpacity,
          angle: specularAngle,
          saturation: specularSaturation,
        },
        enhancement: {
          blur,
          tintColor,
          tintOpacity,
          innerShadowBlur,
          innerShadowSpread,
          innerShadowColor,
          outerShadowBlur,
          borderRadius,
        },
      });
    }, [
      width,
      height,
      surface,
      glassThickness,
      bezelWidth,
      refractiveIndex,
      scaleRatio,
      specularOpacity,
      specularAngle,
      specularSaturation,
      blur,
      tintColor,
      tintOpacity,
      innerShadowBlur,
      innerShadowSpread,
      innerShadowColor,
      outerShadowBlur,
      borderRadius,
    ]);

    // Create persistent SVG container on mount, remove on unmount
    useEffect(() => {
      const container = document.createElement('div');
      container.setAttribute('data-liquid-glass', filterId);
      container.style.position = 'absolute';
      container.style.width = '0';
      container.style.height = '0';
      container.style.overflow = 'hidden';
      document.body.appendChild(container);
      svgContainerRef.current = container;
      return () => {
        container.remove();
        svgContainerRef.current = null;
      };
    }, [filterId]);

    // Update SVG content in-place (no remove+re-create → no blink)
    useEffect(() => {
      const container = svgContainerRef.current;
      if (!container || !filter?.svgMarkup) return;
      // Rewrite the filter ID in the generated markup to our stable ID
      const patched = filter.svgMarkup.replace(
        /id="[^"]+"/,
        `id="${filterId}"`
      );
      container.innerHTML = patched;
    }, [filter?.svgMarkup, filterId]);

    // Backdrop-filter now lives on the wrapper (elementStyles) so it is
    // clipped by the wrapper's own border-radius.  We override the
    // backdrop-filter value to reference our stable filter ID.
    const backdropValue = filter?.isFullEffectSupported && filter.svgMarkup
      ? `url(#${filterId})`
      : `blur(${Math.max((blur ?? 0.3) * 10, 12)}px)`;

    const mergedStyle: CSSProperties = {
      ...filter?.elementStyles,
      backdropFilter: backdropValue,
      WebkitBackdropFilter: backdropValue,
      ...style,
    };

    const beforeStyle: CSSProperties = filter
      ? (filter.beforeStyles as unknown as CSSProperties)
      : {};

    return (
      <div
        ref={innerRef}
        className={className}
        style={mergedStyle}
        {...rest}
      >
        {/* Tint + inner shadow layer */}
        <div
          style={beforeStyle}
          aria-hidden="true"
          data-liquid-glass="before"
        />
        {/* User content */}
        <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
      </div>
    );
  }
);

LiquidGlass.displayName = 'LiquidGlass';
