import * as pc from '../../vendor/playcanvas.min.mjs';

// Neutral grey-box test space. The real environment theme is still undecided
// (GAME_DESIGN.md section 13). Units are metres.
export function createEnvironment(app) {
    const world = new pc.Entity('environment');
    app.root.addChild(world);

    const material = (r, g, b) => {
        const m = new pc.StandardMaterial();
        m.diffuse = new pc.Color(r, g, b);
        m.update();
        return m;
    };
    const ground = material(0.36, 0.42, 0.38);
    const stone = material(0.62, 0.62, 0.66);
    const block = material(0.78, 0.55, 0.3);
    const marker = material(0.25, 0.7, 0.75);

    const add = (name, type, mat, position, scale, rotation = [0, 0, 0]) => {
        const e = new pc.Entity(name);
        e.addComponent('render', { type, material: mat, castShadows: type !== 'plane' });
        e.setLocalPosition(...position);
        e.setLocalScale(...scale);
        e.setLocalEulerAngles(...rotation);
        world.addChild(e);
        return e;
    };

    add('ground', 'plane', ground, [0, 0, 0], [40, 1, 40]);

    // Ring of pillars, leaving a gap in front of the spawn point for the arch.
    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const x = Math.sin(angle) * 9;
        const z = -Math.cos(angle) * 9;
        if (i === 0) continue;
        add(`pillar-${i}`, 'cylinder', stone, [x, 1.5, z], [0.7, 3, 0.7]);
    }

    add('arch-left', 'box', stone, [-1.6, 1.75, -9], [0.8, 3.5, 0.8]);
    add('arch-right', 'box', stone, [1.6, 1.75, -9], [0.8, 3.5, 0.8]);
    add('arch-top', 'box', stone, [0, 3.8, -9], [4.4, 0.6, 1]);

    // Known sizes, useful for judging scale in a headset later.
    add('cube-1m', 'box', block, [-3, 0.5, -4], [1, 1, 1], [0, 25, 0]);
    add('cube-half-m', 'box', block, [-2.1, 0.25, -3.4], [0.5, 0.5, 0.5], [0, -10, 0]);
    add('plinth', 'cylinder', stone, [3, 0.5, -5], [1.2, 1, 1.2]);
    add('marker', 'box', marker, [3, 1.6, -5], [0.5, 0.5, 0.5], [45, 0, 45]);

    return world;
}
