import { Component, HostListener } from '@angular/core';
import { NgFor, NgIf, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LooksGlassyComponent, LooksGlassyDirective, supportsBackdropSvgFilter } from '@looks-glassy/angular';
import type { SurfaceType } from '@looks-glassy/angular';

interface GlassParams {
  surface: SurfaceType;
  thickness: number;
  bezel: number;
  ior: number;
  scale: number;
  blur: number;
  specOpacity: number;
  specSat: number;
  tintColor: [number, number, number];
  tintOpacity: number;
  borderRadius: number;
}

interface Preset extends GlassParams {
  name: string;
  bg: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, FormsModule, LooksGlassyComponent, LooksGlassyDirective],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  isSupported = supportsBackdropSvgFilter();
  activePreset = 0;
  lightAngle = 1.05;
  panelOpen = true;

  surfaces: SurfaceType[] = ['convex_squircle', 'convex_circle', 'concave', 'lip'];

  presets: Preset[] = [
    { name: 'Mountain', bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=2400&auto=format&fit=crop',
      surface: 'convex_squircle', thickness: 80, bezel: 24, ior: 1.5, scale: 1.0, blur: 0.4, specOpacity: 0.45, specSat: 5, tintColor: [255,255,255], tintOpacity: 0.05, borderRadius: 32 },
    { name: 'City Lights', bg: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=2400&auto=format&fit=crop',
      surface: 'convex_circle', thickness: 120, bezel: 30, ior: 1.8, scale: 1.2, blur: 0.6, specOpacity: 0.6, specSat: 8, tintColor: [74,0,224], tintOpacity: 0.12, borderRadius: 32 },
    { name: 'Warm Dusk', bg: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=2400&auto=format&fit=crop',
      surface: 'lip', thickness: 60, bezel: 18, ior: 1.35, scale: 0.8, blur: 0.2, specOpacity: 0.35, specSat: 3, tintColor: [255,107,53], tintOpacity: 0.08, borderRadius: 32 },
    { name: 'Deep Sea', bg: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=2400&auto=format&fit=crop',
      surface: 'concave', thickness: 100, bezel: 35, ior: 2.0, scale: 1.4, blur: 1.0, specOpacity: 0.55, specSat: 6, tintColor: [0,119,182], tintOpacity: 0.10, borderRadius: 32 },
  ];

  params: GlassParams = { ...this.presets[0] };
  bg: string = this.presets[0].bg;

  notifications = [
    { icon: 'bell', title: 'New follower', body: 'Alex started following your project', time: '3m' },
    { icon: 'mail', title: 'Email received', body: 'Quarterly report is ready for review', time: '18m' },
    { icon: 'check', title: 'Deploy succeeded', body: 'Production build v2.4.1 is live', time: '1h' },
  ];

  stats = [
    { value: '1.2k', label: 'Components', change: '+8%' },
    { value: '99.9%', label: 'Uptime', change: '+0.1%' },
    { value: '42ms', label: 'Response', change: '-22%' },
    { value: '847', label: 'Stars', change: '+156' },
  ];

  get p(): GlassParams { return this.params; }

  selectPreset(i: number): void {
    this.activePreset = i;
    const preset = this.presets[i];
    this.bg = preset.bg;
    this.params = {
      surface: preset.surface,
      thickness: preset.thickness,
      bezel: preset.bezel,
      ior: preset.ior,
      scale: preset.scale,
      blur: preset.blur,
      specOpacity: preset.specOpacity,
      specSat: preset.specSat,
      tintColor: [...preset.tintColor] as [number, number, number],
      tintOpacity: preset.tintOpacity,
      borderRadius: preset.borderRadius,
    };
  }

  setTintR(val: number): void {
    this.params.tintColor = [val, this.params.tintColor[1], this.params.tintColor[2]];
  }
  setTintG(val: number): void {
    this.params.tintColor = [this.params.tintColor[0], val, this.params.tintColor[2]];
  }
  setTintB(val: number): void {
    this.params.tintColor = [this.params.tintColor[0], this.params.tintColor[1], val];
  }

  @HostListener('document:pointermove', ['$event'])
  onMouseMove(e: PointerEvent): void {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    this.lightAngle = Math.atan2(e.clientY - cy, e.clientX - cx) + Math.PI;
  }
}
