# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-06-25

### Added

- `@liquid-glass/core` — framework-agnostic SVG filter builder with physics-based refraction
- `@liquid-glass/react` — `<LiquidGlass>` React component with ref forwarding and auto-measurement
- `@liquid-glass/angular` — `LiquidGlassComponent` and `LiquidGlassDirective` for Angular 17+
- Four built-in surface profiles: `convex_squircle`, `convex_circle`, `concave`, `lip`
- Custom surface function support via `SurfaceFunction` type
- Snell's law refraction engine with configurable index of refraction
- Canvas-based displacement and specular map generation with LRU caching
- Automatic browser detection with graceful blur fallback for non-Chromium browsers
- Interactive vanilla HTML/JS demo playground
- React and Angular example apps with full parameter controls
