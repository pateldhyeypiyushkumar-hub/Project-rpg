// WebXR entry and comfort-first movement (milestone 2). Not yet tested on a headset.
import * as pc from '../vendor/playcanvas.min.mjs';

const SPEED = 2;        // metres per second
const DEADZONE = 0.2;
const SNAP_DEGREES = 30;

export function enableVR(app, player) {
    const { root, camera } = player;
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
        // The engine clears the session just after this event.
        queueMicrotask(update);
    });

    // Small blocks that show where the controllers are.
    app.xr.input.on('add', (source) => {
        const marker = new pc.Entity('controller');
        marker.addComponent('render', { type: 'box' });
        marker.setLocalScale(0.05, 0.05, 0.12);
        app.root.addChild(marker);
        const follow = () => {
            marker.enabled = !!source.grip;
            if (!source.grip) return;
            marker.setPosition(source.getPosition());
            marker.setRotation(source.getRotation());
        };
        app.on('update', follow);
        source.once('remove', () => {
            app.off('update', follow);
            marker.destroy();
        });
    });

    let canSnap = true;
    const forward = new pc.Vec3();
    const step = new pc.Vec3();

    app.on('update', (dt) => {
        if (!app.xr.active) return;
        for (const source of app.xr.input.inputSources) {
            const axes = source.gamepad?.axes;
            if (!axes || axes.length < 4) continue;
            const x = axes[2];
            const y = axes[3];

            if (source.handedness === 'left' && Math.hypot(x, y) > DEADZONE) {
                // Move where the head faces, flattened to the ground.
                forward.copy(camera.forward);
                forward.y = 0;
                forward.normalize();
                step.set(-forward.z * x - forward.x * y, 0, forward.x * x - forward.z * y);
                step.mulScalar(SPEED * Math.min(dt, 0.05));
                root.translate(step);
            }

            if (source.handedness === 'right') {
                if (canSnap && Math.abs(x) > 0.7) {
                    // Turn around the head, not the rig origin.
                    const before = camera.getPosition().clone();
                    root.rotate(0, -Math.sign(x) * SNAP_DEGREES, 0);
                    const after = camera.getPosition();
                    root.translate(before.x - after.x, 0, before.z - after.z);
                    canSnap = false;
                } else if (Math.abs(x) < 0.3) {
                    canSnap = true;
                }
            }
        }
    });
}
