# Contributing to @liquid-glass

Thanks for your interest in contributing! This guide will help you get started.

## Prerequisites

- **Node.js v22+** (required for TypeScript 5.x compilation)
- npm 9+

If you use [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 22
nvm use 22
```

## Development Setup

```bash
# Clone the repo
git clone https://github.com/<owner>/looks-glassy.git
cd looks-glassy

# Install all dependencies (root + workspaces)
npm install

# Build all packages (core → react → angular)
npm run build
```

## Project Structure

```
packages/
  core/         # Framework-agnostic SVG filter builder, displacement maps, physics
  react/        # <LiquidGlass> React component
  angular/      # LiquidGlassComponent + LiquidGlassDirective for Angular 17+

examples/
  react-app/    # Vite-based React demo with interactive controls
  angular-app/  # Angular CLI demo with interactive controls

demo/           # Standalone vanilla HTML/JS playground
```

## Building

```bash
# Build all three packages in order
npm run build

# Or build individually
npm run build:core
npm run build:react
npm run build:angular
```

The packages must be built in order because `@liquid-glass/react` and `@liquid-glass/angular` depend on `@liquid-glass/core`.

## Running the Examples

### React Example

```bash
cd examples/react-app
npm install
npm run dev
# Opens at http://localhost:5173
```

### Angular Example

```bash
cd examples/angular-app
npm install
npm start
# Opens at http://localhost:4200
```

### Vanilla Demo

```bash
cd demo
npx serve .
# Opens at http://localhost:3000
```

> **Note:** The full refraction effect only works in **Chrome / Chromium** browsers. Other browsers get a graceful blur fallback.

## Making Changes

1. **Fork** the repository and create a feature branch
2. Make your changes in the relevant `packages/*/src/` directory
3. Run `npm run build` from the root to verify compilation
4. Test your changes in one of the example apps or the demo
5. Open a **Pull Request** with a clear description of what changed and why

## Code Style

- TypeScript strict mode is enabled across all packages
- Follow existing patterns and naming conventions
- Use ESM imports (`import`/`export`, not `require`)
- Keep the core package framework-agnostic — no React or Angular imports

## Reporting Issues

When opening an issue, please include:

- **Browser and version** (Chrome version matters — the full effect requires Chromium)
- **OS and device** (GPU-related issues vary by hardware)
- **Steps to reproduce** — ideally a minimal code snippet or link to the demo with specific parameter values
- **Expected vs actual behavior** — screenshots help a lot

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
