import * as pc from '../../vendor/playcanvas.min.mjs';

// Peaceful blossom plaza. Units are metres. Gorilla collision only sees boxes
// and upright cylinders that are direct children of "environment"; everything
// else is decoration inside the "decor" group.
export function createEnvironment(app) {
    const device = app.graphicsDevice;
    const world = new pc.Entity('environment');
    const decor = new pc.Entity('decor');
    app.root.addChild(world);
    world.addChild(decor);

    app.scene.fog.type = pc.FOG_LINEAR;
    app.scene.fog.color = new pc.Color(0.76, 0.76, 0.92);
    app.scene.fog.start = 22;
    app.scene.fog.end = 85;

    let seed = 7;
    const rand = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const canvasTexture = (w, h, draw, tile = false) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        draw(c.getContext('2d'), w, h);
        const t = new pc.Texture(device, {
            width: w, height: h, mipmaps: true,
            addressU: pc.ADDRESS_REPEAT,
            addressV: tile ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE
        });
        t.setSource(c);
        return t;
    };
    const speckle = (base, colours, count, size) => canvasTexture(256, 256, (g, w, h) => {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < count; i++) {
            g.fillStyle = colours[i % colours.length];
            g.fillRect(rand(0, w), rand(0, h), size[0], rand(size[1] / 2, size[1]));
        }
    }, true);

    const material = (hex, { map, tiling = 1, glow = 0, fog = true } = {}) => {
        const m = new pc.StandardMaterial();
        const colour = new pc.Color().fromString(hex);
        m.diffuse = colour;
        if (map) {
            m.diffuseMap = map;
            m.diffuseMapTiling = new pc.Vec2(tiling, tiling);
        }
        m.emissive = colour.clone().mulScalar(glow);
        m.useFog = fog;
        m.update();
        return m;
    };

    const grass = material('#ffffff', {
        map: speckle('#86b86a', ['#9dcb78', '#73a65c', '#b3d689', '#7fb46c'], 5000, [2, 9]), tiling: 14
    });
    const stoneMap = canvasTexture(256, 256, (g) => {
        g.fillStyle = '#c9bdb6';
        g.fillRect(0, 0, 256, 256);
        for (let row = 0; row < 4; row++) {
            for (let col = -1; col < 4; col++) {
                g.fillStyle = ['#efe7dc', '#e8ded6', '#f4eee4', '#e4dcd8'][Math.floor(rand(0, 4))];
                g.fillRect(col * 64 + (row % 2) * 32 + 2, row * 64 + 2, 61, 61);
            }
        }
        for (let i = 0; i < 700; i++) {
            g.fillStyle = i % 2 ? 'rgba(255,255,255,0.3)' : 'rgba(150,125,120,0.18)';
            g.fillRect(rand(0, 256), rand(0, 256), 2, 2);
        }
    }, true);
    const stone = material('#ffffff', { map: stoneMap, glow: 0.08 });
    const inlay = material('#d9b98a', { map: stoneMap, glow: 0.08 });
    const moss = material('#8fb873', { map: stoneMap });
    const roof = material('#c9829f', { map: stoneMap, glow: 0.08 });
    const snow = material('#f3eefb', { glow: 0.3 });
    const violet = material('#a99bc9', { map: stoneMap });
    const bark = material('#7a5566', { map: speckle('#d8c4c4', ['#b79a9f', '#efe0dc'], 900, [3, 22]) });
    const water = material('#8fe3f5', { glow: 0.35 });
    const lamp = material('#ffd9a0', { glow: 1 });
    const farRock = material('#a7a3d6', { glow: 0.25 });

    // Solid or simple shape.
    const add = (type, mat, position, scale, rotation = [0, 0, 0], parent = world) => {
        const e = new pc.Entity();
        e.addComponent('render', { type, material: mat, castShadows: false, receiveShadows: false });
        e.setLocalPosition(...position);
        e.setLocalScale(...scale);
        e.setLocalEulerAngles(...rotation);
        parent.addChild(e);
        return e;
    };

    // Merge many copies of a shape into one draw call.
    const batch = (geometry, mat, matrices) => {
        const out = new pc.Geometry();
        out.positions = [];
        out.normals = [];
        out.uvs = [];
        out.indices = [];
        const v = new pc.Vec3();
        for (const m of matrices) {
            const base = out.positions.length / 3;
            for (let i = 0; i < geometry.positions.length; i += 3) {
                m.transformPoint(v.set(geometry.positions[i], geometry.positions[i + 1], geometry.positions[i + 2]), v);
                out.positions.push(v.x, v.y, v.z);
                m.transformVector(v.set(geometry.normals[i], geometry.normals[i + 1], geometry.normals[i + 2]), v).normalize();
                out.normals.push(v.x, v.y, v.z);
            }
            out.uvs.push(...geometry.uvs);
            for (const i of geometry.indices) out.indices.push(base + i);
        }
        const e = new pc.Entity();
        e.addComponent('render', {
            meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(device, out), mat)],
            castShadows: false, receiveShadows: false
        });
        decor.addChild(e);
    };
    const matrix = (p, s, r = [0, 0, 0]) => new pc.Mat4().setTRS(
        new pc.Vec3(...p), new pc.Quat().setFromEulerAngles(...r), new pc.Vec3(...s));

    // Sky: pastel gradient, low sun and one sweeping cloud.
    const sky = canvasTexture(1024, 512, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, 0, h);
        [[0, '#4f7fd9'], [0.3, '#8fc6f5'], [0.44, '#fbe3d2'], [0.5, '#c3c0ea'], [1, '#c3c0ea']]
            .forEach(([at, c]) => grad.addColorStop(at, c));
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
        const puff = (x, y, r, colour) => {
            const p = g.createRadialGradient(x, y, 0, x, y, r);
            p.addColorStop(0, colour);
            p.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = p;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        };
        // The middle of the texture is straight ahead of the spawn point.
        const sx = w * 0.5;
        const sy = h * 0.41;
        puff(sx, sy, 170, 'rgba(255,238,180,0.9)');
        for (let i = 0; i < 90; i++) {
            const t = i / 90;
            const a = 2.6 + t * 4.4;
            const r = 130 - t * 80;
            puff(sx + Math.cos(a) * r, sy - 20 + Math.sin(a) * r * 0.7, 40 - t * 24, 'rgba(255,240,215,0.45)');
        }
        for (let i = 0; i < 120; i++) puff(rand(0, w), rand(h * 0.3, h * 0.46), rand(12, 40), 'rgba(255,255,255,0.35)');
        puff(sx, sy, 38, 'rgba(255,255,255,1)');
        puff(sx, sy, 24, 'rgba(255,255,255,1)');
    });
    const skyMat = new pc.StandardMaterial();
    skyMat.useLighting = false;
    skyMat.useFog = false;
    skyMat.diffuse = pc.Color.BLACK;
    skyMat.emissive = pc.Color.WHITE;
    skyMat.emissiveMap = sky;
    skyMat.cull = pc.CULLFACE_FRONT;
    skyMat.update();
    add('sphere', skyMat, [0, 0, 0], [150, 150, 150], [0, 180, 0], decor);

    // Ground and the ringed plaza, centred ahead of the spawn point.
    add('plane', grass, [0, 0, 0], [110, 1, 110]);
    const disc = new pc.CylinderGeometry({ radius: 0.5, height: 1, capSegments: 72, heightSegments: 1 });
    [[10.3, inlay], [10, stone], [7.2, violet], [7, inlay], [6.75, stone], [4.4, inlay], [4.1, violet], [3.6, stone]]
        .forEach(([radius, mat], i) => {
            const y = 0.01 + i * 0.006;
            batch(disc, mat, [matrix([0, y / 2, -4], [radius * 2, y, radius * 2])]);
        });

    // Tall arcade on the west side, with climbable ledges.
    const arcs = [];
    const archPiece = new pc.BoxGeometry({ halfExtents: new pc.Vec3(0.5, 0.5, 0.5) });
    const columns = [-11, -7.5, -4, -0.5];
    columns.forEach((z, i) => {
        add('cylinder', stone, [-11, 2.25, z], [0.6, 4.5, 0.6]);
        add('box', violet, [-11, 0.25, z], [1.1, 0.5, 1.1]);
        add('box', stone, [-11, 4.65, z], [1.1, 0.3, 1.1]);
        if (i === columns.length - 1) return;
        for (let k = 0; k <= 24; k++) {
            const a = (k / 24) * Math.PI;
            const tilt = Math.atan2(-1.5 * Math.cos(a), 1.75 * Math.sin(a)) * pc.math.RAD_TO_DEG;
            for (const [lift, thick] of [[0, 0.28], [0.34, 0.12]]) {
                arcs.push(matrix([-11, 4.9 + Math.sin(a) * (1.5 + lift), z + 1.75 - Math.cos(a) * (1.75 + lift * 0.4)],
                    [thick > 0.2 ? 0.6 : 0.8, thick, 0.3], [tilt, 0, 0]));
            }
        }
    });
    batch(archPiece, stone, arcs);

    // Broad platforms to push off and climb.
    [[8, 0.3, -2, 3, 0.6, 3], [9.5, 0.75, -5, 2.5, 1.5, 2.5], [9, 1.25, -8.5, 2.5, 2.5, 2.5],
        [-7, 0.4, 7, 3.5, 0.8, 2.5]].forEach(([x, y, z, w, h, d]) => {
        add('box', stone, [x, y, z], [w, h, d]);
        add('box', inlay, [x, h + 0.01, z], [w * 0.85, 0.02, d * 0.85], [0, 0, 0], decor);
    });

    // Lanterns around the plaza.
    for (const angle of [35, 100, 150, 210, 260, 325]) {
        const x = Math.sin(angle * pc.math.DEG_TO_RAD) * 10.8;
        const z = -4 + Math.cos(angle * pc.math.DEG_TO_RAD) * 10.8;
        add('cylinder', violet, [x, 0.7, z], [0.18, 1.4, 0.18]);
        add('box', lamp, [x, 1.55, z], [0.3, 0.35, 0.3], [0, 45, 0], decor);
        add('cone', violet, [x, 1.88, z], [0.55, 0.3, 0.55], [0, 0, 0], decor);
    }

    // Blossom trees: merged trunks and branches under clouds of petals.
    const petals = canvasTexture(256, 256, (g) => {
        for (let i = 0; i < 70; i++) {
            const a = rand(0, 6.28);
            const d = Math.sqrt(rand()) * 108;
            const x = 128 + Math.cos(a) * d;
            const y = 128 + Math.sin(a) * d;
            const r = rand(8, 16);
            g.fillStyle = ['#ffb9dc', '#ffd3ea', '#f59ccb', '#ffe8f4'][i % 4];
            for (let k = 0; k < 5; k++) {
                const t = a + k * 1.2566;
                g.beginPath();
                g.ellipse(x + Math.cos(t) * r * 0.55, y + Math.sin(t) * r * 0.55, r * 0.55, r * 0.36, t, 0, 7);
                g.fill();
            }
            g.fillStyle = '#d9628f';
            g.beginPath();
            g.arc(x, y, r * 0.18, 0, 7);
            g.fill();
        }
    });
    const blossom = material('#ffffff', { map: petals, glow: 0.45 });
    blossom.opacityMap = petals;
    blossom.opacityMapChannel = 'a';
    blossom.alphaTest = 0.5;
    blossom.cull = pc.CULLFACE_NONE;
    blossom.update();

    const clumps = [];
    const limbs = [];
    const limb = (from, to, width) => {
        const dir = to.clone().sub(from);
        const length = dir.length();
        const q = new pc.Quat().setFromDirections(pc.Vec3.UP, dir.normalize());
        limbs.push(new pc.Mat4().setTRS(from.clone().add(to).mulScalar(0.5), q, new pc.Vec3(width, length, width)));
    };
    // Flower cards spread over a rounded puff, darker underneath.
    const shade = [];
    const cluster = (c, spread, count, size) => {
        for (let i = 0; i < count; i++) {
            const a = rand(0, 6.283);
            const y = rand(-1, 1);
            const r = Math.sqrt(1 - y * y) * rand(0.55, 1) * spread * 1.25;
            const w = rand(0.5, 0.95) * size;
            (y < -0.25 ? shade : clumps).push(matrix([c.x + Math.cos(a) * r, c.y + y * spread * 0.75,
                c.z + Math.sin(a) * r], [w, w, w], [y * -45 + rand(-25, 25), rand(0, 360), rand(-30, 30)]));
        }
    };
    const grow = (from, angle, length, width, depth) => {
        const to = from.clone().add(new pc.Vec3(Math.cos(angle) * length, length * rand(0.3, 0.8),
            Math.sin(angle) * length));
        limb(from, to, width);
        if (depth === 0) {
            cluster(to, length * 0.65, 16, length * 0.95);
            return;
        }
        for (const turn of [-0.8, 0.1, 0.9]) grow(to, angle + turn + rand(-0.3, 0.3), length * 0.65, width * 0.6, depth - 1);
    };
    for (const [x, z, size] of [[11, -12, 1.5], [13, 1, 1.35], [-14, -9, 1.2], [-13, 6, 1.35], [6, -16, 0.95],
        [-7, -17, 1], [12, 11, 1.1], [-3, 15, 1.2]]) {
        add('cylinder', bark, [x, 1.4 * size, z], [0.75 * size, 2.8 * size, 0.75 * size]);
        const top = new pc.Vec3(x, 2.7 * size, z);
        for (let k = 0; k < 5; k++) {
            const a = k * 1.256 + rand(0, 0.5);
            grow(top, a, 1.6 * size, 0.5 * size, 1);
            limb(new pc.Vec3(x + Math.cos(a) * size, 0, z + Math.sin(a) * size),
                new pc.Vec3(x, 0.9 * size, z), 0.4 * size);
        }
        cluster(new pc.Vec3(x, 5 * size, z), 1.2 * size, 24, 1.3 * size);
    }
    const taper = new pc.ConeGeometry({ baseRadius: 0.5, peakRadius: 0.32, height: 1, capSegments: 9 });
    batch(taper, bark, limbs);
    const card = new pc.PlaneGeometry({ widthSegments: 1, lengthSegments: 1 });
    const upright = new pc.Mat4().setTRS(pc.Vec3.ZERO, new pc.Quat().setFromEulerAngles(90, 0, 0), pc.Vec3.ONE);
    batch(card, blossom, clumps.map((m) => new pc.Mat4().mul2(m, upright)));
    const deep = blossom.clone();
    deep.diffuse = new pc.Color(0.86, 0.62, 0.76);
    deep.emissive = new pc.Color(0.3, 0.16, 0.25);
    deep.update();
    batch(card, deep, shade.map((m) => new pc.Mat4().mul2(m, upright)));

    // Grass tufts.
    const blades = canvasTexture(128, 128, (g) => {
        for (let i = 0; i < 38; i++) {
            const x = rand(14, 114);
            g.fillStyle = ['#7fb65f', '#a9d27c', '#669c50', '#c3df93'][i % 4];
            g.beginPath();
            g.moveTo(x - 4, 128);
            g.quadraticCurveTo(x - 2, 70, x + rand(-22, 22), rand(8, 70));
            g.lineTo(x + 4, 128);
            g.fill();
        }
    });
    const tuft = material('#ffffff', { map: blades, glow: 0.3 });
    tuft.opacityMap = blades;
    tuft.opacityMapChannel = 'a';
    tuft.alphaTest = 0.4;
    tuft.cull = pc.CULLFACE_NONE;
    tuft.update();
    const tufts = [];
    for (let i = 0; i < 1100; i++) {
        const a = rand(0, 6.28);
        const r = rand(10.5, 19);
        const x = Math.cos(a) * r;
        const z = -4.37 + Math.sin(a) * r;
        if (Math.hypot(x - 8, z - 8) < 3.5) continue;
        const h = rand(0.18, 0.42);
        const turn = rand(0, 180);
        for (const extra of [0, 90]) tufts.push(matrix([x, h / 2, z], [h * 1.4, 1, h], [90, turn + extra, 0]));
    }
    batch(card, tuft, tufts);

    // Rocks.
    const rocks = [];
    for (let i = 0; i < 45; i++) {
        const a = rand(0, 6.28);
        const r = rand(13, 19);
        const w = rand(0.4, 1.4);
        rocks.push(matrix([Math.cos(a) * r, w * 0.15, -4 + Math.sin(a) * r], [w, w * rand(0.5, 0.9), w * rand(0.6, 1)],
            [rand(-20, 20), rand(0, 360), rand(-20, 20)]));
    }
    batch(new pc.SphereGeometry({ radius: 0.5, latitudeBands: 4, longitudeBands: 6 }), violet, rocks);

    // Stonework detail: fluted columns, rings, a fountain rim and falling water.
    const flutes = [];
    const rings = [];
    for (const z of columns) {
        for (let k = 0; k < 12; k++) {
            const a = k * 0.5236;
            flutes.push(matrix([-11 + Math.cos(a) * 0.3, 2.45, z + Math.sin(a) * 0.3], [0.09, 3.9, 0.09]));
        }
        for (const [y, w] of [[0.6, 0.86], [0.75, 0.74], [4.35, 0.76], [4.48, 0.9]]) {
            rings.push(matrix([-11, y, z], [w, 0.12, w]));
        }
    }
    const round = new pc.CylinderGeometry({ radius: 0.5, height: 1, capSegments: 8, heightSegments: 1 });
    batch(round, stone, flutes);
    batch(new pc.CylinderGeometry({ radius: 0.5, height: 1, capSegments: 24, heightSegments: 1 }), inlay, rings);

    // Pond.
    add('cylinder', inlay, [8, 0.03, 8], [6.4, 0.06, 5], [0, 0, 0], decor);
    add('cylinder', water, [8, 0.045, 8], [6, 0.06, 4.6], [0, 0, 0], decor);

    // Carved trim and mossy tops turn the right-hand blocks into terraces.
    const trim = (x, z, w, h, d) => {
        add('box', inlay, [x, h - 0.1, z], [w + 0.12, 0.1, d + 0.12], [0, 0, 0], decor);
        add('box', violet, [x, 0.08, z], [w + 0.14, 0.16, d + 0.14], [0, 0, 0], decor);
        add('box', moss, [x, h + 0.025, z], [w * 0.85, 0.02, d * 0.85], [0, 0, 0], decor);
        for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
                add('box', stone, [x + sx * w / 2, h / 2, z + sz * d / 2], [0.18, h, 0.18], [0, 0, 0], decor);
            }
        }
    };
    trim(8, -2, 3, 0.6, 3);
    trim(9.5, -5, 2.5, 1.5, 2.5);
    trim(9, -8.5, 2.5, 2.5, 2.5);
    // Open pavilion on the tallest terrace.
    for (const sx of [-0.9, 0.9]) {
        for (const sz of [-0.9, 0.9]) add('cylinder', stone, [9 + sx, 3.6, -8.5 + sz], [0.25, 2.2, 0.25]);
    }
    add('box', inlay, [9, 4.8, -8.5], [2.4, 0.2, 2.4]);
    add('cone', roof, [9, 5.5, -8.5], [3.6, 1.2, 3.6], [0, 0, 0], decor);
    add('sphere', lamp, [9, 6.2, -8.5], [0.25, 0.35, 0.25], [0, 0, 0], decor);

    // Push-off stones around the perimeter, outside the gathering plaza.
    for (const [x, z, w, h] of [[-9.5, -14, 2.4, 1], [-2.5, -15.5, 2, 0.7], [2.5, -15.5, 2, 1.4],
        [-14.5, -1, 2.2, 0.9], [15, -6, 2.4, 1.2], [2, 13, 2.6, 0.7], [-10, 12, 2.2, 1.3]]) {
        add('box', stone, [x, h / 2, z], [w, h, w]);
        trim(x, z, w, h, w);
    }
    for (const [x, z, h] of [[-12.5, 2, 0.6], [-12, 3.6, 1.1], [12, 5, 0.8], [13.2, 6.4, 1.4]]) {
        add('cylinder', stone, [x, h / 2, z], [1.2, h, 1.2]);
        add('cylinder', moss, [x, h + 0.02, z], [1.05, 0.03, 1.05], [0, 0, 0], decor);
    }

    // Jagged, snow-capped ranges in two layers.
    const crag = new pc.ConeGeometry({ baseRadius: 0.5, peakRadius: 0, height: 1, capSegments: 11, heightSegments: 5 });
    for (let i = 0; i < crag.positions.length; i += 3) {
        const [x, y, z] = crag.positions.slice(i, i + 3);
        const k = 1 + 0.28 * Math.sin(Math.atan2(z, x) * 5 + y * 13) * (0.5 - y);
        crag.positions[i] = x * k;
        crag.positions[i + 2] = z * k;
    }
    const near = [];
    const far = [];
    const caps = [];
    for (let i = 0; i < 44; i++) {
        const back = i % 2;
        const a = (i / 44) * 6.283 + rand(0, 0.1);
        const r = back ? 66 : 54;
        const high = back ? rand(12, 22) : rand(5, 12);
        const wide = rand(13, 22);
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const turn = rand(0, 360);
        (back ? far : near).push(matrix([x, high / 2 - 0.5, z], [wide, high, wide], [0, turn, 0]));
        if (back) caps.push(matrix([x, high * 0.86 - 0.5, z], [wide * 0.3, high * 0.29, wide * 0.3], [0, turn, 0]));
    }
    batch(crag, farRock, near);
    batch(crag, material('#bdb8e6', { glow: 0.3 }), far);
    batch(crag, snow, caps);

    // Three-tier fountain with moving water.
    const flow = canvasTexture(64, 256, (g, w, h) => {
        g.fillStyle = '#6fd0ee';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 150; i++) {
            g.fillStyle = i % 3 ? 'rgba(255,255,255,0.75)' : 'rgba(60,160,220,0.6)';
            g.fillRect(rand(0, w), rand(0, h), rand(2, 5), rand(10, 34));
        }
    }, true);
    const moving = (tiling) => {
        const m = material('#7fd8f2', { glow: 0.2 });
        m.emissive = pc.Color.WHITE;
        m.emissiveMap = m.diffuseMap = flow;
        m.emissiveIntensity = 0.45;
        m.emissiveMapTiling = m.diffuseMapTiling = new pc.Vec2(...tiling);
        m.update();
        return m;
    };
    const falling = moving([1, 2]);
    const pool = moving([5, 2]);
    let time = 0;
    app.on('update', (dt) => {
        time = (time + dt) % 1000;
        falling.emissiveMapOffset = falling.diffuseMapOffset = new pc.Vec2(0, (time * 1.4) % 1);
        pool.emissiveMapOffset = pool.diffuseMapOffset = new pc.Vec2((Math.sin(time * 0.5) * 0.1), (time * 0.12) % 1);
        falling.update();
        pool.update();
    });

    // Solid parts (also the collision shapes).
    add('cylinder', stone, [0, 0.3, -4], [6, 0.6, 6]);
    add('cylinder', stone, [0, 1.2, -4], [1.1, 1.4, 1.1]);
    add('cylinder', stone, [0, 1.98, -4], [3, 0.24, 3]);
    add('cylinder', stone, [0, 2.6, -4], [0.55, 1.1, 0.55]);
    add('cylinder', stone, [0, 3.2, -4], [1.5, 0.18, 1.5]);
    for (const [y, w] of [[0.615, 5.5], [2.115, 2.7], [3.3, 1.3]]) {
        add('cylinder', pool, [0, y, -4], [w, 0.02, w], [0, 0, 0], decor);
    }
    add('cylinder', inlay, [0, 3.55, -4], [0.22, 0.5, 0.22], [0, 0, 0], decor);
    add('sphere', lamp, [0, 3.95, -4], [0.4, 0.5, 0.4], [0, 0, 0], decor);

    const around = (count, radius, y, size, mat, type = 'box') => {
        for (let k = 0; k < count; k++) {
            const a = (k / count) * 6.283;
            add(type, mat, [Math.cos(a) * radius, y, -4 + Math.sin(a) * radius], size,
                [0, -a * pc.math.RAD_TO_DEG, 0], decor);
        }
    };
    around(48, 2.92, 0.67, [0.24, 0.16, 0.34], stone);          // basin rim
    around(16, 3.02, 0.32, [0.14, 0.5, 0.34], violet);          // carved panels
    around(16, 3.1, 0.32, [0.06, 0.2, 0.2], inlay);
    around(12, 0.56, 1.2, [0.14, 1.4, 0.14], violet, 'cylinder'); // pedestal flutes
    around(24, 1.48, 2.14, [0.14, 0.12, 0.3], inlay);
    around(16, 0.74, 3.33, [0.1, 0.1, 0.2], inlay);

    // Arcing jets and falling sheets, built as thin tubes.
    const jets = (count, from, to, startY, endY, lift, width) => {
        const geo = new pc.Geometry();
        geo.positions = [];
        geo.normals = [];
        geo.uvs = [];
        geo.indices = [];
        const steps = 12;
        const sides = 5;
        for (let k = 0; k < count; k++) {
            const a = ((k + 0.5) / count) * 6.283;
            const base = geo.positions.length / 3;
            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const r = from + (to - from) * t;
                const y = startY + (endY - startY) * t + Math.sin(t * Math.PI) * lift;
                for (let j = 0; j <= sides; j++) {
                    const b = (j / sides) * 6.283;
                    const nx = -Math.sin(a) * Math.cos(b);
                    const nz = Math.cos(a) * Math.cos(b);
                    const ny = Math.sin(b);
                    geo.positions.push(Math.cos(a) * r + nx * width, y + ny * width, -4 + Math.sin(a) * r + nz * width);
                    geo.normals.push(nx, ny, nz);
                    geo.uvs.push(j / sides, 1 - t);
                }
            }
            for (let i = 0; i < steps; i++) {
                for (let j = 0; j < sides; j++) {
                    const q = base + i * (sides + 1) + j;
                    geo.indices.push(q, q + 1, q + sides + 1, q + 1, q + sides + 2, q + sides + 1);
                }
            }
        }
        const e = new pc.Entity();
        e.addComponent('render', {
            meshInstances: [new pc.MeshInstance(pc.Mesh.fromGeometry(device, geo), falling)],
            castShadows: false, receiveShadows: false
        });
        decor.addChild(e);
    };
    jets(8, 0.2, 1.1, 3.4, 2.15, 0.6, 0.045);
    jets(16, 0.72, 1.25, 3.2, 2.12, 0.1, 0.035);
    jets(24, 1.46, 2.2, 1.98, 0.62, 0.25, 0.04);
    jets(12, 2.75, 1.9, 0.7, 0.62, 1.1, 0.035);

    // Floating spawn island above the fountain. Its top is at y = 7.
    add('cylinder', stone, [0, 6.75, -4], [6, 0.5, 6]);
    add('cylinder', moss, [0, 7.005, -4], [5.6, 0.01, 5.6], [0, 0, 0], decor);
    add('cylinder', inlay, [0, 7.012, -4], [2.6, 0.01, 2.6], [0, 0, 0], decor);
    add('cylinder', stone, [0, 7.019, -4], [2.3, 0.01, 2.3], [0, 0, 0], decor);
    around(36, 2.95, 6.9, [0.2, 0.22, 0.46], violet);

    // Boundary walls, just outside the movement limit.
    const EDGE = 19.5;
    for (const side of [-1, 1]) {
        add('box', stone, [side * EDGE, 0.8, 0], [0.4, 1.6, 2 * EDGE]);
        add('box', stone, [0, 0.8, side * EDGE], [2 * EDGE, 1.6, 0.4]);
        add('box', violet, [side * EDGE, 1.68, 0], [0.6, 0.16, 2 * EDGE], [0, 0, 0], decor);
        add('box', violet, [0, 1.68, side * EDGE], [2 * EDGE, 0.16, 0.6], [0, 0, 0], decor);
    }
    for (let v = -EDGE; v <= EDGE; v += EDGE / 4) {
        for (const [x, z] of [[v, -EDGE], [v, EDGE], [-EDGE, v], [EDGE, v]]) {
            add('box', stone, [x, 1.1, z], [0.8, 2.2, 0.8], [0, 0, 0], decor);
            add('sphere', lamp, [x, 2.4, z], [0.3, 0.38, 0.3], [0, 0, 0], decor);
        }
    }

    // Island underside: a rocky point, clear of the fountain below.
    batch(crag, violet, [matrix([0, 5.35, -4], [5.8, 2.3, 5.8], [180, 0, 0])]);

    // Draw plain shapes in one call per material. Solid entities stay in place
    // (hidden), so collision reads them exactly as before.
    const shapes = {
        box: new pc.BoxGeometry(),
        cylinder: new pc.CylinderGeometry({ radius: 0.5, height: 1, capSegments: 20, heightSegments: 1 }),
        cone: new pc.ConeGeometry({ baseRadius: 0.5, peakRadius: 0, height: 1, capSegments: 12 })
    };
    const groups = new Map();
    for (const e of [...world.children, ...decor.children]) {
        const geometry = shapes[e.render?.type];
        if (!geometry) continue;
        const mi = e.render.meshInstances[0];
        const key = e.render.type + mi.material.id;
        if (!groups.has(key)) groups.set(key, { geometry, mat: mi.material, list: [] });
        groups.get(key).list.push(e.getWorldTransform().clone());
        if (e.parent === decor) e.destroy();
        else mi.visible = false;
    }
    for (const { geometry, mat, list } of groups.values()) batch(geometry, mat, list);

    return world;
}
