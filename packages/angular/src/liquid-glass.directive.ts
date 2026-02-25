import {
  Directive,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Renderer2,
  SimpleChanges,
  NgZone,
} from '@angular/core';
import {
  createLiquidGlassFilter,
  injectSvgFilter,
  type SurfaceType,
  type SurfaceFunction,
  type LiquidGlassFilter,
} from '@liquid-glass/core';

/**
 * Directive that applies the Liquid Glass effect to any host element.
 *
 * Usage:
 * ```html
 * <div liquidGlass [glassThickness]="80" [bezelWidth]="24">
 *   Content here
 * </div>
 * ```
 *
 * The directive injects a ::before (tint + inner shadow) and ::after
 * (backdrop-filter) layer via DOM manipulation, plus the SVG filter definition.
 */
@Directive({
  selector: '[liquidGlass]',
  standalone: true,
})
export class LiquidGlassDirective implements OnInit, OnChanges, OnDestroy {
  // --- Refraction ---
  @Input() surface: SurfaceType | SurfaceFunction = 'convex_squircle';
  @Input() glassThickness = 80;
  @Input() bezelWidth = 24;
  @Input() refractiveIndex = 1.5;
  @Input() scaleRatio = 1.0;

  // --- Specular ---
  @Input() specularOpacity = 0.45;
  @Input() specularAngle = Math.PI / 3;
  @Input() specularSaturation = 5;

  // --- Enhancement ---
  @Input() blur = 0.4;
  @Input() tintColor: [number, number, number] = [255, 255, 255];
  @Input() tintOpacity = 0.05;
  @Input() innerShadowBlur = 22;
  @Input() innerShadowSpread = -4;
  @Input() innerShadowColor = 'rgba(255, 255, 255, 0.45)';
  @Input() outerShadowBlur = 24;
  @Input() borderRadius = 32;

  // --- Size (auto-measured if not set) ---
  @Input() lgWidth: number | undefined;
  @Input() lgHeight: number | undefined;

  private _cleanupSvg: (() => void) | null = null;
  private _resizeObserver: ResizeObserver | null = null;
  private _beforeEl: HTMLElement | null = null;
  private _measuredWidth = 0;
  private _measuredHeight = 0;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this._ensureLayers();
    if (this.lgWidth === undefined || this.lgHeight === undefined) {
      this._setupResizeObserver();
    } else {
      this._rebuild();
    }
  }

  ngOnChanges(_changes: SimpleChanges): void {
    this._rebuild();
  }

  ngOnDestroy(): void {
    this._cleanupSvg?.();
    this._resizeObserver?.disconnect();
    this._beforeEl?.remove();
  }

  private _ensureLayers(): void {
    const host = this.el.nativeElement;

    // Create ::before equivalent (tint + inner shadow overlay)
    this._beforeEl = this.renderer.createElement('div') as HTMLElement;
    this._beforeEl.setAttribute('data-liquid-glass', 'before');
    this._beforeEl.setAttribute('aria-hidden', 'true');
    this.renderer.insertBefore(host, this._beforeEl, host.firstChild);
  }

  private _setupResizeObserver(): void {
    const el = this.el.nativeElement;
    this._resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        const w = Math.round(width);
        const h = Math.round(height);
        if (w !== this._measuredWidth || h !== this._measuredHeight) {
          this._measuredWidth = w;
          this._measuredHeight = h;
          this.ngZone.run(() => this._rebuild());
        }
      }
    });
    this._resizeObserver.observe(el);
  }

  private _rebuild(): void {
    const w = this.lgWidth ?? this._measuredWidth;
    const h = this.lgHeight ?? this._measuredHeight;
    if (w <= 0 || h <= 0) return;

    this._cleanupSvg?.();

    const filter: LiquidGlassFilter = createLiquidGlassFilter({
      width: w,
      height: h,
      refraction: {
        surface: this.surface,
        glassThickness: this.glassThickness,
        bezelWidth: this.bezelWidth,
        refractiveIndex: this.refractiveIndex,
        scaleRatio: this.scaleRatio,
      },
      specular: {
        opacity: this.specularOpacity,
        angle: this.specularAngle,
        saturation: this.specularSaturation,
      },
      enhancement: {
        blur: this.blur,
        tintColor: this.tintColor,
        tintOpacity: this.tintOpacity,
        innerShadowBlur: this.innerShadowBlur,
        innerShadowSpread: this.innerShadowSpread,
        innerShadowColor: this.innerShadowColor,
        outerShadowBlur: this.outerShadowBlur,
        borderRadius: this.borderRadius,
      },
    });

    if (filter.svgMarkup) {
      this._cleanupSvg = injectSvgFilter(filter.svgMarkup);
    }

    // Apply element styles to host
    const host = this.el.nativeElement;
    Object.entries(filter.elementStyles).forEach(([k, v]) => {
      this.renderer.setStyle(host, k, v);
    });

    // Apply before styles (tint + inner shadow)
    if (this._beforeEl) {
      Object.entries(filter.beforeStyles).forEach(([k, v]) => {
        this.renderer.setStyle(this._beforeEl, k, v);
      });
    }
  }
}
