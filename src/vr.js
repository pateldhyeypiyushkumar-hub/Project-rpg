// WebXR entry and gorilla-style movement (milestone 2). Not yet tested on a headset.
import * as pc from '../vendor/playcanvas.min.mjs';
import { createGorilla } from './gorilla.js';

const SNAP_DEGREES = 30;

export function enableVR(app, player) {
    const { root, camera } = player;
    const gorilla = createGorilla(app, player);
    const button = document.createElement('button');
    button.textContent = 'Enter VR';
    button.hidden = true;
    button.style.cssText = 'position:fixed;right:12px;bottom:12px;padding:12px 20px;font-size:16px';
    document.body.appendChild(button);

    const update = () => {
        button.hidden = app.xr.active || !app.xr.isAvailable(pc.XRTYPE_VR);
    };
    app.xr.on('available', update);
    update();

    const desktop = { position: new pc.Vec3(), rotation: new pc.Quat() };
    button.addEventListener('click', () => {
        // Ignore repeat clicks, so the saved desktop pose is not overwritten.
        if (button.disabled) return;
        button.disabled = true;
        desktop.position.copy(camera.getLocalPosition());
        desktop.rotation.copy(camera.getLocalRotation());
        // Floor-level session: the headset supplies the real eye height.
        camera.setLocalPosition(0, 0, 0);
        camera.camera.startXr(pc.XRTYPE_VR, pc.XRSPACE_LOCALFLOOR, {
            callback: (err) => {
                button.disabled = false;
                if (!err) return;
                camera.setLocalPosition(desktop.position);
                document.getElementById('status').textContent = 'VR did not start: ' + err.message;
            }
        });
    });
    app.xr.on('start', update);
    app.xr.on('end', () => {
        camera.setLocalPosition(desktop.position);
        camera.setLocalRotation(desktop.rotation);
        gorilla.reset();
        // The engine clears the session just after this event.
        queueMicrotask(update);
    });

    // Balls that show where your hands are.
    const markers = new Map();
    app.xr.input.on('add', (source) => {
        const marker = new pc.Entity('hand');
        marker.addComponent('render', { type: 'sphere' });
        marker.setLocalScale(0.14, 0.14, 0.14);
        marker.enabled = false;
        app.root.addChild(marker);
        markers.set(source, marker);
        source.once('remove', () => {
            markers.delete(source);
            marker.destroy();
        });
    });

    let canSnap = true;

    app.on('update', (dt) => {
        if (!app.xr.active) return;
        for (const source of app.xr.input.inputSources) {
            const axes = source.gamepad?.axes;
            if (source.handedness !== 'right' || !axes || axes.length < 4) continue;
            const x = axes[2];
            if (canSnap && Math.abs(x) > 0.7) {
                // Turn around the head, not the rig origin.
                const degrees = -Math.sign(x) * SNAP_DEGREES;
                const before = camera.getPosition().clone();
                root.rotate(0, degrees, 0);
                const after = camera.getPosition();
                root.translate(before.x - after.x, 0, before.z - after.z);
                gorilla.turned(degrees);
                gorilla.release();
                canSnap = false;
            } else if (Math.abs(x) < 0.3) {
                canSnap = true;
            }
        }

        gorilla.update(dt);

        for (const [source, marker] of markers) {
            marker.enabled = !!source.grip;
            if (source.grip) marker.setPosition(gorilla.handMarker(source));
        }
    });
}
