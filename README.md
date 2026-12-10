# meshdiet

Browser tool that inspects and optimizes glTF/GLB files. Everything runs client-side.

## Features

**Report**
- Triangle count, draw calls, texture sizes
- Total bytes and warnings

**Optimizations**
- Dedupe identical resources
- Prune unused data
- Mesh simplification
- Draco compression
- KTX2 texture compression
- LOD generation

**WebGPU**
- WebGPU capability detection
- GPU feature reporting

## Getting Started

```bash
npm install
npm run dev
```

## Usage

Drop a .glb file to see the report. Select optimizations and download the result.

## Tech Stack

- Vite + TypeScript
- three.js for preview
- @gltf-transform for processing

## Live Demo

https://4hmed-n.github.io/meshdiet/

## License

MIT
