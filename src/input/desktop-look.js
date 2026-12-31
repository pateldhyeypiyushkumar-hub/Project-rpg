// Drag to look, for checking the scene on a Chromebook. Not player movement.
// VR input will get its own module in this folder.
export function enableDesktopLook(canvas, camera) {
    let yaw = 0;
    let pitch = 0;
    let pointer = null;

    canvas.addEventListener('pointerdown', (e) => {
        pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
        canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
        if (!pointer || e.pointerId !== pointer.id) return;
        yaw -= (e.clientX - pointer.x) * 0.25;
        pitch -= (e.clientY - pointer.y) * 0.25;
        pitch = Math.max(-80, Math.min(80, pitch));
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        camera.setLocalEulerAngles(pitch, yaw, 0);
    });
    const end = () => { pointer = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
}
