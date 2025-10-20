# Angry Spartan WGPU

Small PIXI + TypeScript game skeleton.

# angry-spartan-wgpu

This project is scaffolded for a small PixiJS (v8) + Vite game that prefers WebGPU for rendering during local development.

Quick steps to run locally:

1. Install dependencies (adds pixi.js):

   npm install pixi.js

2. Start dev server (first run may prompt to trust mkcert CA):

   npm run dev

3. Drop your assets into `public/assets/`:

   - `desert.png` (background)
   - `gladiator.png` and `gladiator.json` (spritesheet image + Pixi JSON)

Files changed by this setup:

- `vite.config.ts` — enables HTTPS for WebGPU using `vite-plugin-mkcert`.
- `index.html` — minimal Pixi + Vite shell.
- `src/main.ts` — Pixi v8 boot code (prefers WebGPU, loads assets, plays animated sprite, basic controls).
- `public/assets/README.md` — placeholder describing expected assets.
