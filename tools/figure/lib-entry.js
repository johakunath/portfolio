// The parts of three.js 0.187.0 that figure3d.js uses. Dev only, never loaded by the page.
// Rebuild assets/lib/three-figure.min.js in a folder outside this repository:
//   npm i three@0.187.0 esbuild
//   npx esbuild lib-entry.js --bundle --minify --format=esm --target=es2020 --legal-comments=none --outfile=three-figure.min.js
export { WebGLRenderer, Scene, Camera, Matrix4, Vector3, Group, HemisphereLight, DirectionalLight } from 'three';
export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
export { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
