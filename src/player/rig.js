import * as pc from '../../vendor/playcanvas.min.mjs';

const DESKTOP_EYE_HEIGHT = 1.6;

// The rig sits on the floor and the camera is its child. For WebXR, move the rig
// to move the player; the headset then drives the camera's local pose, so the
// desktop eye height below must be reset to zero for a floor-level XR session.
export function createPlayerRig(app) {
    const root = new pc.Entity('player-rig');
    root.setLocalPosition(0, 7, -5.5); // on the floating spawn island

    const camera = new pc.Entity('camera');
    camera.addComponent('camera', {
        clearColor: new pc.Color(0.55, 0.7, 0.85),
        nearClip: 0.05,
        farClip: 100,
        fov: 70
    });
    camera.setLocalPosition(0, DESKTOP_EYE_HEIGHT, 0);

    root.addChild(camera);
    app.root.addChild(root);
    return { root, camera };
}
