# Beyond the End — Tech Demo

Browser tech demo: 3D felt-mat table + one card dummy with mouse pick up / free-place drop.

Stack: TypeScript + Three.js + Vite (see repo `SPEC.md`).

## Setup

```powershell
cd demo
npm install
```

## Dev

```powershell
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Test

```powershell
npm run check         # types
npm test              # rules, without a browser
npm run test:browser  # the real game in a hidden Chrome or Edge
```

## Art

Put PNG originals in `art-src/`, in the same folders as `public/art/`. `npm run art` makes the WebP files the game loads. `npm run dev` and `npm run build` do it for you when they start.

How the code fits together, and the rules for saves: [ARCHITECTURE.md](ARCHITECTURE.md).

## Build

Use the project build script:

```powershell
.\build.ps1
```

Output goes to `demo/dist`. Preview with `npm run preview`.
