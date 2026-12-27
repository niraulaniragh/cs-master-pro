/**
 * ArenaModels.js - every 3D shape in Byte Arena, built in code with three.js.
 *
 * Nothing here is loaded from a picture or a model file. A robot is a list of
 * simple shapes, each stuck to a "bone" so it can be animated:
 *
 *   m.on('body')                                  // which bone the next shapes follow
 *   m.box('#ff0', width, height, depth, x, y, z)  // sizes are in map tiles
 *
 * Robots face +z, their feet are at y = 0 and their right hand is at -x.
 * All designs are original.
 */
const ArenaModels = (() => {
    'use strict';
    const T = THREE;
    const INK = '#1b2140', METAL = '#c6d0e2', STEEL = '#76829c';

    // ---------- shared materials ----------
    // Light falls in a few flat steps, like a cartoon
    const steps = new T.DataTexture(new Uint8Array([105, 105, 115, 150, 215, 255, 255, 255]), 8, 1, T.RedFormat);
    steps.minFilter = steps.magFilter = T.NearestFilter;
    steps.needsUpdate = true;

    // flash: 0 to 1, turns the model white for a moment. fade: 0 to 1, dissolves it away
    const toon = (o = {}) => {
        const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps, ...o.set });
        const u = m.userData.u = { flash: { value: 0 }, fade: { value: 0 }, rim: { value: o.rim ?? 0.5 }, tint: { value: new T.Color('#ffffff') } };
        m.onBeforeCompile = (s) => {
            Object.assign(s.uniforms, u);
            s.vertexShader = s.vertexShader
                .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;\nvarying vec3 vAt;')
                .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;\nvAt = position;');
            s.fragmentShader = s.fragmentShader
                .replace('#include <common>', '#include <common>\nvarying float vGlow;\nvarying vec3 vAt;\nuniform float flash;\nuniform float fade;\nuniform float rim;\nuniform vec3 tint;')
                .replace('#include <map_fragment>', '#include <map_fragment>\nif (fade > 0.0 && fract(sin(dot(floor(vAt * 14.0), vec3(12.9, 78.2, 37.7))) * 43758.5) < fade) discard;')
                .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
                    diffuseColor.rgb *= tint;
                    float edge = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
                    totalEmissiveRadiance += diffuseColor.rgb * vGlow * 1.05 + diffuseColor.rgb * smoothstep(0.58, 0.7, edge) * max(normal.y, 0.0) * rim;
                    diffuseColor.rgb *= 1.0 - vGlow * 0.8;`)
                .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1.0), flash);\n#include <opaque_fragment>');
        };
        m.customProgramCacheKey = () => 'ba-toon';
        return m;
    };
    // The dark line around everything: the same shape, a little fatter, drawn inside out
    const outline = (width = 0.022, color = INK) => {
        const m = new T.MeshBasicMaterial({ color, side: T.BackSide, polygonOffset: true, polygonOffsetFactor: 2.5, polygonOffsetUnits: 4 });
        const u = m.userData.u = { width: { value: width }, fade: { value: 0 } };
        m.onBeforeCompile = (s) => {
            Object.assign(s.uniforms, u);
            s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fat;\nuniform float width;\nvarying vec3 vAt;')
                .replace('#include <begin_vertex>', 'vec3 transformed = position + fat * width;\nvAt = position;')
                // Sit slightly further from the camera, so lines don't poke through things that are nearly level, like eyes on a face
                .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 far = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - 0.04 - width * 1.5, 1.0);\ngl_Position.z = far.z / far.w * gl_Position.w;');
            s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float fade;\nvarying vec3 vAt;')
                .replace('#include <map_fragment>', '#include <map_fragment>\nif (fade > 0.0 && fract(sin(dot(floor(vAt * 14.0), vec3(12.9, 78.2, 37.7))) * 43758.5) < fade) discard;');
        };
        m.customProgramCacheKey = () => 'ba-outline';
        return m;
    };

    // ---------- shape builder ----------
    // A box with rounded corners. The corner points of a finely cut box are pulled onto small spheres
    const roundBox = (w, h, d, r, s) => {
        r = Math.min(r, w / 2, h / 2, d / 2);
        const n = s * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, half = 0.5 / n;
        const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, v = new T.Vector3(), q = new T.Vector3();
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i);
            q.set(v.x - Math.sign(v.x) * half, v.y - Math.sign(v.y) * half, v.z - Math.sign(v.z) * half).normalize();
            p.setXYZ(i, bx * Math.sign(v.x) + q.x * r, by * Math.sign(v.y) + q.y * r, bz * Math.sign(v.z) + q.z * r);
        }
        return g;
    };
    const barrel = (r1, r2, h, seg, b) => {      // a cylinder with softened rims. r1 is the bottom
        b = Math.min(b, h / 2, r1 || b, r2 || b);
        const pts = [[0, -h / 2]];
        if (r1 > 0) pts.push([Math.max(0, r1 - b), -h / 2], [r1, -h / 2 + b]);
        if (r2 > 0) pts.push([r2, h / 2 - b], [Math.max(0, r2 - b), h / 2]);
        pts.push([0, h / 2]);
        return new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);
    };
    const UP = new T.Vector3(0, 1, 0);

    class Shape {
        constructor(bones = { body: [0, 0, 0] }) { this.bones = bones; this.names = Object.keys(bones); this.bone = 0; this.parts = []; }
        on(name) { this.bone = this.names.indexOf(name); if (this.bone < 0) throw new Error(`No bone called ${name}`); return this; }
        put(geo, color, x, y, z, o = {}) {
            const e = new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ');
            const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(e), new T.Vector3(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
            this.parts.push({ geo: (geo.index ? geo.toNonIndexed() : geo).applyMatrix4(m), color, glow: o.glow || 0, bone: this.bone, crease: o.crease ?? 0.6 });
            return this;
        }
        box(c, w, h, d, x, y, z, o = {}) { return this.put(roundBox(w, h, d, o.r ?? Math.min(w, h, d) * 0.28, o.s ?? 2), c, x, y, z, o); }
        ball(c, r, x, y, z, o = {}) { return this.put(new T.SphereGeometry(r, o.seg || 18, Math.round((o.seg || 18) * 0.7)), c, x, y, z, o); }
        cyl(c, r, h, x, y, z, o = {}) { return this.put(barrel(r, o.top ?? r, h, o.seg || 20, o.b ?? 0.025), c, x, y, z, o); }
        cone(c, r, h, x, y, z, o = {}) { return this.put(barrel(r, 0, h, o.seg || 14, o.b ?? 0.02), c, x, y, z, o); }
        tor(c, R, r, x, y, z, o = {}) { return this.put(new T.TorusGeometry(R, r, o.tube || 8, o.seg || 24, o.arc || Math.PI * 2), c, x, y, z, o); }
        slab(c, pts, d, x, y, z, o = {}) {        // a flat outline, given as [x, y] points, made d thick
            const s = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b))), b = o.b ?? 0.015;
            if (o.hole) s.holes.push(new T.Path().absarc(0, 0, o.hole, 0, Math.PI * 2, true));
            const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, d - b * 2), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: o.hole ? 26 : 6 });
            g.translate(0, 0, -(d - b * 2) / 2);
            return this.put(g, c, x, y, z, o);
        }
        // a rod from one point to another
        rod(c, r, a, b, o = {}) {
            const A = new T.Vector3(...a), D = new T.Vector3(...b).sub(A), g = barrel(r, o.top ?? r, D.length(), o.seg || 10, 0.01);
            g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, D.clone().normalize()));
            return this.put(g, c, A.x + D.x / 2, A.y + D.y / 2, A.z + D.z / 2, { glow: o.glow });
        }

        // All parts as one shape, with smooth or sharp edges worked out from the angles between faces
        geometry() {
            const total = this.parts.reduce((n, p) => n + p.geo.attributes.position.count, 0);
            const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), fat = new Float32Array(total * 3), col = new Float32Array(total * 3);
            const glow = new Float32Array(total), si = new Uint8Array(total * 4), sw = new Float32Array(total * 4);
            const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), color = new T.Color();
            let at = 0;
            for (const part of this.parts) {
                const P = part.geo.attributes.position.array, n = P.length / 3, faces = [], spots = new Map(), keys = new Array(n), cos = Math.cos(part.crease);
                for (let f = 0; f < n; f += 3) {
                    a.fromArray(P, f * 3); b.fromArray(P, f * 3 + 3); c.fromArray(P, f * 3 + 6);
                    b.sub(a); c.sub(a); b.cross(c);
                    const size = b.length();
                    faces.push(size > 1e-10 ? [b.x / size, b.y / size, b.z / size, size] : null);
                    for (let k = 0; k < 3; k++) {
                        const i = f + k, key = `${Math.round(P[i * 3] * 5000)},${Math.round(P[i * 3 + 1] * 5000)},${Math.round(P[i * 3 + 2] * 5000)}`;
                        keys[i] = key;
                        if (!faces[f / 3]) continue;
                        const s = spots.get(key);
                        if (s) s.push(f / 3); else spots.set(key, [f / 3]);
                    }
                }
                const fats = new Map();
                spots.forEach((list, key) => {
                    const seen = [];
                    list.forEach(i => { const q = faces[i]; if (!seen.some(s => s[0] * q[0] + s[1] * q[1] + s[2] * q[2] > 0.97)) seen.push(q); });
                    const v = seen.reduce((s, q) => [s[0] + q[0], s[1] + q[1], s[2] + q[2]], [0, 0, 0]), l = Math.hypot(...v) || 1;
                    fats.set(key, [v[0] / l, v[1] / l, v[2] / l]);
                });
                color.set(part.color);
                for (let i = 0; i < n; i++, at++) {
                    const me = faces[Math.floor(i / 3)] || [0, 1, 0, 1], list = spots.get(keys[i]) || [], f = fats.get(keys[i]) || [0, 1, 0];
                    let x = 0, y = 0, z = 0;
                    for (const j of list) { const q = faces[j]; if (q[0] * me[0] + q[1] * me[1] + q[2] * me[2] > cos) { x += q[0] * q[3]; y += q[1] * q[3]; z += q[2] * q[3]; } }
                    const l = Math.hypot(x, y, z) || 1;
                    pos.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], at * 3);
                    nor.set(l > 1e-9 ? [x / l, y / l, z / l] : me.slice(0, 3), at * 3);
                    fat.set(f, at * 3);
                    col.set([color.r, color.g, color.b], at * 3);
                    glow[at] = part.glow; si[at * 4] = part.bone; sw[at * 4] = 1;
                }
                part.geo.dispose();
            }
            this.parts = [];
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.BufferAttribute(pos, 3));
            g.setAttribute('normal', new T.BufferAttribute(nor, 3));
            g.setAttribute('fat', new T.BufferAttribute(fat, 3));
            g.setAttribute('color', new T.BufferAttribute(col, 3));
            g.setAttribute('glow', new T.BufferAttribute(glow, 1));
            if (this.names.length > 1) { g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
            return g;
        }
    }

    // ---------- robot parts used by several robots ----------
    const EYE = '#8ff7ff';
    const legs = (m, foot, o = {}) => {
        const x = o.x ?? 0.15, w = o.w ?? 0.2, l = o.l ?? 0.3;
        for (const s of [1, -1]) {
            m.on(s > 0 ? 'legL' : 'legR');
            m.cyl(o.leg || INK, (o.r ?? 0.055), 0.26, s * x, 0.25, 0);
            m.box(foot, w, 0.15, l, s * x, 0.09, 0.045, { r: 0.065 });
            m.box(o.sole || INK, w + 0.02, 0.05, l + 0.02, s * x, 0.027, 0.045, { r: 0.022, s: 1 });
        }
    };
    // Eyes on a dark screen, tipped back a little so they can be seen from above
    const eyes = (m, o) => {
        const { y, z, gap = 0.11, r = 0.065, color = EYE, tall = 1.35, tilt = -0.35, x = 0 } = o;
        for (const s of [1, -1]) {
            if (o.kind === 'angry') m.box(color, r * 2.4, r * 1.15, 0.04, x + s * gap, y, z, { rx: tilt, rz: s * 0.38, r: 0.02, glow: 1, s: 1 });
            else if (o.kind === 'happy') m.tor(color, r, r * 0.36, x + s * gap, y, z, { rx: tilt, arc: Math.PI, glow: 1, tube: 6, seg: 12 });
            else if (o.kind === 'square') m.box(color, r * 1.8, r * 2.1, 0.04, x + s * gap, y, z, { rx: tilt, r: 0.015, glow: 1, s: 1 });
            else m.ball(color, r, x + s * gap, y, z, { rx: tilt, sy: tall, sz: 0.4, glow: 1, seg: 14 });
        }
    };
    const arm = (m, side, color, hand, o = {}) => {       // side 1 is the left arm, -1 the right
        const x = o.x ?? 0.4, y = o.y ?? 0.68, z = o.z ?? 0.02, hx = o.hx ?? x + 0.05, hy = o.hy ?? 0.5, hz = o.hz ?? 0.2;
        m.on(side > 0 ? 'armL' : 'armR');
        m.ball(color, o.r ?? 0.1, side * x, y, z, { seg: 14 });
        m.rod(o.rod || INK, 0.045, [side * x, y, z], [side * hx, hy, hz]);
        m.ball(hand, o.hand ?? 0.095, side * hx, hy, hz, { seg: 14 });
    };

    // Where each robot's bones turn. Robots add their own extras (ext1, ext2)
    const BONES = { body: [0, 0.36, 0], head: [0, 0.86, 0], armL: [0.38, 0.68, 0], armR: [-0.38, 0.68, 0], legL: [0.15, 0.34, 0], legR: [-0.15, 0.34, 0], ext1: [0, 1, 0], ext2: [0, 1, 0] };

    const ROBOTS = {
        ping: {
            paints: [
                { main: '#ffc527', dark: '#e08a00', light: '#ffe68a', pop: '#ff6a3d', glow: '#ff5a5a' },
                { main: '#37d0ff', dark: '#1689c9', light: '#c4f3ff', pop: '#ffd23f', glow: '#fff27a' },
                { main: '#ff7ac6', dark: '#c93d8c', light: '#ffd3ec', pop: '#7a5cff', glow: '#9dffec' }
            ],
            bones: { ext1: [0, 1.12, -0.06] },
            make(m, p) {
                m.on('body');
                m.ball(p.main, 0.43, 0, 0.76, 0, { sy: 0.95, seg: 26 });
                m.tor(p.dark, 0.415, 0.042, 0, 0.66, 0, { rx: Math.PI / 2, seg: 30 });
                m.ball(INK, 0.31, 0, 0.87, 0.165, { sx: 1.12, sy: 0.66, sz: 0.9, rx: -0.25, seg: 22 });
                eyes(m, { y: 0.93, z: 0.425, gap: 0.125, r: 0.075, tilt: -0.5 });
                m.ball(p.light, 0.05, 0, 0.6, 0.41, { sz: 0.5 });
                for (const s of [1, -1]) {
                    m.cyl(p.pop, 0.13, 0.1, s * 0.42, 0.8, 0, { rz: Math.PI / 2 });
                    m.cyl(p.light, 0.07, 0.13, s * 0.425, 0.8, 0, { rz: Math.PI / 2, glow: 0.35 });
                }
                m.box(p.dark, 0.3, 0.22, 0.14, 0, 0.78, -0.4, { r: 0.05 });
                for (const s of [1, 0, -1]) m.box(p.glow, 0.05, 0.12, 0.04, s * 0.085, 0.78, -0.47, { r: 0.015, glow: 1, s: 1 });
                m.on('ext1');
                m.cyl(INK, 0.024, 0.3, 0, 1.27, -0.06);
                m.cyl(p.dark, 0.07, 0.05, 0, 1.15, -0.055);
                m.ball(p.glow, 0.085, 0, 1.45, -0.06, { glow: 0.9 });
                legs(m, p.pop, { sole: '#ffffff' });
                arm(m, 1, p.dark, p.light, { hy: 0.52, hz: 0.2 });
                arm(m, -1, p.dark, p.light, { hy: 0.56, hz: 0.24, hx: 0.42 });
                m.box(INK, 0.17, 0.2, 0.34, -0.43, 0.63, 0.34, { r: 0.05 });
                m.box(p.pop, 0.19, 0.07, 0.24, -0.43, 0.74, 0.32, { r: 0.03 });
                [[-0.055, 0.6], [0.055, 0.6], [0, 0.69]].forEach(([x, y]) => { m.cyl(METAL, 0.045, 0.26, -0.43 + x, y, 0.6, { rx: Math.PI / 2, seg: 12 }); m.cyl(p.glow, 0.03, 0.27, -0.43 + x, y, 0.602, { rx: Math.PI / 2, seg: 10, glow: 0.9 }); });
            }
        },

        firewall: {
            paints: [
                { main: '#ff6233', dark: '#a32f17', light: '#ff9760', pop: '#ffd23f', glow: '#ffb52e' },
                { main: '#5b7cfa', dark: '#2b3fa8', light: '#8fa8ff', pop: '#6ff0ff', glow: '#7af5ff' },
                { main: '#5fbf63', dark: '#2d7038', light: '#9be08f', pop: '#f6ff70', glow: '#e8ff5a' }
            ],
            bones: { body: [0, 0.38, 0], head: [0, 1.06, 0.02], armL: [0.56, 0.86, 0], armR: [-0.56, 0.86, 0], legL: [0.24, 0.36, 0], legR: [-0.24, 0.36, 0], ext1: [0, 1.26, -0.05] },
            make(m, p) {
                m.on('body');
                m.box(p.dark, 0.84, 0.6, 0.54, 0, 0.74, 0, { r: 0.06 });
                const row = (y, list) => { let x = -0.46; list.forEach((w, i) => { m.box((i + Math.round(y * 5)) % 2 ? p.main : p.light, w - 0.03, 0.175, 0.64, x + w / 2, y, 0, { r: 0.035, s: 1 }); x += w; }); };
                row(0.53, [0.46, 0.46]); row(0.73, [0.24, 0.44, 0.24]); row(0.93, [0.46, 0.46]);
                m.box(INK, 0.3, 0.3, 0.12, 0, 0.74, -0.36, { r: 0.04 });
                m.box(p.glow, 0.2, 0.05, 0.05, 0, 0.8, -0.42, { r: 0.015, glow: 1, s: 1 });
                m.box(p.glow, 0.2, 0.05, 0.05, 0, 0.7, -0.42, { r: 0.015, glow: 1, s: 1 });
                m.on('head');
                m.box(p.dark, 0.44, 0.3, 0.4, 0, 1.17, 0.04, { r: 0.1 });
                m.box(INK, 0.36, 0.15, 0.1, 0, 1.18, 0.21, { r: 0.04, rx: -0.3 });
                eyes(m, { y: 1.19, z: 0.265, gap: 0.09, r: 0.05, kind: 'angry', color: p.pop, tilt: -0.3 });
                m.on('ext1');
                const flame = [[0.02, 0.5], [0.09, 0.33], [0.16, 0.37], [0.2, 0.16], [0.13, 0], [-0.13, 0], [-0.2, 0.14], [-0.17, 0.29], [-0.08, 0.24], [-0.06, 0.38]];
                m.slab(p.glow, flame, 0.13, 0, 1.28, -0.02, { glow: 0.75, b: 0.03 });
                m.slab(p.glow, flame.map(([x, y]) => [-x * 0.8, y * 0.9]), 0.13, 0, 1.28, -0.02, { glow: 0.75, b: 0.03, ry: Math.PI / 2 });
                m.slab('#fff3b0', flame.map(([x, y]) => [x * 0.5, y * 0.55]), 0.2, 0, 1.29, -0.02, { glow: 1, b: 0.02 });
                legs(m, STEEL, { x: 0.24, w: 0.3, l: 0.38, r: 0.09 });
                m.on('armL');
                m.ball(STEEL, 0.21, 0.58, 0.93, 0, { sy: 0.85 }); m.ball(p.pop, 0.06, 0.62, 1.09, 0.02, { seg: 10 });
                m.rod(INK, 0.08, [0.6, 0.86, 0], [0.62, 0.62, 0.24]);
                m.box(STEEL, 0.62, 0.72, 0.1, 0.5, 0.66, 0.42, { r: 0.05, ry: 0.22 });
                [[0.36, 0.83], [0.62, 0.83], [0.49, 0.65], [0.36, 0.47], [0.62, 0.47]].forEach(([x, y], i) => m.box(i % 2 ? p.light : p.main, i === 2 ? 0.44 : 0.22, 0.14, 0.06, x, y, 0.47 - (x - 0.5) * 0.22, { r: 0.025, s: 1, ry: 0.22 }));
                m.on('armR');
                m.ball(STEEL, 0.21, -0.58, 0.93, 0, { sy: 0.85 }); m.ball(p.pop, 0.06, -0.62, 1.09, 0.02, { seg: 10 });
                m.rod(INK, 0.09, [-0.6, 0.86, 0], [-0.6, 0.66, 0.16]);
                m.cyl(INK, 0.17, 0.46, -0.6, 0.66, 0.3, { rx: Math.PI / 2 });
                m.cyl(METAL, 0.25, 0.2, -0.6, 0.66, 0.6, { rx: -Math.PI / 2, top: 0.16 });
                m.cyl(p.glow, 0.17, 0.06, -0.6, 0.66, 0.69, { rx: Math.PI / 2, glow: 1 });
                m.tor(p.main, 0.175, 0.03, -0.6, 0.66, 0.36, {});
            }
        },

        stack: {
            paints: [
                { main: '#a566ff', dark: '#6531c4', light: '#dcc2ff', pop: '#ffcc33', glow: '#5cfff1' },
                { main: '#ff8c42', dark: '#c25212', light: '#ffd2a8', pop: '#3ad6c5', glow: '#fff27a' },
                { main: '#39c98a', dark: '#1a7f55', light: '#b9f5d8', pop: '#ff6fa3', glow: '#ffb3f0' }
            ],
            bones: { head: [0, 1.04, 0], ext1: [0, 0.7, 0], ext2: [0, 0.88, 0] },
            make(m, p) {
                const disc = (y, r, c, c2) => {
                    m.cyl(c, r, 0.165, 0, y, 0, { b: 0.05, seg: 26 });
                    m.tor(c2, r - 0.005, 0.018, 0, y, 0, { rx: Math.PI / 2, seg: 28, tube: 6 });
                    for (const a of [-0.5, -0.17, 0.17, 0.5]) m.box(p.glow, 0.055, 0.05, 0.04, Math.sin(a) * r, y + 0.045, Math.cos(a) * r, { ry: a, r: 0.012, glow: 1, s: 1 });
                    for (const a of [2.85, 3.43]) m.box(p.pop, 0.1, 0.05, 0.04, Math.sin(a) * r, y + 0.03, Math.cos(a) * r, { ry: a, r: 0.012, glow: 0.7, s: 1 });
                };
                m.on('body');
                m.cyl(INK, 0.26, 0.62, 0, 0.7, 0);
                disc(0.49, 0.42, p.main, p.dark);
                m.on('ext1'); disc(0.69, 0.37, p.light, p.main);
                m.on('ext2'); disc(0.89, 0.42, p.main, p.dark);
                m.on('head');
                m.cyl(p.dark, 0.35, 0.27, 0, 1.13, 0, { b: 0.07, seg: 26 });
                m.box(INK, 0.46, 0.19, 0.14, 0, 1.15, 0.27, { r: 0.06, rx: -0.3 });
                eyes(m, { y: 1.17, z: 0.345, gap: 0.11, r: 0.05, kind: 'square', color: p.glow, tilt: -0.3 });
                m.cyl(p.main, 0.24, 0.07, 0, 1.29, 0, { b: 0.03 });
                m.cyl(p.pop, 0.09, 0.07, 0, 1.35, 0, { glow: 0.4 });
                legs(m, p.dark, {});
                arm(m, 1, p.main, p.light, { x: 0.43, y: 0.74, hy: 0.54, hz: 0.2 });
                arm(m, -1, p.main, p.light, { x: 0.43, y: 0.74, hx: 0.5, hy: 0.64, hz: 0.24 });
                m.ball(INK, 0.17, -0.5, 0.83, 0.28, { seg: 18 });
                m.tor(p.pop, 0.165, 0.025, -0.5, 0.83, 0.28, { rx: Math.PI / 2, glow: 0.5 });
                m.cyl(METAL, 0.05, 0.07, -0.5, 1.01, 0.28, { seg: 10 });
                m.ball('#ff5a3d', 0.05, -0.5, 1.08, 0.28, { glow: 1, seg: 10 });
            }
        },

        kernel: {
            paints: [
                { main: '#ff5f93', dark: '#b52a63', light: '#ffbcd2', pop: '#43305f', glow: '#7dfcff' },
                { main: '#f7f3e8', dark: '#b9ac8a', light: '#ffffff', pop: '#c23b3b', glow: '#ff8a5a' },
                { main: '#8be04e', dark: '#4b9a22', light: '#d6ffb8', pop: '#24476b', glow: '#ff9df5' }
            ],
            bones: { head: [0, 0.92, 0], ext1: [0, 0.9, -0.16], armR: [-0.3, 0.7, 0], armL: [0.3, 0.7, 0] },
            make(m, p) {
                m.on('body');
                m.cyl(p.dark, 0.2, 0.42, 0, 0.6, 0);
                m.cyl(p.pop, 0.4, 0.48, 0, 0.68, -0.02, { top: 0.2, seg: 22, b: 0.04 });
                m.tor(p.main, 0.385, 0.032, 0, 0.465, -0.02, { rx: Math.PI / 2, seg: 26 });
                m.cyl(p.main, 0.23, 0.09, 0, 0.9, 0, { b: 0.04 });
                m.box(p.glow, 0.07, 0.07, 0.05, 0, 0.88, 0.22, { glow: 1, rz: Math.PI / 4, s: 1 });
                m.on('head');
                m.cyl(p.main, 0.34, 0.4, 0, 1.14, 0, { seg: 6, b: 0.05, ry: Math.PI / 6, crease: 0.4 });
                m.cyl(p.light, 0.24, 0.07, 0, 1.355, 0, { seg: 6, b: 0.025, ry: Math.PI / 6, crease: 0.4 });
                m.cyl(p.dark, 0.11, 0.06, 0, 1.4, 0, { seg: 6, b: 0.02, ry: Math.PI / 6, crease: 0.4 });
                m.cyl(METAL, 0.16, 0.14, 0, 1.16, 0.31, { rx: Math.PI / 2 - 0.3 });
                m.cyl(INK, 0.125, 0.15, 0, 1.165, 0.325, { rx: Math.PI / 2 - 0.3 });
                m.ball(p.glow, 0.09, 0, 1.19, 0.4, { sz: 0.45, rx: -0.3, glow: 1 });
                m.ball('#ffffff', 0.025, 0.035, 1.225, 0.425, { glow: 1, seg: 8 });
                m.box(p.dark, 0.06, 0.2, 0.2, 0.32, 1.14, 0, { r: 0.025 });
                m.rod(INK, 0.018, [0.33, 1.2, -0.05], [0.36, 1.5, -0.12]); m.ball(p.glow, 0.035, 0.36, 1.51, -0.12, { glow: 1, seg: 8 });
                m.on('ext1');                    // the end of the cloak, which swings
                m.slab(p.pop, [[-0.2, 0.05], [0.2, 0.05], [0.3, -0.5], [0.1, -0.42], [0, -0.52], [-0.1, -0.42], [-0.3, -0.5]], 0.05, 0, 0.9, -0.24, { rx: 0.25 });
                m.slab(p.main, [[-0.05, 0.05], [0.05, 0.05], [0.07, -0.4], [0, -0.5], [-0.07, -0.4]], 0.06, 0, 0.9, -0.245, { rx: 0.25 });
                legs(m, p.dark, { x: 0.13, w: 0.17, l: 0.27 });
                arm(m, 1, p.main, p.light, { x: 0.3, y: 0.74, hx: 0.1, hy: 0.62, hz: 0.46, r: 0.09 });
                arm(m, -1, p.main, p.light, { x: 0.3, y: 0.74, hx: 0.3, hy: 0.6, hz: 0.2, r: 0.09 });
                m.box(INK, 0.1, 0.16, 0.5, -0.27, 0.67, 0.24, { r: 0.035 });
                m.box(p.main, 0.115, 0.07, 0.34, -0.27, 0.72, 0.3, { r: 0.025 });
                m.cyl(METAL, 0.042, 0.72, -0.27, 0.69, 0.82, { rx: Math.PI / 2, seg: 12 });
                [0.62, 0.78, 0.94].forEach(z => m.tor(p.glow, 0.065, 0.02, -0.27, 0.69, z, { glow: 1, seg: 16, tube: 6 }));
                m.cyl(INK, 0.065, 0.1, -0.27, 0.69, 1.17, { rx: Math.PI / 2, seg: 12 });
                m.cyl(INK, 0.05, 0.2, -0.27, 0.81, 0.3, { rx: Math.PI / 2, seg: 12 }); m.cyl(p.glow, 0.035, 0.21, -0.27, 0.81, 0.3, { rx: Math.PI / 2, seg: 10, glow: 1 });
            }
        },

        patch: {
            paints: [
                { main: '#6fe895', dark: '#2c9c59', light: '#d3ffe1', pop: '#ffb14a', glow: '#b6ffd0' },
                { main: '#ff9ecb', dark: '#c4558c', light: '#ffe3f1', pop: '#6bd6ff', glow: '#fff0a8' },
                { main: '#ffd35c', dark: '#c48d17', light: '#fff2c4', pop: '#8d6bff', glow: '#c9f7ff' }
            ],
            bones: { head: [0, 0.8, 0], ext1: [0, 0.7, -0.3] },
            make(m, p) {
                m.on('body');
                m.box(p.main, 0.76, 0.86, 0.6, 0, 0.82, 0, { r: 0.28, s: 4 });
                m.box(p.light, 0.46, 0.34, 0.08, 0, 0.58, 0.27, { r: 0.12, s: 3, rx: 0.12 });
                m.box(p.pop, 0.24, 0.22, 0.04, 0.25, 0.66, 0.29, { rz: 0.2, r: 0.03, s: 1 });      // the patch it's named after
                for (const [x, y, z] of [[0.16, 0.76, 1.77], [0.29, 0.79, 1.77], [0.19, 0.55, 1.77], [0.32, 0.58, 1.77]]) m.box(INK, 0.055, 0.018, 0.025, x, y, 0.315, { rz: z, r: 0.006, s: 1 });
                m.box(p.dark, 0.1, 0.03, 0.03, -0.1, 0.57, 0.32, { r: 0.01, s: 1 }); m.box(p.dark, 0.03, 0.1, 0.03, -0.1, 0.57, 0.32, { r: 0.01, s: 1 });
                m.on('head');
                m.box(INK, 0.56, 0.27, 0.16, 0, 0.98, 0.235, { r: 0.1, s: 3, rx: -0.3 });
                eyes(m, { y: 0.985, z: 0.33, gap: 0.135, r: 0.068, kind: 'happy', tilt: -0.3, color: '#b9fff0' });
                m.box('#ffffff', 0.3, 0.09, 0.09, 0, 1.24, 0, { r: 0.03, glow: 0.3 }); m.box('#ffffff', 0.09, 0.09, 0.3, 0, 1.24, 0, { r: 0.03, glow: 0.3 });
                for (const s of [1, -1]) m.cyl(p.dark, 0.1, 0.09, s * 0.38, 0.96, 0, { rz: Math.PI / 2 });
                m.on('ext1');
                for (const s of [1, -1]) {
                    m.cyl('#9ffbd6', 0.115, 0.34, s * 0.14, 0.78, -0.36, { glow: 0.45, seg: 16 });
                    m.cyl(METAL, 0.125, 0.07, s * 0.14, 0.98, -0.36, { seg: 16 }); m.cyl(METAL, 0.125, 0.07, s * 0.14, 0.6, -0.36, { seg: 16 });
                }
                m.box(p.dark, 0.18, 0.1, 0.12, 0, 0.8, -0.34, {});
                legs(m, p.dark, {});
                arm(m, 1, p.main, p.light, { x: 0.41, y: 0.72, hy: 0.52, hz: 0.18 });
                arm(m, -1, p.main, p.light, { x: 0.41, y: 0.72, hx: 0.44, hy: 0.56, hz: 0.22 });
                m.cyl('#ffffff', 0.11, 0.3, -0.45, 0.62, 0.38, { rx: Math.PI / 2 });
                m.cyl(p.dark, 0.17, 0.12, -0.45, 0.62, 0.58, { rx: -Math.PI / 2, top: 0.1 });
                m.cyl(p.glow, 0.12, 0.04, -0.45, 0.62, 0.64, { rx: Math.PI / 2, glow: 1 });
                m.box(p.pop, 0.05, 0.05, 0.16, -0.45, 0.76, 0.38, { r: 0.015, s: 1 }); m.box(p.pop, 0.16, 0.05, 0.05, -0.45, 0.76, 0.38, { r: 0.015, s: 1 });
            }
        },

        router: {
            paints: [
                { main: '#f4f7ff', dark: '#9aa8c7', light: '#ffffff', pop: '#ff5d8f', glow: '#46f08e' },
                { main: '#39415f', dark: '#1f2540', light: '#6c789f', pop: '#ffb52e', glow: '#ffdb4d' },
                { main: '#ffb3d1', dark: '#cf6b99', light: '#ffe6f0', pop: '#5b7cfa', glow: '#6ff0ff' }
            ],
            bones: { head: [0, 0.8, 0], ext1: [0, 1.08, -0.2], armL: [0.33, 0.62, 0], armR: [-0.33, 0.62, 0] },
            make(m, p) {
                m.on('body');
                m.box(p.dark, 0.46, 0.42, 0.36, 0, 0.58, 0, { r: 0.12, s: 3 });
                m.box(INK, 0.26, 0.2, 0.06, 0, 0.58, 0.17, { r: 0.04 });
                for (const x of [-0.07, 0, 0.07]) m.box(p.glow, 0.035, 0.1, 0.03, x, 0.58, 0.2, { r: 0.01, glow: 1, s: 1 });
                m.cyl(INK, 0.12, 0.12, 0, 0.8, 0);
                m.on('head');
                m.ball(p.main, 0.52, 0, 1.02, 0, { sx: 1.1, sy: 0.46, sz: 0.82, seg: 28 });
                m.tor(p.dark, 0.52, 0.03, 0, 0.99, 0, { rx: Math.PI / 2, sx: 1.1, sy: 0.82, seg: 36, tube: 6 });
                m.ball(INK, 0.32, 0, 1.08, 0.2, { sx: 1.15, sy: 0.5, sz: 0.78, rx: -0.2, seg: 22 });
                eyes(m, { y: 1.13, z: 0.42, gap: 0.13, r: 0.06, tilt: -0.55 });
                [-0.3, -0.15, 0, 0.15, 0.3].forEach((a, i) => m.box(i % 2 ? p.pop : p.glow, 0.05, 0.035, 0.03, Math.sin(a * 1.6) * 0.56, 0.915, Math.cos(a * 1.6) * 0.41, { ry: a * 1.6, r: 0.01, glow: 1, s: 1 }));
                m.on('ext1');
                for (const [x, a] of [[-0.34, 0.22], [0, 0], [0.34, -0.22]]) {
                    m.cyl(p.dark, 0.06, 0.07, x, 1.17, -0.24, { seg: 12 });
                    m.cyl(INK, 0.04, 0.5, x - a * 0.28, 1.42, -0.27, { rz: a, rx: -0.12, top: 0.03, seg: 10 });
                    m.ball(p.pop, 0.06, x - a * 0.58, 1.68, -0.3, { glow: 0.9, seg: 12 });
                }
                legs(m, p.dark, { sole: p.pop });
                for (const s of [1, -1]) {
                    arm(m, s, p.dark, p.main, { x: 0.33, y: 0.66, hx: 0.42, hy: 0.52, hz: 0.22, r: 0.085 });
                    m.box(INK, 0.12, 0.14, 0.3, s * 0.42, 0.59, 0.34, { r: 0.04 });
                    m.box(p.pop, 0.13, 0.045, 0.2, s * 0.42, 0.67, 0.34, { r: 0.02, s: 1 });
                    m.cyl(METAL, 0.04, 0.2, s * 0.42, 0.61, 0.56, { rx: Math.PI / 2, seg: 12 }); m.cyl(p.glow, 0.027, 0.21, s * 0.42, 0.61, 0.56, { rx: Math.PI / 2, seg: 8, glow: 1 });
                }
            }
        },

        proxy: {
            paints: [
                { main: '#e0a868', dark: '#8f5f35', light: '#ffe0b3', pop: '#ffcf1f', glow: '#7df3ff' },
                { main: '#7fb4d9', dark: '#3f6f96', light: '#d9efff', pop: '#ff7a2f', glow: '#ffe45c' },
                { main: '#b08cf0', dark: '#6b45b5', light: '#e7d9ff', pop: '#4fe0a0', glow: '#ff9df5' }
            ],
            bones: { head: [0, 0.94, 0], ext1: [0, 0.8, -0.32] },
            make(m, p) {
                m.on('body');
                m.box(p.main, 0.68, 0.62, 0.52, 0, 0.67, 0, { r: 0.16, s: 3 });
                m.box(p.dark, 0.72, 0.11, 0.56, 0, 0.47, 0, { r: 0.04 }); m.box(p.pop, 0.14, 0.1, 0.05, 0, 0.47, 0.285, { r: 0.02, s: 1 });
                for (const s of [1, -1]) { m.box(p.dark, 0.09, 0.44, 0.04, s * 0.19, 0.72, 0.262, { r: 0.015, s: 1 }); m.box(p.pop, 0.2, 0.13, 0.06, s * 0.31, 0.47, 0.24, { r: 0.03, s: 1 }); }
                m.box(p.light, 0.26, 0.2, 0.05, 0, 0.68, 0.262, { r: 0.04 });
                m.on('head');
                m.box(p.light, 0.54, 0.4, 0.46, 0, 1.13, 0.02, { r: 0.15, s: 3 });
                m.box(INK, 0.52, 0.17, 0.1, 0, 1.1, 0.23, { r: 0.06, rx: -0.3 });
                for (const s of [1, -1]) { m.tor(METAL, 0.1, 0.03, s * 0.125, 1.11, 0.3, { rx: -0.35, seg: 20 }); m.ball(p.glow, 0.08, s * 0.125, 1.11, 0.29, { sz: 0.4, rx: -0.35, glow: 1, seg: 14 }); }
                m.ball(p.pop, 0.33, 0, 1.31, -0.06, { sy: 0.74, seg: 24, rx: -0.2 });
                m.cyl(p.pop, 0.365, 0.05, 0, 1.3, -0.05, { b: 0.022, seg: 26, rx: -0.2 });
                m.box(p.pop, 0.1, 0.11, 0.5, 0, 1.53, -0.09, { r: 0.045, rx: -0.2 }); m.cyl('#ffffff', 0.08, 0.06, 0, 1.44, 0.2, { rx: 1.0, glow: 0.9, seg: 14 });
                m.on('ext1');
                m.box(STEEL, 0.5, 0.52, 0.27, 0, 0.8, -0.38, { r: 0.07 });
                for (const y of [0.66, 0.8, 0.94]) m.box(y === 0.8 ? INK : p.pop, 0.52, 0.09, 0.06, 0, y, -0.5, { r: 0.02, s: 1 });
                m.cyl(METAL, 0.05, 0.42, 0.16, 1.12, -0.38, { seg: 12, rz: 0.25 }); m.cyl(INK, 0.075, 0.1, 0.105, 1.33, -0.38, { seg: 12, rz: 0.25 });
                legs(m, p.dark, { w: 0.23, l: 0.32, sole: '#3b2a1c' });
                arm(m, 1, p.main, p.dark, { x: 0.41, y: 0.76, hy: 0.54, hz: 0.18, r: 0.12 });
                arm(m, -1, p.main, p.dark, { x: 0.41, y: 0.76, hx: 0.45, hy: 0.58, hz: 0.2, r: 0.12 });
                m.cyl(STEEL, 0.13, 0.42, -0.46, 0.65, 0.36, { rx: Math.PI / 2 }); m.cyl(p.pop, 0.145, 0.07, -0.46, 0.65, 0.3, { rx: Math.PI / 2 });
                m.cyl(METAL, 0.16, 0.1, -0.46, 0.65, 0.58, { rx: Math.PI / 2 }); m.cyl(p.glow, 0.1, 0.03, -0.46, 0.65, 0.63, { rx: Math.PI / 2, glow: 1 });
            }
        },

        glitch: {
            paints: [
                { main: '#17e3c8', dark: '#22305a', light: '#a5fff3', pop: '#ff3f86', glow: '#ff5fa0' },
                { main: '#ff4f5e', dark: '#33203f', light: '#ffc2c6', pop: '#ffe14d', glow: '#fff27a' },
                { main: '#c7ff4a', dark: '#2a3b2b', light: '#f1ffc9', pop: '#8d5bff', glow: '#c69bff' }
            ],
            bones: { head: [0, 0.96, 0], ext1: [0, 0.6, 0], ext2: [0, 0.8, 0], armL: [0.36, 0.76, 0], armR: [-0.36, 0.76, 0] },
            make(m, p) {
                m.on('body');
                m.box(INK, 0.3, 0.56, 0.24, 0, 0.68, 0, { r: 0.06 });
                m.box(p.dark, 0.54, 0.12, 0.42, -0.03, 0.46, 0, { r: 0.045 });
                m.box(p.dark, 0.6, 0.12, 0.44, -0.02, 0.76, 0, { r: 0.045 });
                m.on('ext1'); m.box(p.main, 0.56, 0.12, 0.43, 0.05, 0.61, 0, { r: 0.045 }); m.box(p.pop, 0.1, 0.05, 0.03, 0.18, 0.61, 0.215, { r: 0.01, glow: 1, s: 1 });
                m.on('ext2'); m.box(p.main, 0.62, 0.13, 0.45, 0.04, 0.91, 0, { r: 0.045 }); m.box(p.light, 0.16, 0.05, 0.03, -0.12, 0.91, 0.225, { r: 0.01, glow: 0.8, s: 1 });
                m.on('head');
                m.cyl(p.dark, 0.4, 0.5, 0, 1.24, -0.03, { seg: 4, top: 0.1, ry: Math.PI / 4, b: 0.05, crease: 0.4 });
                m.cyl(p.main, 0.415, 0.11, 0.03, 1.08, -0.03, { seg: 4, ry: Math.PI / 4, top: 0.36, b: 0.03, crease: 0.4 });
                m.box(p.main, 0.2, 0.1, 0.05, 0.05, 1.42, 0.06, { r: 0.02, rx: -0.7, s: 1 });
                m.box(INK, 0.42, 0.17, 0.12, 0, 1.17, 0.215, { r: 0.05, rx: -0.42 });
                eyes(m, { y: 1.18, z: 0.285, gap: 0.1, r: 0.055, kind: 'angry', color: p.glow, tilt: -0.42 });
                m.slab(p.pop, [[-0.16, 0], [0.16, 0], [0.06, -0.46], [-0.02, -0.38], [-0.12, -0.5]], 0.04, 0.02, 0.98, -0.27, { rx: 0.35 });
                legs(m, p.dark, { w: 0.17, l: 0.3, sole: p.main });
                for (const s of [1, -1]) {
                    arm(m, s, p.dark, p.main, { x: 0.36, y: 0.8, hx: 0.45, hy: 0.58, hz: 0.18, r: 0.09 });
                    m.box(INK, 0.09, 0.1, 0.14, s * 0.46, 0.6, 0.25, { r: 0.03 });
                    m.slab(p.light, [[-0.06, 0], [0.06, 0], [0.075, 0.42], [0, 0.66], [-0.05, 0.42]], 0.045, s * 0.47, 0.62, 0.3, { rx: Math.PI / 2 - 0.12, ry: s * 0.12, glow: 0.75 });
                    m.box(p.pop, 0.16, 0.05, 0.05, s * 0.46, 0.62, 0.32, { r: 0.015, s: 1 });
                }
            }
        },

        volt: {
            paints: [
                { main: '#303a63', dark: '#1c2342', light: '#c98a4b', pop: '#ffab3d', glow: '#c8ff3d' },
                { main: '#f2f4fa', dark: '#a8b3c9', light: '#4c8dff', pop: '#2f6bff', glow: '#6ff0ff' },
                { main: '#7a2f4f', dark: '#471a30', light: '#ffd166', pop: '#ffd166', glow: '#ff7ad9' }
            ],
            bones: { head: [0, 0.96, 0], ext1: [0, 1.2, 0] },
            make(m, p) {
                m.on('body');
                m.cyl(p.main, 0.4, 0.58, 0, 0.66, 0, { b: 0.06, seg: 28 });
                [0.5, 0.64, 0.78].forEach(y => { for (const a of [-0.3, 0, 0.3]) m.box(p.glow, 0.115, 0.075, 0.04, Math.sin(a) * 0.4, y, Math.cos(a) * 0.4, { ry: a, r: 0.02, glow: 1, s: 1 }); });
                m.slab(p.pop, [[0.02, 0.2], [-0.12, -0.03], [-0.02, -0.03], [-0.05, -0.2], [0.12, 0.05], [0.01, 0.05], [0.07, 0.2]], 0.05, 0, 0.68, -0.4, { glow: 0.4 });
                m.on('head');
                m.cyl(p.pop, 0.41, 0.34, 0, 1.12, 0, { b: 0.09, seg: 28 });
                m.tor(p.dark, 0.4, 0.028, 0, 0.955, 0, { rx: Math.PI / 2, seg: 30 });
                m.box(INK, 0.52, 0.22, 0.16, 0, 1.14, 0.31, { r: 0.08, s: 3, rx: -0.3 });
                eyes(m, { y: 1.16, z: 0.405, gap: 0.12, r: 0.062, color: p.glow, tilt: -0.3 });
                m.on('ext1');
                m.cyl(METAL, 0.17, 0.13, 0, 1.33, 0, { b: 0.035 });
                m.box(p.glow, 0.2, 0.035, 0.06, 0, 1.4, 0, { r: 0.012, glow: 1, s: 1 }); m.box(p.glow, 0.06, 0.035, 0.2, 0, 1.4, 0, { r: 0.012, glow: 1, s: 1 });
                legs(m, p.pop, { sole: INK });
                for (const s of [1, -1]) {
                    arm(m, s, p.pop, METAL, { x: 0.43, y: 0.78, hx: 0.5, hy: 0.6, hz: 0.24, hand: 0.05 });
                    [0.29, 0.36, 0.43].forEach((z, i) => m.tor(p.pop, 0.1 - i * 0.014, 0.024, s * 0.5, 0.6 + i * 0.006, z, { seg: 16, tube: 6 }));
                    m.ball(METAL, 0.1, s * 0.5, 0.63, 0.55, { seg: 16 }); m.ball(p.glow, 0.05, s * 0.5, 0.63, 0.64, { glow: 1, seg: 10 });
                }
            }
        },

        breeze: {
            paints: [
                { main: '#58c4ff', dark: '#2476bd', light: '#e4f7ff', pop: '#ff6b5e', glow: '#c9fbff' },
                { main: '#ff9d5c', dark: '#c95a1f', light: '#fff0df', pop: '#3a7bff', glow: '#fff3a0' },
                { main: '#8ce06f', dark: '#46952f', light: '#f0ffe6', pop: '#b04dff', glow: '#eaff8a' }
            ],
            bones: { head: [0, 0.76, 0], ext1: [0, 1.08, 0.05], ext2: [0.12, 0.78, -0.16], armL: [0.3, 0.62, 0], armR: [-0.3, 0.62, 0] },
            make(m, p) {
                m.on('body');
                m.box(p.dark, 0.46, 0.42, 0.36, 0, 0.56, 0, { r: 0.13, s: 3 });
                m.box(p.light, 0.24, 0.18, 0.05, 0, 0.54, 0.17, { r: 0.05 });
                m.tor(p.pop, 0.19, 0.075, 0, 0.775, 0, { rx: Math.PI / 2, seg: 22 });
                m.on('ext2'); m.slab(p.pop, [[-0.08, 0], [0.08, 0], [0.12, -0.44], [0.02, -0.38], [-0.07, -0.46]], 0.05, 0.12, 0.8, -0.2, { rx: 0.5 });
                m.on('head');
                const q = 0.49, k = 0.41;
                m.slab(p.main, [[-k, -q], [k, -q], [q, -k], [q, k], [k, q], [-k, q], [-q, k], [-q, -k]], 0.26, 0, 1.12, 0.02, { hole: 0.4, b: 0.03, crease: 0.5 });
                m.tor(p.light, 0.415, 0.028, 0, 1.12, 0.15, { seg: 34, tube: 6 });
                for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { m.cyl(METAL, 0.055, 0.3, x * 0.395, 1.12 + y * 0.395, 0.02, { rx: Math.PI / 2, seg: 12 }); m.box(INK, 0.07, 0.018, 0.02, x * 0.395, 1.12 + y * 0.395, 0.172, { rz: 0.78, r: 0.005, s: 1 }); }
                m.cyl(p.dark, 0.4, 0.04, 0, 1.12, -0.07, { rx: Math.PI / 2, seg: 28 });
                for (const a of [0, 1.05, 2.1]) m.box(INK, 0.76, 0.035, 0.03, 0, 1.12, -0.1, { rz: a, r: 0.01, s: 1 });
                m.cyl(p.pop, 0.1, 0.06, 0, 1.12, -0.11, { rx: Math.PI / 2, seg: 16 });
                m.ball(INK, 0.19, 0, 1.12, 0.1, { sz: 0.6, seg: 20 });
                eyes(m, { y: 1.135, z: 0.205, gap: 0.07, r: 0.045, tilt: -0.15, color: p.glow });
                m.on('ext1');
                for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.box(p.light, 0.17, 0.27, 0.03, Math.sin(a) * 0.23, 1.12 + Math.cos(a) * 0.23, 0.04, { rz: -a, ry: 0.35, r: 0.012, s: 1 }); }
                legs(m, p.main, {});
                arm(m, 1, p.main, p.light, { x: 0.3, y: 0.66, hx: 0.46, hy: 0.6, hz: 0.14, r: 0.085 });
                arm(m, -1, p.main, p.light, { x: 0.3, y: 0.66, hx: 0.46, hy: 0.6, hz: 0.14, r: 0.085 });
            }
        },

        popup: {
            paints: [
                { main: '#5570ff', dark: '#2f3fb5', light: '#ffffff', pop: '#ff5f8f', glow: '#ffd84d' },
                { main: '#20c4a5', dark: '#0f7d69', light: '#fbfff4', pop: '#ff8c42', glow: '#ff6f91' },
                { main: '#2b2f45', dark: '#171a2b', light: '#d8dcf5', pop: '#a56bff', glow: '#7dffb2' }
            ],
            bones: { head: [0, 0.8, 0], ext1: [0.42, 1.3, -0.16], armL: [0.28, 0.62, 0], armR: [-0.28, 0.62, 0] },
            make(m, p) {
                m.on('body');
                m.box(p.dark, 0.42, 0.42, 0.34, 0, 0.56, 0, { r: 0.12, s: 3 });
                m.box(p.main, 0.2, 0.16, 0.05, 0, 0.57, 0.16, { r: 0.04 }); m.box(p.glow, 0.12, 0.03, 0.03, 0, 0.57, 0.19, { glow: 1, r: 0.01, s: 1 });
                m.on('head');
                const lean = -0.2, at = (y, z) => [1.16 + (y * Math.cos(lean)) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean)];
                const put = (kind, c, w, h, d, x, y, z, o = {}) => { const [Y, Z] = at(y, z); return kind === 'ball' ? m.ball(c, w, x, Y, Z, { rx: lean, ...o }) : m.box(c, w, h, d, x, Y, Z, { rx: lean, ...o }); };
                put('box', p.light, 1, 0.78, 0.13, 0, 0, 0, { r: 0.06, s: 3 });
                put('box', p.main, 1.02, 0.19, 0.155, 0, 0.3, 0, { r: 0.06, s: 3 });
                ['#ff5f8f', '#ffd84d', '#4be38a'].forEach((c, i) => put('ball', c, 0.04, 0, 0, -0.4 + i * 0.115, 0.3, 0.08, { sz: 0.5, seg: 12, glow: 0.3 }));
                put('box', p.pop, 0.14, 0.12, 0.04, 0.4, 0.3, 0.075, { r: 0.03, s: 1 });
                for (const a of [0.78, -0.78]) put('box', '#ffffff', 0.1, 0.024, 0.03, 0.4, 0.3, 0.095, { rz: a, r: 0.008, s: 1 });
                for (const s of [1, -1]) { put('ball', INK, 0.085, 0, 0, s * 0.18, -0.02, 0.065, { sy: 1.35, sz: 0.35 }); put('ball', '#ffffff', 0.027, 0, 0, s * 0.18 + 0.028, 0.03, 0.095, { sz: 0.4, seg: 8, glow: 1 }); put('ball', p.pop, 0.055, 0, 0, s * 0.33, -0.15, 0.062, { sy: 0.6, sz: 0.3 }); }
                { const [Y, Z] = at(-0.15, 0.068); m.tor(INK, 0.075, 0.018, 0, Y, Z, { rx: lean, rz: Math.PI, arc: Math.PI, tube: 6, seg: 12 }); }
                put('box', p.main, 0.84, 0.44, 0.05, 0, -0.09, -0.055, { r: 0.03 });
                put('box', p.dark, 0.6, 0.09, 0.03, 0, -0.08, -0.085, { r: 0.03, s: 1 }); put('box', p.glow, 0.34, 0.06, 0.03, 0.11, -0.08, -0.095, { r: 0.02, glow: 1, s: 1 });
                m.on('ext1');
                m.box(p.light, 0.46, 0.34, 0.07, 0.48, 1.5, -0.17, { r: 0.035, rx: lean, rz: -0.14 }); m.box(p.pop, 0.47, 0.09, 0.085, 0.462, 1.62, -0.19, { r: 0.03, rx: lean, rz: -0.14 });
                m.box(p.dark, 0.26, 0.03, 0.02, 0.48, 1.49, -0.13, { rx: lean, rz: -0.14, r: 0.008, s: 1 }); m.box(p.dark, 0.18, 0.03, 0.02, 0.44, 1.42, -0.117, { rx: lean, rz: -0.14, r: 0.008, s: 1 });
                legs(m, p.main, { sole: p.pop });
                arm(m, 1, p.main, '#ffffff', { x: 0.28, y: 0.66, hx: 0.42, hy: 0.5, hz: 0.18, r: 0.08 });
                arm(m, -1, p.main, '#ffffff', { x: 0.28, y: 0.66, hx: 0.42, hy: 0.54, hz: 0.22, r: 0.08 });
                m.cyl(p.pop, 0.07, 0.16, -0.43, 0.6, 0.32, { rx: Math.PI / 2, seg: 14 }); m.cyl('#ffffff', 0.18, 0.28, -0.43, 0.6, 0.52, { rx: -Math.PI / 2, top: 0.07, seg: 20 }); m.cyl(p.pop, 0.19, 0.05, -0.43, 0.6, 0.66, { rx: Math.PI / 2, seg: 20 }); m.cyl(INK, 0.13, 0.055, -0.43, 0.6, 0.665, { rx: Math.PI / 2, seg: 18 });
            }
        },

        fork: {
            paints: [
                { main: '#ff62d2', dark: '#6b2fb0', light: '#ffe0f7', pop: '#5bffb4', glow: '#7affc8' },
                { main: '#ff8a3c', dark: '#24559c', light: '#ffe8d2', pop: '#6ff0ff', glow: '#8ff7ff' },
                { main: '#e8ecf7', dark: '#30364f', light: '#ffffff', pop: '#ff4f6d', glow: '#ff7088' }
            ],
            bones: { head: [0, 0.96, 0], ext1: [0, 1.36, 0] },
            make(m, p) {
                m.on('body');
                m.box(p.glow, 0.08, 0.56, 0.42, 0, 0.68, 0, { r: 0.02, glow: 0.9, s: 1 });
                m.box(p.main, 0.32, 0.62, 0.48, 0.19, 0.68, 0, { r: 0.12, s: 3 }); m.box(p.dark, 0.32, 0.62, 0.48, -0.19, 0.68, 0, { r: 0.12, s: 3 });
                m.cyl(p.dark, 0.07, 0.05, 0.19, 0.74, 0.235, { rx: Math.PI / 2, seg: 14 }); m.cyl(p.main, 0.07, 0.05, -0.19, 0.74, 0.235, { rx: Math.PI / 2, seg: 14 });
                m.box(INK, 0.4, 0.22, 0.1, 0, 0.72, -0.24, { r: 0.04 }); for (const s of [1, -1]) m.box(p.glow, 0.1, 0.1, 0.04, s * 0.09, 0.72, -0.29, { glow: 1, r: 0.02, s: 1 });
                m.on('head');
                m.box(p.glow, 0.07, 0.34, 0.4, 0, 1.16, 0, { r: 0.02, glow: 0.9, s: 1 });
                m.box(p.dark, 0.3, 0.4, 0.46, 0.175, 1.16, 0, { r: 0.13, s: 3 }); m.box(p.main, 0.3, 0.4, 0.46, -0.175, 1.16, 0, { r: 0.13, s: 3 });
                m.box(INK, 0.5, 0.2, 0.1, 0, 1.18, 0.22, { r: 0.07, rx: -0.28 });
                m.ball(p.pop, 0.065, 0.12, 1.19, 0.285, { rx: -0.28, sy: 1.3, sz: 0.4, glow: 1, seg: 14 }); m.box(p.pop, 0.13, 0.05, 0.04, -0.12, 1.19, 0.285, { rx: -0.28, r: 0.015, glow: 1, s: 1 });     // a wink
                m.on('ext1');
                m.ball(p.light, 0.075, 0, 1.42, -0.02); m.rod(p.light, 0.03, [0, 1.42, -0.02], [0, 1.56, -0.02]);
                for (const s of [1, -1]) { m.rod(p.light, 0.03, [0, 1.56, -0.02], [s * 0.17, 1.68, -0.02]); m.ball(s > 0 ? p.main : p.pop, 0.085, s * 0.19, 1.72, -0.02, { glow: 0.4 }); }
                legs(m, p.light, {});
                arm(m, 1, p.main, p.light, { x: 0.4, y: 0.78, hy: 0.54, hz: 0.18 });
                arm(m, -1, p.dark, p.light, { x: 0.4, y: 0.78, hx: 0.46, hy: 0.58, hz: 0.24 });
                m.rod(INK, 0.04, [-0.46, 0.6, -0.1], [-0.46, 0.62, 0.56]); m.box(METAL, 0.34, 0.07, 0.07, -0.46, 0.62, 0.56, { r: 0.025 });
                for (const x of [-0.14, 0, 0.14]) { m.rod(METAL, 0.032, [-0.46 + x, 0.62, 0.56], [-0.46 + x, 0.62, 0.78]); m.cone(p.pop, 0.045, 0.14, -0.46 + x, 0.62, 0.85, { rx: Math.PI / 2, glow: 1, seg: 10 }); }
            }
        }
    };

    // Black and gold, for whoever takes a robot to the highest level
    Object.values(ROBOTS).forEach(r => r.paints.push({ main: '#2b2f4d', dark: '#171a30', light: '#ffd75a', pop: '#ffc21f', glow: '#fff0a8' }));
    const cache = new Map();
    // A robot that can be animated: { group, bones, mat, line }. Shapes are built once and shared
    const robot = (id, paint = 0) => {
        const def = ROBOTS[id], bones = { ...BONES, ...def.bones }, key = `${id}/${paint}`;
        let geo = cache.get(key);
        if (!geo) { const m = new Shape(bones); def.make(m, def.paints[paint] || def.paints[0]); geo = m.geometry(); cache.set(key, geo); }
        return rig(geo, bones, { armL: 'body', armR: 'body', head: 'body', ext1: def.ext1 || (['ping', 'router', 'firewall', 'popup', 'breeze', 'volt', 'fork'].includes(id) ? 'head' : 'body'), ext2: 'body' });
    };
    const rig = (geo, places, parents, width) => {
        const bones = {}, list = [], group = new T.Group(), root = new T.Bone();
        for (const name in places) { const b = new T.Bone(); b.name = name; bones[name] = b; list.push(b); b.userData.at = places[name]; }
        for (const name in places) {
            const up = parents[name] && bones[parents[name]], at = places[name], from = up ? places[parents[name]] : [0, 0, 0];
            bones[name].position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
            bones[name].userData.rest = bones[name].position.clone();
            (up || root).add(bones[name]);
        }
        group.add(root);
        const mat = toon(), line = outline(width);
        const mesh = new T.SkinnedMesh(geo, mat), edge = new T.SkinnedMesh(geo, line), skeleton = new T.Skeleton(list);
        root.updateMatrixWorld(true);
        skeleton.calculateInverses();
        for (const q of [mesh, edge]) { q.bind(skeleton, new T.Matrix4()); q.frustumCulled = false; group.add(q); }
        mesh.castShadow = true;
        return { group, root, bones, mesh, edge, mat, line, skeleton, free() { mat.dispose(); line.dispose(); skeleton.dispose(); } };
    };

    // ---------- things in the arena ----------
    const PROPS = {
        ball(m) {                               // the ball for Core Ball: a power core
            m.ball('#f7fbff', 0.3, 0, 0, 0, { seg: 26 });
            for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
                const rx = z ? z * Math.PI / 2 : y < 0 ? Math.PI : 0, rz = x ? -x * Math.PI / 2 : 0;
                m.cyl('#1fb6c9', 0.13, 0.05, x * 0.285, y * 0.285, z * 0.285, { rx, rz, seg: 6, crease: 0.4 }); m.cyl('#9dfcff', 0.07, 0.06, x * 0.287, y * 0.287, z * 0.287, { rx, rz, seg: 6, glow: 1, crease: 0.4 });
            }
        },
        one(m) { m.slab('#ffc928', [[-0.05, 0.24], [0.08, 0.24], [0.08, -0.14], [0.16, -0.14], [0.16, -0.25], [-0.16, -0.25], [-0.16, -0.14], [-0.05, -0.14], [-0.05, 0.1], [-0.14, 0.05], [-0.14, 0.17]], 0.15, 0, 0, 0, { glow: 0.3, b: 0.025 }); },
        zero(m) { m.tor('#ffc928', 0.135, 0.062, 0, 0, 0, { sy: 1.42, sz: 1.25, glow: 0.3, seg: 26, tube: 10 }); },
        chip(m) {                               // makes a robot stronger in Last one standing
            m.box('#ffb52e', 0.36, 0.1, 0.36, 0, 0, 0, { r: 0.03, glow: 0.15 }); m.box(INK, 0.24, 0.05, 0.24, 0, 0.05, 0, { r: 0.02 }); m.box('#fff2a8', 0.12, 0.03, 0.12, 0, 0.08, 0, { r: 0.01, glow: 1, s: 1 });
            for (const x of [-0.11, 0, 0.11]) for (const s of [1, -1]) { m.box(METAL, 0.05, 0.05, 0.1, x, -0.02, s * 0.2, { r: 0.01, s: 1 }); m.box(METAL, 0.1, 0.05, 0.05, s * 0.2, -0.02, x, { r: 0.01, s: 1 }); }
        },
        crate(m) {
            m.box('#ffb92e', 0.86, 0.78, 0.86, 0, 0.4, 0, { r: 0.09, s: 2 });
            for (const s of [1, -1]) { m.box('#c97a10', 0.9, 0.12, 0.9, 0, 0.4 + s * 0.3, 0, { r: 0.04 }); }
            m.box(INK, 0.4, 0.05, 0.4, 0, 0.8, 0, { r: 0.02 }); m.slab('#ffe680', [[0.02, 0.15], [-0.09, -0.02], [-0.015, -0.02], [-0.04, -0.15], [0.09, 0.04], [0.01, 0.04], [0.05, 0.15]], 0.03, 0, 0.835, 0, { rx: -Math.PI / 2, glow: 1, b: 0.006 });
            for (const [x, z, y] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) { m.box('#ffe680', 0.34, 0.2, 0.03, x * 0.435, 0.4, z * 0.435, { ry: y, r: 0.03, s: 1 }); m.box('#c97a10', 0.2, 0.04, 0.03, x * 0.45, 0.4, z * 0.45, { ry: y, r: 0.01, s: 1 }); }
        },
        window(m) {                             // Popup's shots and walls. 1 wide, standing on the ground
            m.box('#ffffff', 0.96, 0.9, 0.16, 0, 0.5, 0, { r: 0.05 }); m.box('#5570ff', 0.98, 0.22, 0.19, 0, 0.86, 0, { r: 0.05 });
            ['#ff5f8f', '#ffd84d', '#4be38a'].forEach((c, i) => { for (const s of [1, -1]) m.ball(c, 0.045, s * (-0.38 + i * 0.12), 0.86, s * 0.095, { sz: 0.5, seg: 10, glow: 0.3 }); });
            for (const s of [1, -1]) { m.box('#ff5f8f', 0.34, 0.16, 0.03, 0, 0.28, s * 0.085, { r: 0.04, s: 1 }); m.box(INK, 0.09, 0.26, 0.03, 0, 0.6, s * 0.085, { r: 0.03, s: 1 }); m.box(INK, 0.09, 0.07, 0.03, 0, 0.42, s * 0.085, { r: 0.02, s: 1 }); }
        },
        station(m) {                            // Patch's repair station
            m.cyl('#e9fff2', 0.44, 0.12, 0, 0.06, 0, { b: 0.04, seg: 26 }); m.tor('#2fbf71', 0.42, 0.045, 0, 0.12, 0, { rx: Math.PI / 2, seg: 30 }); m.cyl('#a8ffcf', 0.28, 0.05, 0, 0.13, 0, { glow: 0.9, seg: 24 });
        },
        plus(m) { m.box('#ffffff', 0.42, 0.15, 0.15, 0, 0, 0, { r: 0.04, glow: 0.5 }); m.box('#ffffff', 0.15, 0.42, 0.15, 0, 0, 0, { r: 0.04, glow: 0.5 }); },
        port(m) {                               // where bits come out in Data Grab
            m.cyl('#39426b', 0.62, 0.16, 0, 0.08, 0, { b: 0.05, seg: 8, crease: 0.4 }); m.cyl('#ffc928', 0.5, 0.06, 0, 0.17, 0, { seg: 8, crease: 0.4, glow: 0.2 }); m.cyl(INK, 0.38, 0.07, 0, 0.18, 0, { seg: 24 }); m.tor('#fff0a0', 0.38, 0.03, 0, 0.21, 0, { rx: Math.PI / 2, glow: 1, seg: 28 });
        },
        mine(m) {                               // Proxy's trap
            m.cyl(INK, 0.3, 0.07, 0, 0.035, 0, { b: 0.03, seg: 20 }); m.cyl('#e0a868', 0.23, 0.08, 0, 0.085, 0, { b: 0.03, seg: 18 }); m.tor('#ffcf1f', 0.21, 0.028, 0, 0.12, 0, { rx: Math.PI / 2, seg: 22 });
            for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; m.box(METAL, 0.08, 0.05, 0.1, Math.sin(a) * 0.31, 0.04, Math.cos(a) * 0.31, { ry: a, r: 0.015, s: 1 }); }
            m.ball('#ff5a3d', 0.075, 0, 0.14, 0, { sy: 0.8, glow: 1, seg: 12 });
        },
        bomb(m) { m.ball(INK, 0.2, 0, 0, 0, { seg: 18 }); m.tor('#ffcc33', 0.195, 0.028, 0, 0, 0, { rx: Math.PI / 2, glow: 0.6, seg: 22 }); m.cyl(METAL, 0.06, 0.08, 0, 0.21, 0, { seg: 10 }); m.ball('#ff5a3d', 0.055, 0, 0.29, 0, { glow: 1, seg: 10 }); }
    };
    const prop = (name) => {
        const key = `prop/${name}`;
        if (!cache.has(key)) { const m = new Shape(), [kind, type, pose] = name.split('/'); if (kind === 'mal') ArenaMalware.shape(m, type, Number(pose)); else PROPS[name](m); cache.set(key, m.geometry()); }
        return cache.get(key);
    };

    // Proxy's turret: the head turns on its base. Side colour: 0 yours, 1 theirs
    const sentry = (color) => {
        const places = { body: [0, 0, 0], head: [0, 0.5, 0] }, key = `sentry/${color}`;
        if (!cache.has(key)) {
            const m = new Shape(places);
            m.on('body');
            for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; m.rod(INK, 0.045, [0, 0.36, 0], [Math.sin(a) * 0.36, 0.04, Math.cos(a) * 0.36]); m.ball(STEEL, 0.075, Math.sin(a) * 0.36, 0.05, Math.cos(a) * 0.36, { sy: 0.6, seg: 10 }); }
            m.cyl('#8f5f35', 0.17, 0.16, 0, 0.38, 0, { b: 0.04 });
            m.on('head');
            m.ball(color, 0.27, 0, 0.62, 0, { sy: 0.85, seg: 22 }); m.tor('#ffcf1f', 0.26, 0.03, 0, 0.58, 0, { rx: Math.PI / 2, seg: 24 });
            m.box(INK, 0.24, 0.12, 0.08, 0, 0.7, 0.2, { rx: -0.35, r: 0.035 }); m.ball('#fff27a', 0.05, 0, 0.71, 0.245, { sz: 0.5, glow: 1, seg: 12 });
            for (const s of [1, -1]) { m.cyl(METAL, 0.055, 0.42, s * 0.11, 0.55, 0.36, { rx: Math.PI / 2, seg: 14 }); m.cyl('#fff27a', 0.036, 0.43, s * 0.11, 0.55, 0.362, { rx: Math.PI / 2, seg: 10, glow: 1 }); }
            cache.set(key, m.geometry());
        }
        return rig(cache.get(key), places, {});
    };

    // Server Crash: a tower of servers with lights on every side, and a dish that turns on top
    const server = (color) => {
        const places = { body: [0, 0, 0], top: [0, 2.3, 0] }, key = `server/${color}`;
        if (!cache.has(key)) {
            const m = new Shape(places), roll = [0.3, 0.8, 0.15, 0.55, 0.95, 0.4, 0.7, 0.05, 0.6, 0.25, 0.85, 0.5];
            m.on('body'); m.cyl(INK, 1.2, 0.16, 0, 0.08, 0, { b: 0.05, seg: 8, ry: 0.393, crease: 0.4 }); m.cyl(color, 1.06, 0.12, 0, 0.2, 0, { b: 0.04, seg: 8, ry: 0.393, crease: 0.4, glow: 0.25 });
            for (let i = 0; i < 4; i++) {
                const y = 0.5 + i * 0.47; m.box(i % 2 ? '#4a558c' : '#3a4474', 1.46, 0.43, 1.46, 0, y, 0, { r: 0.07 });
                for (let k = 0; k < 4; k++) {
                    const a = k * Math.PI / 2, at = (x, d) => [Math.cos(a) * x + Math.sin(a) * d, -Math.sin(a) * x + Math.cos(a) * d];
                    const [px, pz] = at(-0.16, 0.735); m.box(INK, 0.92, 0.24, 0.03, px, y, pz, { ry: a, r: 0.02, s: 1 });
                    for (let j = 0; j < 4; j++) { const [x, z] = at(-0.5 + j * 0.22, 0.757); m.box(j % 2 ? '#6d79b8' : '#8c98d6', 0.13, 0.13, 0.02, x, y, z, { ry: a, r: 0.01, s: 1 }); }
                    for (let j = 0; j < 2; j++) { const [x, z] = at(0.44 + j * 0.15, 0.745), n = roll[(i * 5 + k * 3 + j * 7) % 12]; m.ball(n > 0.66 ? '#ffd23f' : n > 0.3 ? color : '#7dff9a', 0.05, x, y, z, { glow: 1, seg: 8 }); }
                }
            }
            for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.box(color, 0.16, 1.98, 0.16, x * 0.71, 1.2, z * 0.71, { r: 0.05 });
            m.box(color, 1.62, 0.16, 1.62, 0, 2.24, 0, { r: 0.06 }); m.box(INK, 1.1, 0.08, 1.1, 0, 2.34, 0, { r: 0.03 });
            m.on('top'); m.cyl(METAL, 0.1, 0.3, 0, 2.5, 0, { seg: 14 }); m.cyl(color, 0.16, 0.34, 0, 2.8, 0.05, { top: 0.44, rx: 1.0, seg: 22, b: 0.03 }); m.rod(METAL, 0.03, [0, 2.8, 0.1], [0, 3.02, 0.42]); m.ball('#ffffff', 0.07, 0, 3.04, 0.45, { glow: 1, seg: 10 });
            cache.set(key, m.geometry());
        }
        return rig(cache.get(key), places, {}, 0.03);
    };

    // Bug Hunt: small bugs, and the giant one. Six legs in two sets of three, like a real insect
    const bug = (boss) => {
        const places = boss
            ? { body: [0, 0.9, 0], head: [0, 0.95, 1.05], shellL: [0.12, 1.5, 0.75], shellR: [-0.12, 1.5, 0.75], legsA: [0, 0.8, 0], legsB: [0, 0.8, 0], jawL: [0.24, 0.72, 1.5], jawR: [-0.24, 0.72, 1.5] }
            : { body: [0, 0.3, 0], head: [0, 0.32, 0.3], legsA: [0, 0.25, 0], legsB: [0, 0.25, 0] };
        const key = `bug/${boss}`;
        if (!cache.has(key)) {
            const m = new Shape(places), S = '#4b2a8c', D = '#2a1852', G = '#7dff6a', E = '#ff4b5c';
            const leg = (s, z, reach, k) => { const h = k * 0.72, mid = [s * (0.72 * k + reach * 0.35), 1.12 * k, z * 1.12], end = [s * (1.1 * k + reach), 0.05, z * 1.5]; m.rod(D, 0.09 * k, [s * 0.5 * k, h, z], mid); m.ball(S, 0.13 * k, ...mid, { seg: 12 }); m.rod(D, 0.085 * k, mid, end, { top: 0.04 * k }); m.ball(G, 0.07 * k, ...end, { glow: 0.8, seg: 8 }); };
            const k = boss ? 1 : 0.3;
            [[1, 0.62], [-1, 0], [1, -0.62]].forEach(([s, z]) => { m.on('legsA'); leg(s, z * k, 0.35 * k, k); m.on('legsB'); leg(-s, z * k, 0.35 * k, k); });
            if (boss) {
                m.on('body');
                m.ball(D, 0.98, 0, 0.86, -0.1, { sx: 1, sy: 0.6, sz: 1.2, seg: 26 }); m.ball('#6a3fc0', 0.6, 0, 1.0, 0.72, { sy: 0.7, sz: 0.7, seg: 20 });
                m.ball(G, 0.5, 0, 1.2, -0.2, { glow: 1, sy: 0.6, sz: 1.5, seg: 16 });                 // its core, seen when the shell opens
                for (const s of [1, -1]) {
                    m.on(s > 0 ? 'shellL' : 'shellR');
                    m.ball(S, 0.86, s * 0.42, 1.06, -0.2, { sx: 0.74, sy: 0.74, sz: 1.32, rz: s * -0.12, seg: 26 });
                    // lines of glowing code, laid on the curve of the shell
                    for (const [x, z, w] of [[0.2, 0.55, 0.12], [0.42, 0.62, 0.2], [0.68, 0.5, 0.12], [0.22, 0.28, 0.24], [0.52, 0.24, 0.16], [0.78, 0.22, 0.14], [0.3, -0.04, 0.14], [0.6, -0.08, 0.26], [0.22, -0.36, 0.2], [0.5, -0.4, 0.12], [0.76, -0.36, 0.16], [0.34, -0.68, 0.24], [0.64, -0.72, 0.14], [0.3, -0.98, 0.14], [0.52, -1.0, 0.16]]) {
                        const u = (x - 0.42) / 0.636, v = (z + 0.2) / 1.135, y = 1.06 + 0.636 * Math.sqrt(Math.max(0.05, 1 - u * u - v * v));
                        m.box(G, w, 0.05, 0.085, s * x, y - s * 0 + 0.006, z, { rz: s * -Math.atan2(u, 1.05), rx: Math.atan2(v * 0.56, 1), r: 0.02, glow: 1, s: 1 });
                    }
                    m.cone('#ffb52e', 0.12, 0.34, s * 0.62, 1.72, 0.5, { rx: 0.4, rz: s * -0.3 }); m.cone('#ffb52e', 0.11, 0.3, s * 0.82, 1.52, -0.9, { rx: -0.5, rz: s * -0.5 });
                }
                m.on('head');
                m.ball(S, 0.52, 0, 0.98, 1.22, { sx: 1.15, sy: 0.82, seg: 24 }); m.box(D, 0.5, 0.1, 0.2, 0, 1.36, 1.3, { r: 0.05 });
                for (const s of [1, -1]) {
                    m.ball(E, 0.27, s * 0.36, 1.17, 1.44, { glow: 0.85, seg: 12, crease: 0.15 });
                    m.tor(INK, 0.265, 0.05, s * 0.345, 1.155, 1.41, { ry: s * 0.45, rx: -0.45, seg: 24 });
                    m.box(D, 0.44, 0.12, 0.16, s * 0.34, 1.43, 1.43, { rz: s * -0.3, rx: 0.2, r: 0.05 });
                    m.rod(INK, 0.03, [s * 0.2, 1.36, 1.35], [s * 0.45, 1.9, 1.75]); m.ball(G, 0.075, s * 0.46, 1.93, 1.77, { glow: 1, seg: 10 });
                    m.on(s > 0 ? 'jawL' : 'jawR'); m.rod('#ffb52e', 0.1, [s * 0.24, 0.72, 1.5], [s * 0.42, 0.62, 1.86], { top: 0.08 }); m.ball('#ffb52e', 0.085, s * 0.42, 0.62, 1.86, { seg: 12 }); m.rod('#ffb52e', 0.08, [s * 0.42, 0.62, 1.86], [s * 0.12, 0.56, 2.12], { top: 0.02 }); m.on('head');
                }
            } else {
                m.on('body'); m.ball(S, 0.3, 0, 0.34, -0.06, { sy: 0.72, sz: 1.15, seg: 18 }); m.box(G, 0.05, 0.04, 0.36, 0, 0.555, -0.08, { r: 0.015, glow: 1, s: 1 }); for (const s of [1, -1]) m.box(G, 0.12, 0.04, 0.05, s * 0.15, 0.53, -0.1, { rz: s * -0.4, r: 0.015, glow: 1, s: 1 });
                m.on('head'); m.ball('#6a3fc0', 0.18, 0, 0.35, 0.3, { seg: 16 }); for (const s of [1, -1]) { m.ball(E, 0.075, s * 0.1, 0.43, 0.42, { glow: 1, seg: 10 }); m.rod(INK, 0.014, [s * 0.06, 0.5, 0.34], [s * 0.15, 0.68, 0.48]); m.ball(G, 0.03, s * 0.15, 0.69, 0.49, { glow: 1, seg: 8 }); }
            }
            cache.set(key, m.geometry());
        }
        return rig(cache.get(key), places, boss ? { head: 'body', shellL: 'body', shellR: 'body', legsA: 'body', legsB: 'body', jawL: 'head', jawR: 'head' } : { head: 'body', legsA: 'body', legsB: 'body' }, boss ? 0.035 : 0.02);
    };

    const clear = () => { cache.forEach(g => g.dispose()); cache.clear(); };

    return { Shape, toon, outline, steps, robot, rig, prop, sentry, server, bug, ROBOTS, INK, METAL, STEEL, clear };
})();
