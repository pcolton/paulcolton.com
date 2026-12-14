---
layout: work
created: "2026-12-14"
label: Scene 001
title: Kyoto
subtitle: After Rain
description: A quiet morning in old Kyoto. The rain has stopped, and the first light catches the cherry blossoms and wet stone.
image: ../../previews/final.webp
full_image: ../../kyoto.webp
alt: Pink blossoms frame a five-story pagoda at the end of a rain-wet Kyoto lane.
format: WebGL 2
resolution: 2048 × 1365
viewer: ../
viewer_label: WebGL Static
size_label: 13 MB
second_viewer: ../walkthrough/
second_viewer_label: WebGL Walkthrough
second_size_label: 42 MB
thumb: ../../thumbs/final.webp
views:
  - name: Materials
    image: ../../previews/materials.webp
    thumb: ../../thumbs/materials.webp
    alt: Material colors under studio lighting, from the painted lanterns to the tile roofs.
  - name: Clay
    image: ../../previews/clay.webp
    thumb: ../../thumbs/clay.webp
    alt: Untextured ivory model of the street, with the branch shapes and timber joinery exposed.
  - name: Depth
    image: ../../previews/depth.webp
    thumb: ../../thumbs/depth.webp
    alt: Camera depth, with near branches in deep blue and the distant pagoda in pale green.
---

This imagined lane takes its cues from Kyoto’s Higashiyama district. Six variations of the cherry tree form an arch around the pagoda. Each blossom has five individually modeled petals.

C++ generated the trees, timber houses, roof tiles and paving stones. Blender Cycles rendered the light reflected from the wet street.

WebGL Static draws about 699,000 visible triangles from a single camera. The final view uses the original lighting. The other views shade the geometry in WebGL.

WebGL Walkthrough uses baked lighting so you can explore the lane. Walk with WASD and look around with the mouse. Press Esc to release the cursor. On a touchscreen, use the thumbstick to walk and drag to look around.
