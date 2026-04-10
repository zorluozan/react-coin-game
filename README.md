# React Coin Game

Small arcade-style coin collection game built with React, Vite, `@react-three/fiber`, and `@react-three/drei`.

## Run

```bash
npm install
npm run dev
```

## Required Models

This project expects these files to exist in `public/models/`:

- `player.glb`
- `coin.glb`

If either model is missing, the related scene object will not load correctly.

## Model Sources

- Player model: [Simple Low Poly Character](https://sketchfab.com/3d-models/simple-low-poly-character-57aede3d1f204369a6a47b8815701082)
- Coin model: [Stylized Coin](https://sketchfab.com/3d-models/stylized-coin-8cd6f95c44994ed5944a42892d0ffc10)

## Tech

- React 19
- Vite
- TypeScript
- Three.js
- React Three Fiber
- Drei
- Zustand
