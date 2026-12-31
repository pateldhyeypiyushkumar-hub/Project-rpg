import * as pc from '../vendor/playcanvas.min.mjs';
import { createEnvironment } from './world/environment.js';
import { createLighting } from './world/lighting.js';
import { createPlayerRig } from './player/rig.js';
import { enableDesktopLook } from './input/desktop-look.js';
import { enableVR } from './vr.js';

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
enableVR(app, player);

app.once('frameend', () => {
    document.getElementById('status').textContent = 'Drag to look around.';
});
app.start();
