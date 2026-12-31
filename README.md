# Project Ascension

A small PlayCanvas test environment that runs in a browser. Milestone 2 (VR player)
is in progress: VR entry and movement exist but have not been tested on a headset.
No combat or multiplayer yet.

## Layout

    index.html          page and load-error message
    src/main.js         starts the app
    src/vr.js           VR entry, hand markers and snap turning
    src/gorilla.js      arm-powered movement and collision
    src/world/          environment and lighting
    src/player/         player rig (camera parented to a floor-level root)
    src/input/          drag-to-look (desktop only)
    vendor/             PlayCanvas 2.24.4 (MIT), unmodified minified build

There is no install or build step. The engine is committed so the site has no
external runtime dependency.

## Deploy with GitHub Pages

1. Open the repository's **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Pick `main` and `/ (root)`, then **Save**. To test before merging, pick
   `feature/milestone-1-foundation` instead, and switch back to `main` after.
4. Wait a few minutes, then open
   https://pateldhyeypiyushkumar-hub.github.io/Project-rpg/

Pages on a free GitHub plan needs a public repository. The published site is public.

## Test on a Chromebook

Open the Pages address in Chrome. No Linux needed. Check that:

- The message at the bottom left changes to "Drag to look around."
- You see ground, pillars, an arch, blocks and shadows.
- Dragging with the trackpad or touchscreen turns the view.
- Resizing the window keeps the scene filling it.
- The console (Ctrl+Shift+J) shows no red errors.

Opening `index.html` straight from Files does not work, because browsers block
JavaScript modules on `file://`. If you see a WebGL error, check `chrome://gpu`.

## Meta Quest 3S

Not tested on a headset. Open the site in the Quest browser and press **Enter VR**.
Push off the ground and objects with your hands to move (there is no thumbstick
walking). The right stick snap-turns by 30 degrees. Speed, jumping and collision
have only been checked in a simulator.
