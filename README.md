# 3D Explorations

[**Visit the gallery**](https://paulcolton.com/3d/) · [Kyoto previews](https://paulcolton.com/3d/kyoto/preview/) · [Open Kyoto in WebGL](https://paulcolton.com/3d/kyoto/)

A collection of 3D work by Paul Colton, starting with *Kyoto, After Rain*.

[![Kyoto, After Rain — a lane of flowering cherry trees leading to a five-story pagoda](docs/3d/previews/final.webp)](https://paulcolton.com/3d/kyoto/preview/)

## Kyoto, After Rain

C++ generated the models, including individual petals and ceramic roof tiles. Blender Cycles rendered the frame at 2048 × 1365. The WebGL 2 viewer draws about 699,000 visible triangles from the original camera and uses the baked lighting for the final image. The other views show studio materials, clay and camera depth.

Choose a thumbnail before opening the viewer, or use **1–4** in the viewer. Scroll or pinch to zoom, drag to pan, press **0** to fit, and **F** to enter or exit fullscreen.

## Site

GitHub Pages publishes `docs/` from `main`. The root directs visitors to `/3d/`. Preview the site locally with `python3 -m http.server 8080 --directory docs`, then open [the gallery](http://localhost:8080/3d/).

Each gallery card links to its own preview page. The preview page shows the render passes and notes, with a link back to the gallery. The viewer’s **Previews** link returns to the selected pass. The self-contained WebGL document loads only when a visitor opens a scene. Its camera is fixed. It includes a still-image fallback for browsers without WebGL 2 or gzip decompression.

To refresh Kyoto after rebuilding the artwork, place the standalone `Kyoto.html` in a sibling folder named `Kyoto` and run `node tools/prepare-viewer.mjs`. The script adds preview navigation and links to individual passes. The modeling project and its source maps stay outside the published site.
