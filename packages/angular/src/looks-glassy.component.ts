import {
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
  NgZone,
} from '@angular/core';
import {
  createLooksGlassyFilter,
  injectSvgFilter,
  type SurfaceType,
  type SurfaceFunction,
  type LooksGlassyFilter,
} from '@looks-glassy/core';

@Component({
  selector: 'looks-glassy',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #wrapper
      [style]="wrapperStyle"
      [class]="cssClass"
    >
      <div [style]="beforeStyle" data-looks-glassy="before"></div>
      <div style="position: relative; z-index: 2">
        <ng-content></ng-content>
      </div>
    </div>
  `,
})
export class LooksGlassyComponent implements OnInit, OnChanges, OnDestroy {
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
  @Input() width: number | undefined;
  @Input() height: number | undefined;

  /** Optional CSS class forwarded to the wrapper */
  @Input() cssClass = '';

  @ViewChild('wrapper', { static: true })
  wrapperRef!: ElementRef<HTMLDivElement>;

  wrapperStyle: Record<string, string> = {};
  beforeStyle: Record<string, string> = {};
  afterStyle: Record<string, string> = {};

  private _cleanupSvg: (() => void) | null = null;
  private _resizeObserver: ResizeObserver | null = null;
  private _measuredWidth = 0;
  private _measuredHeight = 0;

  constructor(private ngZone: NgZone) {}

  ngOnInit(): void {
    if (this.width === undefined || this.height === undefined) {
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
  }

  private _setupResizeObserver(): void {
    const el = this.wrapperRef.nativeElement;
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
    const w = this.width ?? this._measuredWidth;
    const h = this.height ?? this._measuredHeight;
    if (w <= 0 || h <= 0) return;

    // Clean up previous SVG
    this._cleanupSvg?.();

    const filter: LooksGlassyFilter = createLooksGlassyFilter({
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

    this.wrapperStyle = { ...filter.elementStyles };
    this.beforeStyle = { ...filter.beforeStyles };
    this.afterStyle = { ...filter.afterStyles };
  }
}
