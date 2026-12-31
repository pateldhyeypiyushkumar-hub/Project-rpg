import * as pc from '../vendor/playcanvas.min.mjs';
import { createEnvironment } from './world/environment.js';
import { createLighting } from './world/lighting.js';
import { createPlayerRig } from './player/rig.js';
import { enableDesktopLook } from './input/desktop-look.js';

const canvas = document.getElementById('app-canvas');
const app = new pc.Application(canvas, {
    graphicsDeviceOptions: { antialias: true }
});

app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
window.addEventListener('resize', () => app.resizeCanvas());

createLighting(app);
createEnvironment(app);
const player = createPlayerRig(app);
enableDesktopLook(canvas, player.camera);

app.once('frameend', () => {
    document.getElementById('status').textContent = 'Drag or use arrow keys to look around.';
});
app.start();
