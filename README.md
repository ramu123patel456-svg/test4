# PYAAR.EXE — Floating Kingdom

Fresh Three.js fantasy-world prototype using the uploaded Kenney Castle Kit GLB assets locally.

## Run
Because this project loads local `.glb` files as ES modules/assets, run it through a local web server:
- VS Code + Live Server, or
- Python: `python -m http.server 8000` then visit `http://localhost:8000`

Three.js is loaded from jsDelivr via an import map, so the first run requires internet access. Kenney model files are included locally and are not fetched from external URLs.

## Included environment
- Procedural floating islands and fantasy sky atmosphere
- Kenney Castle Kit GLB tower, bridge, rock and flag models
- Custom animated heart portal shader
- Animated waterfall ribbons, crystals, floating particles
- Cinematic camera drift, drag look and scroll zoom
- Story panels, four personal photo slots and respectful proposal response

## Photos
Add `pyl-photo-1.jpg`, `pyl-photo-2.jpg`, `memories-1.jpg`, `memories-2.jpg` to `assets/images/`.

## Asset licence
The original Kenney `License.txt` is included alongside the GLB assets. Review it before redistributing the project.
