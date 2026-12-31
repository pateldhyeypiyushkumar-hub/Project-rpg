import test from 'node:test';
import assert from 'node:assert/strict';
import { enableDesktopLook } from '../src/input/desktop-look.js';

function setup() {
    const handlers = new Map();
    const canvas = {
        addEventListener(type, handler) { handlers.set(type, handler); },
        setPointerCapture() {}
    };
    let angles;
    enableDesktopLook(canvas, {
        setLocalEulerAngles(...value) { angles = value; }
    });
    return {
        dispatch(type, properties = {}) {
            const event = { ...properties, defaultPrevented: false,
                preventDefault() { this.defaultPrevented = true; } };
            handlers.get(type)(event);
            return event;
        },
        get angles() { return angles; }
    };
}

test('arrow keys look in each direction and respect pitch limits', () => {
    const look = setup();
    assert.equal(look.dispatch('keydown', { key: 'ArrowLeft' }).defaultPrevented, true);
    assert.ok(look.angles[1] > 0);
    look.dispatch('keydown', { key: 'ArrowRight' });
    assert.equal(look.angles[1], 0);
    look.dispatch('keydown', { key: 'ArrowUp' });
    assert.ok(look.angles[0] > 0);
    look.dispatch('keydown', { key: 'ArrowDown' });
    assert.equal(look.angles[0], 0);
    for (let i = 0; i < 30; i++) look.dispatch('keydown', { key: 'ArrowUp' });
    assert.equal(look.angles[0], 80);
    for (let i = 0; i < 60; i++) look.dispatch('keydown', { key: 'ArrowDown' });
    assert.equal(look.angles[0], -80);
    assert.equal(look.dispatch('keydown', { key: 'Tab' }).defaultPrevented, false);
});

test('only the active pointer can end a drag', () => {
    for (const endType of ['pointerup', 'pointercancel']) {
        const look = setup();
        look.dispatch('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 });
        look.dispatch('pointerdown', { pointerId: 2, clientX: 10, clientY: 10 });
        look.dispatch(endType, { pointerId: 1 });
        look.dispatch('pointermove', { pointerId: 2, clientX: 30, clientY: 30 });
        assert.deepEqual(look.angles, [-5, -5, 0]);
        look.dispatch(endType, { pointerId: 2 });
        look.dispatch('pointermove', { pointerId: 2, clientX: 50, clientY: 50 });
        assert.deepEqual(look.angles, [-5, -5, 0]);
    }
});

test('pointer and keyboard input share pitch and enforce the same limits', () => {
    const look = setup();
    look.dispatch('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 });
    look.dispatch('pointermove', { pointerId: 1, clientX: 0, clientY: -1000 });
    assert.equal(look.angles[0], 80);
    look.dispatch('keydown', { key: 'ArrowDown' });
    assert.equal(look.angles[0], 75);
    look.dispatch('pointermove', { pointerId: 1, clientX: 0, clientY: 1000 });
    assert.equal(look.angles[0], -80);
    look.dispatch('keydown', { key: 'ArrowUp' });
    assert.equal(look.angles[0], -75);
});
