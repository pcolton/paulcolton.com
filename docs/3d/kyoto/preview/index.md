---
layout: work
order: 1
label: Scene 001
title: Kyoto
subtitle: After Rain
description: A quiet morning in old Kyoto. The rain has stopped, and the first light catches the cherry blossoms and wet stone.
image: ../../previews/final.webp
full_image: ../../kyoto.webp
alt: Pink blossoms frame a five-story pagoda at the end of a rain-wet Kyoto lane.
format: WebGL 2
resolution: 2048 × 1365
credit: Modeled in C++ · Rendered in Blender
viewer: ../
size_label: 13 MB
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

The browser draws about 699,000 visible triangles from a single camera. The final view uses the original lighting. The other views shade the geometry in WebGL.
