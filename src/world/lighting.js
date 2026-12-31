import * as pc from '../../vendor/playcanvas.min.mjs';

export function createLighting(app) {
    app.scene.ambientLight = new pc.Color(0.35, 0.38, 0.45);

    const sun = new pc.Entity('sun');
    sun.addComponent('light', {
        type: 'directional',
        color: new pc.Color(1, 0.96, 0.9),
        intensity: 1.1,
        castShadows: true,
        shadowResolution: 1024, // kept modest for standalone headsets
        shadowDistance: 30,
        shadowBias: 0.2,
        normalOffsetBias: 0.05
    });
    sun.setEulerAngles(50, 35, 0);
    app.root.addChild(sun);
}
