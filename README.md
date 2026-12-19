# anjieyang.com

Static personal site for Anjie Yang, served directly via GitHub Pages (`.nojekyll`, no build step).

- `index.html` — Main single-page site (self-hosted Inter variable font, print stylesheet, accessible navigation).
- `notes/routing-and-prompt-caching.html` — Engineering post-mortem on mid-trajectory model routing vs. prefix prompt caching.
- `llms.txt` — Plain-text machine-readable profile synchronized with `index.html`.
- `fonts/inter-var-latin.woff2` — Self-hosted Inter variable Latin subset (SIL OFL 1.1).
- `favicon.ico`, `favicon.svg`, `favicon.png`, `apple-touch-icon.png`, `images/` — Icons, portrait, and Open Graph cards (`og-image.png`, `og-note-routing.png`).

## Winter decorations

The homepage loads `winter/holiday.js` only from Dec 15 through Jan 7 in the visitor's time zone. The garland and cable cars use SVG and CSS. The village loads Three.js when in view and falls back to `winter/village.webp` (the first frame on a transparent background) when motion is reduced or WebGL is unavailable.

The site still needs no build step. To regenerate the local Three.js bundle in a temporary directory with npm, run the commands below and copy both output files into `winter/`.

```sh
npm install --no-save three@0.187.0 esbuild@0.28.2
cat > three.js <<'EOF'
export {WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, SphereGeometry, BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, EllipseCurve, Vector3, Color, Float32BufferAttribute, HemisphereLight, DirectionalLight, PCFShadowMap, SRGBColorSpace, Points, BufferGeometry, PointsMaterial, CanvasTexture} from 'three';
export {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
EOF
./node_modules/.bin/esbuild three.js --bundle --format=esm --minify --outfile=three.min.js
cp node_modules/three/LICENSE three.LICENSE.txt
```
