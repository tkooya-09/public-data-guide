# Reference-based hero meshes

These four models were generated locally with [TripoSR](https://github.com/VAST-AI-Research/TripoSR), using the user-provided four-character turnaround sheet. Official weights: [stabilityai/TripoSR](https://huggingface.co/stabilityai/TripoSR). TripoSR code and weights are MIT licensed; the upstream notice is included here. The supplied reference artwork retains its own rights.

Processing: isolated CPU inference, network disabled; color-mask foreground extraction (no rembg/ONNX telemetry dependency), resolution 160 marching cubes using PyMCubes, Taubin surface smoothing, front-color reprojection, largest connected surface, normalization to game scale. Inference is performed offline during asset creation, never on visitors' devices. Models inferred from one front view may differ from the reference's side/back details.

`*.bin`: little-endian header (magic 0x54535031, vertex count, index count, version 1), float32 XYZ positions, uint8 RGB colors, alignment to 2 bytes, uint16 triangle indices. Geometry is Y-up and faces +Z. `*-front.png` preserves front facial detail. `../../triposr-heroes.js` handles loading, lightweight-model fallback, and walking/waving deformation. `../../../tools/pack-triposr-models.py` packages prepared PLY meshes.

Validation: all four binary meshes load through the actual runtime decoder; finite geometry and walking deformation; supplied-face texture mapping reviewed by rendering; original village journey and new terrain/combat/persistence simulations pass. Browser WebGL rendering is not available in the automated review environment.

The cute-character refinement in `../../hero-polish.js` retains the same reconstructed meshes and reference UVs, applies volume-preserving smoothing, enlarges the head relative to shorter legs, cleans side/back colors, and adds softly blended cheek color. The front texture now fades into the base surface with per-vertex alpha instead of a hard boundary.
