// Arm-powered movement: hands that touch a surface stick to it, and moving the
// arm moves the body the opposite way. Needs tuning on a real headset.
import * as pc from '../vendor/playcanvas.min.mjs';

const HAND_RADIUS = 0.07;
const BODY_RADIUS = 0.2;
const GRAVITY = 9.8;
const MAX_SPEED = 6;       // metres per second
const RELEASE = 0.03;      // hand lifts this far off a surface to let go
const MAX_REACH = 1;       // let go if the real hand gets this far from its anchor
const EDGE = 19;           // stay on the 40 m ground
const SPAWN = new pc.Vec3(0, 7, -5.5);   // floating island above the fountain

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Offset that moves a sphere out of a box or upright cylinder, or null.
function push(entity, p, r) {
    const type = entity.render.type;
    const s = entity.getLocalScale();
    const c = entity.getPosition();

    if (type === 'box') {
        const q = entity.getRotation();
        const local = q.clone().invert().transformVector(p.clone().sub(c));
        const half = [s.x / 2, s.y / 2, s.z / 2];
        const l = [local.x, local.y, local.z];
        const d = l.map((v, i) => v - clamp(v, -half[i], half[i]));
        const len = Math.hypot(...d);
        let out;
        if (len >= r) return null;
        if (len > 1e-6) {
            out = d.map((v) => v / len * (r - len));
        } else {
            // Centre is inside: leave through the nearest face.
            const depth = l.map((v, i) => half[i] - Math.abs(v));
            // Never leave through the underside and into the ground.
            if (l[1] < 0 && c.y - half[1] < r) depth[1] = Infinity;
            const i = depth.indexOf(Math.min(...depth));
            out = [0, 0, 0];
            out[i] = (Math.sign(l[i]) || 1) * (depth[i] + r);
        }
        return q.transformVector(new pc.Vec3(...out));
    }

    if (type === 'cylinder') {
        const R = s.x / 2;
        const h = s.y / 2;
        const dx = p.x - c.x;
        const dy = p.y - c.y;
        const dz = p.z - c.z;
        const radial = Math.hypot(dx, dz);
        const ux = radial ? dx / radial : 1;
        const uz = radial ? dz / radial : 0;
        if (radial <= R && Math.abs(dy) <= h) {
            const side = R - radial;
            const cap = dy < 0 && c.y - h < r ? Infinity : h - Math.abs(dy);
            return side < cap
                ? new pc.Vec3(ux * (side + r), 0, uz * (side + r))
                : new pc.Vec3(0, (Math.sign(dy) || 1) * (cap + r), 0);
        }
        const a = radial - Math.min(radial, R);
        const b = dy - clamp(dy, -h, h);
        const len = Math.hypot(a, b);
        if (len >= r) return null;
        const k = (r - len) / len;
        return new pc.Vec3(ux * a * k, b * k, uz * a * k);
    }
    return null;
}

export function createGorilla(app, player) {
    const { root, camera } = player;
    const solids = app.root.findByName('environment').children
        .filter((e) => e.render && e.render.type !== 'plane');
    const anchors = new Map();   // input source -> { point, normal }
    const velocity = new pc.Vec3();

    // Total offset that moves a sphere out of the ground and every solid.
    const resolve = (point, r) => {
        const p = point.clone();
        if (p.y < r) p.y = r;
        for (const solid of solids) {
            const out = push(solid, p, r);
            if (out) p.add(out);
        }
        return p.sub(point);
    };

    const moveBy = (offset) => root.setPosition(root.getPosition().clone().add(offset));

    // Where the real controller is in the world, before any blocking.
    const handPosition = (source) =>
        root.getWorldTransform().transformPoint(source.getLocalPosition(), new pc.Vec3());

    const collideBody = () => {
        const total = new pc.Vec3();
        for (const t of [0, 0.5, 1]) {
            const head = camera.getPosition();
            const low = root.getPosition().y + BODY_RADIUS;
            const p = new pc.Vec3(head.x, pc.math.lerp(low, Math.max(low, head.y), t), head.z);
            const out = resolve(p, BODY_RADIUS);
            moveBy(out);
            total.add(out);
        }
        const p = root.getPosition().clone();
        p.set(clamp(p.x, -EDGE, EDGE), Math.max(0, p.y), clamp(p.z, -EDGE, EDGE));
        root.setPosition(p);
        return total;
    };

    const update = (dt) => {
        dt = Math.min(dt, 0.05);
        if (dt <= 0) return;
        const before = root.getPosition().clone();
        const move = new pc.Vec3();
        let touching = 0;

        for (const source of app.xr.input.inputSources) {
            if (!source.grip) { anchors.delete(source); continue; }
            const real = handPosition(source);
            let anchor = anchors.get(source);
            if (anchor) {
                const away = real.clone().sub(anchor.point);
                if (away.dot(anchor.normal) > RELEASE || away.length() > MAX_REACH) {
                    anchors.delete(source);
                    anchor = null;
                }
            }
            if (!anchor) {
                const out = resolve(real, HAND_RADIUS);
                if (out.length() > 0) {
                    anchor = { point: real.clone().add(out), normal: out.clone().normalize() };
                    anchors.set(source, anchor);
                }
            }
            if (anchor) {
                move.add(anchor.point.clone().sub(real));
                touching++;
            }
        }

        if (touching) {
            moveBy(move.mulScalar(1 / touching));
            collideBody();
            // Remember how fast the arms are moving us, to carry it into a jump.
            const speed = root.getPosition().clone().sub(before).mulScalar(1 / dt);
            velocity.lerp(velocity, speed, 0.5);
            if (velocity.length() > MAX_SPEED) velocity.normalize().mulScalar(MAX_SPEED);
        } else {
            velocity.y = Math.max(-MAX_SPEED, velocity.y - GRAVITY * dt);
            moveBy(velocity.clone().mulScalar(dt));
            const hit = collideBody();
            let grounded = root.getPosition().y <= 0;
            if (hit.length() > 0) {
                const n = hit.normalize();
                const into = velocity.dot(n);
                if (into < 0) velocity.sub(n.clone().mulScalar(into));
                if (n.y > 0.7) grounded = true;
            }
            if (grounded) {
                velocity.y = Math.max(0, velocity.y);
                const friction = Math.exp(-8 * dt);
                velocity.x *= friction;
                velocity.z *= friction;
            }
        }
    };

    return {
        update,
        // Where to draw a hand: stopped at the surface if it is touching one.
        handMarker: (source) => anchors.get(source)?.point ?? handPosition(source),
        release: () => anchors.clear(),
        turned: (degrees) => new pc.Quat().setFromEulerAngles(0, degrees, 0)
            .transformVector(velocity, velocity),
        reset: () => {
            anchors.clear();
            velocity.set(0, 0, 0);
            root.setPosition(SPAWN);
            root.setEulerAngles(0, 0, 0);
        }
    };
}
