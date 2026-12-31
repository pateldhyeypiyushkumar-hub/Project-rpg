// Drag or use arrow keys to look, for checking the scene. Not player movement.
// VR input will get its own module in this folder.
export function enableDesktopLook(canvas, camera) {
    let yaw = 0;
    let pitch = 0;
    let pointer = null;

    const updateCamera = () => {
        pitch = Math.max(-80, Math.min(80, pitch));
        camera.setLocalEulerAngles(pitch, yaw, 0);
    };

    canvas.addEventListener('pointerdown', (e) => {
        pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
        canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
        if (!pointer || e.pointerId !== pointer.id) return;
        yaw -= (e.clientX - pointer.x) * 0.25;
        pitch -= (e.clientY - pointer.y) * 0.25;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        updateCamera();
    });
    const end = (e) => { if (pointer && e.pointerId === pointer.id) pointer = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    canvas.addEventListener('keydown', (e) => {
        switch (e.key) {
            case 'ArrowLeft': yaw += 5; break;
            case 'ArrowRight': yaw -= 5; break;
            case 'ArrowUp': pitch += 5; break;
            case 'ArrowDown': pitch -= 5; break;
            default: return;
        }
        e.preventDefault();
        updateCamera();
    });
}
