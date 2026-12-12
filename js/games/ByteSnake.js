/**
 * ByteSnake.js - Arcade snake
 *
 * Four answer tokens (A-D) appear on the board. Steer the snake into the right
 * one to grow longer and faster. A wrong answer, or biting your own tail, costs
 * a life (and your tail). The edges of the board wrap around.
 *
 * Built on ArcadeKit (window, questions, scoring, XP).
 */
const ByteSnake = (() => {
    const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

    const fitGrid = (g, keepSize) => {
        const d = g.data;
        if (!keepSize) {
            const cell = Math.max(22, Math.min(36, Math.floor(Math.min(g.w / 24, g.h / 13))));
            d.cols = Math.max(10, Math.floor(g.w / cell));
            d.rows = Math.max(8, Math.floor(g.h / cell));
        }
        d.cell = Math.floor(Math.min(g.w / d.cols, g.h / d.rows));
        d.ox = Math.floor((g.w - d.cols * d.cell) / 2);
        d.oy = Math.floor((g.h - d.rows * d.cell) / 2);
    };
    const center = (d, c) => ({ x: d.ox + (c.x + 0.5) * d.cell, y: d.oy + (c.y + 0.5) * d.cell });
    const same = (a, b) => a.x === b.x && a.y === b.y;

    const freeCell = (g, avoid) => {
        const d = g.data;
        const head = d.snake[0];
        const [dx, dy] = DIRS[d.dir];
        for (let tries = 0; tries < 400; tries++) {
            const c = { x: Math.floor(Math.random() * d.cols), y: Math.floor(Math.random() * d.rows) };
            const strict = tries < 300;
            if (d.snake.some(s => same(s, c))) continue;
            if (avoid.some(a => Math.max(Math.abs(a.x - c.x), Math.abs(a.y - c.y)) < (strict ? 3 : 2))) continue;
            const dist = Math.abs(head.x - c.x) + Math.abs(head.y - c.y);
            if (dist < (strict ? 5 : 3)) continue;
            // Not straight ahead of the snake, so nothing gets eaten by accident
            const ahead = (dx !== 0 && c.y === head.y && Math.sign(c.x - head.x) === dx) || (dy !== 0 && c.x === head.x && Math.sign(c.y - head.y) === dy);
            if (strict && ahead && dist < 8) continue;
            return c;
        }
        return null;
    };

    const placeTokens = (g) => {
        const d = g.data;
        d.tokens = [];
        const taken = d.bit ? [d.bit] : [];
        for (let i = 0; i < 4; i++) {
            const c = freeCell(g, taken.concat(d.tokens));
            if (c) d.tokens.push({ x: c.x, y: c.y, i, born: g.t });
        }
    };

    const def = {
        key: 'byte-snake',
        id: 'byte-snake-modal',
        title: 'Byte Snake',
        icon: '🐍',
        color: '#34d399',
        tagline: 'Steer into the right answer to grow. Wrong answers bite back.',
        howTo: [
            'Four answers, <b>A to D</b>, appear on the board. Steer your snake into the right one.',
            'A wrong answer, or biting your own tail, <b>costs a life</b>. The edges wrap around.',
            'Gold <b>data bits</b> are bonus points. Right answers make you longer and faster.'
        ],
        keys: 'Arrow keys or W A S D · P to pause',
        touch: 'Swipe on the board, or use the arrow pad',
        pad: [
            { act: 'up', icon: '▲', label: 'Up' },
            { act: 'left', icon: '◀', label: 'Left' },
            { act: 'down', icon: '▼', label: 'Down' },
            { act: 'right', icon: '▶', label: 'Right' }
        ],
        padLayout: 'row4',
        nextDelay: 0.6,
        wrongDelay: 1.5,

        setup(g) {
            g.data = { tokens: [], resolved: [], bit: null, bitTimer: 4, queue: [], dir: 'right', stepT: 0, grow: 0 };
            fitGrid(g, false);
            const d = g.data;
            const y = Math.floor(d.rows / 2);
            const x = Math.floor(d.cols / 2) - 2;
            d.snake = [{ x: x + 3, y }, { x: x + 2, y }, { x: x + 1, y }, { x, y }];
            d.prev = d.snake.map(s => ({ ...s }));
        },

        resize(g) {
            if (g.data && g.data.cols) fitGrid(g, true);
        },

        onQuestion(g, q) {
            const d = g.data;
            if (d.tokens.length && d.tokens[0].q !== q) {
                d.tokens = [];
            }
            if (q) {
                placeTokens(g);
                d.tokens.forEach(t => { t.q = q; });
            }
        },

        input(g, act, down) {
            if (!down || !DIRS[act]) return;
            const d = g.data;
            const last = d.queue.length ? d.queue[d.queue.length - 1] : d.dir;
            const [lx, ly] = DIRS[last];
            const [nx, ny] = DIRS[act];
            if (act === last || (lx + nx === 0 && ly + ny === 0)) return; // no reversing into yourself
            if (d.queue.length < 3) d.queue.push(act);
        },

        idle(g, dt) {
            const d = g.data;
            if (!d.snake) return;
            d.stepT += dt * 5;
            while (d.stepT >= 1) {
                d.stepT -= 1;
                if (Math.random() < 0.2) {
                    const opts = d.dir === 'left' || d.dir === 'right' ? ['up', 'down'] : ['left', 'right'];
                    d.dir = opts[Math.floor(Math.random() * 2)];
                }
                move(g, true);
            }
        },

        update(g, dt) {
            const d = g.data;
            const speed = Math.min(11, 6 + g.correct * 0.3);
            d.stepT += dt * speed;
            while (d.stepT >= 1) {
                d.stepT -= 1;
                move(g, false);
                if (g.ending) break;
            }
            // Bonus bits
            d.bitTimer -= dt;
            if (!d.bit && d.bitTimer <= 0) {
                const c = freeCell(g, d.tokens);
                if (c) d.bit = { ...c, until: g.time + 9 };
                d.bitTimer = 7 + Math.random() * 4;
            }
            if (d.bit && g.time > d.bit.until) d.bit = null;
            d.resolved = d.resolved.filter(r => g.t - r.at < 1);
        },

        draw(g, ctx) {
            const d = g.data;
            if (!d || !d.snake) return;
            const { cell, cols, rows, ox, oy } = d;
            const t = g.t;

            // Board
            const bg = ctx.createLinearGradient(0, 0, 0, g.h);
            bg.addColorStop(0, '#07131a');
            bg.addColorStop(1, '#050913');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, g.w, g.h);
            ctx.fillStyle = 'rgba(52, 211, 153, 0.025)';
            for (let y = 0; y < rows; y++) {
                for (let x = (y % 2); x < cols; x += 2) ctx.fillRect(ox + x * cell, oy + y * cell, cell, cell);
            }
            ctx.fillStyle = 'rgba(110, 231, 183, 0.16)';
            for (let y = 0; y <= rows; y++) {
                for (let x = 0; x <= cols; x++) ctx.fillRect(ox + x * cell - 1, oy + y * cell - 1, 2, 2);
            }
            ctx.save();
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
            ctx.lineWidth = 2;
            g.draw.glow(ctx, '#34d399', 12);
            g.draw.roundRect(ctx, ox - 1, oy - 1, cols * cell + 2, rows * cell + 2, 8);
            ctx.stroke();
            ctx.restore();

            // Bonus bit
            if (d.bit) {
                const p = center(d, d.bit);
                const r = cell * 0.26 * (1 + 0.12 * Math.sin(t * 6));
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(t * 2);
                g.draw.glow(ctx, '#fde68a', 14);
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath();
                ctx.moveTo(0, -r);
                ctx.lineTo(r, 0);
                ctx.lineTo(0, r);
                ctx.lineTo(-r, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }

            // Answer tokens (and the flash of a just-answered question)
            const drawToken = (tk, color, label, alpha, pop) => {
                const p = center(d, tk);
                const r = cell * 0.62 * pop;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.globalAlpha = alpha * (0.35 + 0.25 * Math.sin(t * 4 + tk.i));
                ctx.beginPath();
                ctx.arc(p.x, p.y, r * 1.35, 0, Math.PI * 2);
                ctx.stroke();
                ctx.globalAlpha = alpha;
                const grad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.25, color);
                grad.addColorStop(1, color);
                ctx.fillStyle = grad;
                g.draw.glow(ctx, color, 16);
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                ctx.save();
                ctx.globalAlpha = alpha;
                g.draw.letter(ctx, label, p.x, p.y, r * 1.15, '#0b1020');
                ctx.restore();
            };
            for (const tk of d.tokens) {
                const pop = Math.min(1, (t - tk.born) * 4);
                drawToken(tk, g.colors[tk.i], g.letters[tk.i], 1, 0.4 + 0.6 * pop);
            }
            for (const r of d.resolved) {
                const k = (t - r.at);
                const ok = r.i === r.answer;
                const color = ok ? '#10b981' : (r.picked ? '#ef4444' : g.colors[r.i]);
                const alpha = ok ? Math.max(0, 1 - k) : Math.max(0, 0.6 - k);
                drawToken(r, color, ok ? '✓' : g.letters[r.i], alpha, ok ? 1 + k * 0.4 : 1);
            }

            // Snake (interpolated between steps for smooth movement)
            const k = g.state === 'playing' || g.state === 'menu' || g.state === 'over' ? d.stepT : 0;
            const pts = d.snake.map((s, i) => {
                const a = d.prev[i] || d.prev[d.prev.length - 1] || s;
                const wrap = Math.abs(a.x - s.x) > 1 || Math.abs(a.y - s.y) > 1;
                const c = wrap ? s : { x: a.x + (s.x - a.x) * k, y: a.y + (s.y - a.y) * k };
                return { x: ox + (c.x + 0.5) * cell, y: oy + (c.y + 0.5) * cell };
            });
            const blink = g.invuln > 0 && g.state === 'playing' ? (Math.sin(t * 30) > 0 ? 0.35 : 1) : 1;
            ctx.save();
            ctx.globalAlpha = blink;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            const n = pts.length;
            for (let i = n - 1; i > 0; i--) {
                const a = pts[i];
                const b = pts[i - 1];
                if (Math.abs(a.x - b.x) > cell * 1.5 || Math.abs(a.y - b.y) > cell * 1.5) continue; // across a wrapped edge
                const f = i / Math.max(1, n - 1);
                ctx.strokeStyle = `hsl(${158 + f * 40}, 75%, ${58 - f * 18}%)`;
                ctx.lineWidth = cell * (0.74 - f * 0.22);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
            // Head
            const h = pts[0];
            const [dx, dy] = DIRS[d.dir];
            g.draw.glow(ctx, '#34d399', 18);
            ctx.fillStyle = '#6ee7b7';
            ctx.beginPath();
            ctx.arc(h.x, h.y, cell * 0.44, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            const ex = -dy;
            const ey = dx;
            for (const side of [-1, 1]) {
                const x = h.x + dx * cell * 0.14 + ex * side * cell * 0.18;
                const y = h.y + dy * cell * 0.14 + ey * side * cell * 0.18;
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(x, y, cell * 0.11, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#052e1f';
                ctx.beginPath();
                ctx.arc(x + dx * cell * 0.04, y + dy * cell * 0.04, cell * 0.055, 0, Math.PI * 2);
                ctx.fill();
            }
            if (Math.sin(t * 3) > 0.85) {
                ctx.strokeStyle = '#f472b6';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(h.x + dx * cell * 0.4, h.y + dy * cell * 0.4);
                ctx.lineTo(h.x + dx * cell * 0.62, h.y + dy * cell * 0.62);
                ctx.stroke();
            }
            ctx.restore();
        }
    };

    function move(g, attract) {
        const d = g.data;
        if (!attract && d.queue.length) d.dir = d.queue.shift();
        const [dx, dy] = DIRS[d.dir];
        const head = d.snake[0];
        const next = { x: (head.x + dx + d.cols) % d.cols, y: (head.y + dy + d.rows) % d.rows };
        d.prev = d.snake.map(s => ({ ...s }));

        if (!attract) {
            const p = center(d, next);
            // Answer tokens
            const hit = d.tokens.find(tk => same(tk, next));
            if (hit) {
                const q = g.q;
                const ok = g.answer(hit.i, p.x, p.y - d.cell);
                d.resolved = d.tokens.map(tk => ({ ...tk, at: g.t, picked: tk === hit, answer: q ? q.answer : -1 }));
                d.tokens = [];
                g.fx.burst(p.x, p.y, ok ? g.colors[hit.i] : '#ef4444', ok ? 30 : 22, ok ? 260 : 200);
                if (ok) d.grow += 3;
            }
            // Bonus bit
            if (d.bit && same(d.bit, next)) {
                d.bit = null;
                g.addScore(25, p.x, p.y - d.cell, '#fde68a');
                g.fx.burst(p.x, p.y, '#fde68a', 10, 140);
            }
            // Biting your own tail costs a life and the bitten part of the tail
            const willMove = d.grow > 0 ? d.snake.length : d.snake.length - 1;
            const bite = d.snake.slice(0, willMove).findIndex(s => same(s, next));
            if (bite > 0 && g.invuln <= 0) {
                if (g.hurt(p.x, p.y - d.cell, 'Ouch, your tail!')) {
                    g.fx.burst(p.x, p.y, '#f87171', 20, 200);
                    d.snake = d.snake.slice(0, bite);
                    d.prev = d.prev.slice(0, bite);
                }
            }
        }

        d.snake.unshift(next);
        if (d.grow > 0) d.grow--;
        else d.snake.pop();
        if (d.prev.length < d.snake.length) d.prev.push({ ...d.prev[d.prev.length - 1] });
        // In the menu, keep the demo snake a pleasant length
        if (attract && d.snake.length > 14) d.snake.length = 14;
    }

    return ArcadeKit.create(def);
})();
