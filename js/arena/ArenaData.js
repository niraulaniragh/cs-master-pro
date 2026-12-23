/**
 * ArenaData.js - what's in Byte Arena: robots, modes, maps and colours.
 * No pictures and no rules here, just the numbers and words the other files use.
 *
 * Distances are in map tiles and times are in seconds.
 */
const ArenaData = (() => {
    'use strict';

    // ---------- robots ----------
    // stats are the bars in the workshop (1 to 5): health, speed, damage, reach.
    // unlock is how many volts a robot costs to switch on.
    const ROBOTS = {
        ping: {
            name: 'Ping', role: 'Quick scout', color: '#ffc527', hp: 100, speed: 4.5, range: 7, reload: 1.25, stats: [2, 5, 3, 4], unlock: 0,
            attack: ['Triple ping', 'Three fast shots in a row.'], drive: ['Broadcast', 'Fires in every direction at once.']
        },
        firewall: {
            name: 'Firewall', role: 'Heavy tank', color: '#ff6233', hp: 150, speed: 3.7, range: 3.9, reload: 1.65, stats: [5, 2, 4, 2], unlock: 0,
            attack: ['Heat blast', 'A wide blast that is strongest up close.'], drive: ['Lockdown', 'Raises a shield and knocks everyone nearby away.']
        },
        stack: {
            name: 'Stack', role: 'Bomb thrower', color: '#a566ff', hp: 95, speed: 4, range: 6.4, reload: 1.3, stats: [2, 3, 4, 4], unlock: 0, lobs: true,
            attack: ['Push', 'Throws a bomb over walls.'], drive: ['Stack overflow', 'Drops five bombs that also smash walls.']
        },
        kernel: {
            name: 'Kernel', role: 'Sniper', color: '#ff5f93', hp: 88, speed: 4, range: 8.6, reload: 1.7, stats: [1, 3, 5, 5], unlock: 0,
            attack: ['Long shot', 'One strong shot that hurts more from far away.'], drive: ['Root access', 'A beam that goes through walls and everyone behind them.']
        },
        patch: {
            name: 'Patch', role: 'Healer', color: '#6fe895', hp: 118, speed: 4.05, range: 5.4, reload: 1.35, stats: [3, 3, 3, 3], unlock: 20,
            attack: ['Hotfix', 'A pulse that hurts rivals and repairs teammates.'], drive: ['Repair station', 'Puts down a pad that heals your team.']
        },
        router: {
            name: 'Router', role: 'Trick shooter', color: '#dfe6f7', hp: 94, speed: 4.15, range: 9.5, reload: 1.3, stats: [2, 4, 3, 5], unlock: 50,
            attack: ['Bounce', 'Two shots that bounce off walls.'], drive: ['Flood', 'Nine bouncing shots at once.']
        },
        proxy: {
            name: 'Proxy', role: 'Builder', color: '#e0a868', hp: 108, speed: 3.95, range: 7, reload: 1.5, stats: [3, 3, 3, 4], unlock: 90,
            attack: ['Tracker', 'A shot that curves towards rivals.'], drive: ['Sentry', 'Builds a turret that fights for you.']
        },
        glitch: {
            name: 'Glitch', role: 'Assassin', color: '#17e3c8', hp: 112, speed: 4.7, range: 2.8, reload: 1.35, stats: [3, 5, 4, 1], unlock: 140,
            attack: ['Slice', 'Dashes forward and cuts everyone in the way.'], drive: ['Ambush', 'Jumps behind the nearest rival and strikes.']
        },
        volt: {
            name: 'Volt', role: 'Chain shocker', color: '#ffab3d', hp: 106, speed: 4.05, range: 5.3, reload: 1.5, stats: [3, 3, 4, 3], unlock: 200,
            attack: ['Arc', 'Lightning that jumps to two more rivals.'], drive: ['Brownout', 'Shocks everyone nearby so they cannot move.']
        },
        breeze: {
            name: 'Breeze', role: 'Cooler', color: '#58c4ff', hp: 124, speed: 3.95, range: 4.8, reload: 1.5, stats: [4, 3, 3, 2], unlock: 270,
            attack: ['Cold air', 'A sweep of icy wind that slows rivals.'], drive: ['Gale', 'Blows rivals and their shots away.']
        },
        popup: {
            name: 'Popup', role: 'Blocker', color: '#5570ff', hp: 110, speed: 4.05, range: 6.8, reload: 1.3, stats: [3, 3, 4, 4], unlock: 350,
            attack: ['New window', 'A window that grows the further it flies.'], drive: ['Pop-up blocker', 'Opens a wall of windows only your team can shoot through.']
        },
        fork: {
            name: 'Fork', role: 'Copycat', color: '#ff62d2', hp: 98, speed: 4.25, range: 7.4, reload: 1.4, stats: [2, 4, 3, 4], unlock: 450,
            attack: ['Branch', 'A shot that splits into three.'], drive: ['Fork process', 'Makes a copy of itself that fights beside you.']
        }
    };
    const IDS = Object.keys(ROBOTS);

    const MODES = {
        gems: { name: 'Data Grab', size: '3 v 3', goal: 'Collect 10 bits and hold them until the upload finishes', color: '#ffc928' },
        ball: { name: 'Core Ball', size: '3 v 3', goal: 'Carry or kick the ball into their goal. First to 3', color: '#25c3d6' },
        team: { name: 'Knockouts', size: '3 v 3', goal: 'First team to 10 knockouts', color: '#ff6b57' },
        solo: { name: 'Last one standing', size: '8 robots', goal: 'Collect chips, stay out of the corruption and outlast everyone', color: '#b06bff' },
        bugs: { name: 'Bug Hunt', size: '3 together', goal: 'Team up to squash a giant bug. It gets tougher every time', color: '#6fdc5a' }
    };
    const LEVELS = {
        easy: { label: 'Easy', think: 0.34, error: 0.34, react: 0.6, dmg: 0.6, smart: 0.2 },
        normal: { label: 'Normal', think: 0.24, error: 0.19, react: 0.36, dmg: 0.8, smart: 0.55 },
        hard: { label: 'Hard', think: 0.16, error: 0.09, react: 0.2, dmg: 1, smart: 0.95 }
    };
    const EVENTS = [
        { id: 'overclock', name: 'Overclock', note: 'Everyone reloads twice as fast', color: '#ffc928' },
        { id: 'turbo', name: 'Turbo', note: 'Everyone moves faster', color: '#4be38a' },
        { id: 'blackout', name: 'Blackout', note: "You can't see far", color: '#8f7bff' },
        { id: 'repair', name: 'Auto-repair', note: 'Everyone heals, even in a fight', color: '#6fe895' }
    ];
    const NAMES = ['Bitsy', 'Nibble', 'Cache', 'Modem', 'Pixel', 'Codec', 'Vector', 'Buffer', 'Daemon', 'Syntax', 'Parity', 'Widget', 'Cobalt', 'Gizmo', 'Solder', 'Diode', 'Tinker', 'Sprocket'];

    // ---------- looks ----------
    const THEMES = {
        mint: {
            floor: '#2cb79c', floor2: '#28ad93', trace: '#5ad3bc', pad: '#f6d271', silk: '#dcfff6', chip: '#39426e', chipTop: '#4d588f', sink: '#c4d2e8', cap: '#ff7d5c', capTop: '#e9eef8',
            rail: '#28315c', rail2: '#ffc93d', grass: ['#5b2ca8', '#b04be0', '#ffa8f4'], fluid: ['#1784e0', '#37b4ff', '#eafcff'], out: '#167a6c', fog: '#0e5a55', sky: '#e8fbff', ground: '#4f9c8e', sun: '#fff0d2'
        },
        dusk: {
            floor: '#8779e6', floor2: '#7e70dc', trace: '#ada1fa', pad: '#ffd584', silk: '#f3efff', chip: '#34305f', chipTop: '#4a4584', sink: '#d5cff6', cap: '#ffb13d', capTop: '#f3efff',
            rail: '#2e2659', rail2: '#ff86cb', grass: ['#0f7f78', '#22c49a', '#c5ffe2'], fluid: ['#e0509b', '#ff86c3', '#fff1f8'], out: '#5446ad', fog: '#352a80', sky: '#fff0fa', ground: '#7467c0', sun: '#ffe2c4'
        },
        frost: {
            floor: '#a3d5ee', floor2: '#99cde8', trace: '#c9ecfb', pad: '#f4cc72', silk: '#ffffff', chip: '#42608f', chipTop: '#5b7eb5', sink: '#eef4fc', cap: '#ff7683', capTop: '#ffffff',
            rail: '#3a5b92', rail2: '#ffffff', grass: ['#2457b8', '#4e9bf2', '#e2f6ff'], fluid: ['#2b74d4', '#62b2ff', '#ffffff'], out: '#74aed2', fog: '#5089b8', sky: '#ffffff', ground: '#9cc0d6', sun: '#fff8ec'
        },
        ember: {
            floor: '#a5586a', floor2: '#9b5062', trace: '#ffb06b', pad: '#ffd98a', silk: '#ffe9dc', chip: '#40304d', chipTop: '#5b466b', sink: '#e2d0d8', cap: '#4fd0c0', capTop: '#fff3ee',
            rail: '#3a2340', rail2: '#ffb03a', grass: ['#a83a12', '#f0791f', '#ffe48a'], fluid: ['#ff6a1f', '#ffa733', '#fff0b0'], out: '#6b3447', fog: '#43202f', sky: '#fff0e2', ground: '#96606c', sun: '#ffdcb0'
        }
    };

    // ---------- maps ----------
    // .  floor     #  computer chip     H  heat sink     C  capacitor     g  fibre (hides you)
    // ~  coolant (blocks robots, not shots)     x  battery crate
    // "half" maps are turned half way round to make the other team's side, so both sides are fair.
    // "corner" maps are one corner, mirrored both ways.
    const FLOOR = 0, WALL = 1, GRASS = 2, CRATE = 3, COOL = 4, GOAL = 5, POP = 6;
    const TILE = { FLOOR, WALL, GRASS, CRATE, COOL, GOAL, POP };
    const E = '.......................';
    const MAPS = {
        gems: [
            {
                name: 'Cache Crossing', theme: 'mint', half: [E, E,
                    '...##....H...H....##...', '...#...............#...', 'gg......ggg.ggg......gg', 'gg..CC...........CC..gg', '........##...##........',
                    '..gg....#.....#....gg..', '..ggg.............ggg..', '#....##..gg.gg..##....#', '##....#.........#....##', '......#..~~.~~..#......', '..H.......~.~.......H..', '..HH...............HH..',
                    'gg.....C.......C.....gg']
            },
            {
                name: 'Ribbon Fields', theme: 'dusk', half: [E, E,
                    '....ggg.........ggg....', '....g##.........##g....', '......#....C....#......', '##.........g.........##', '#.....gg..ggg..gg.....#',
                    '....HHgg.......ggHH....', '....H.............H....', 'gg.......##.##.......gg', 'ggg.................ggg', 'gg..~~~....g....~~~..gg', '......~...ggg...~......', '..C.................C..',
                    '..CC...g.......g...CC..']
            },
            {
                name: 'Heat Sink Alley', theme: 'ember', half: [E, E, E,
                    '..HHH....#...#....HHH..', '....H....#ggg#....H....', '....H.............H....', 'gg....##.......##....gg', 'gg....#..g...g..#....gg',
                    '...........C...........', '###....gg.....gg....###', '..#.................#..', '..g...HH.......HH...g..', '..gg..H..~~~~~..H..gg..', '..gg...............gg..',
                    '#.....g.........g.....#']
            }
        ],
        ball: [
            {
                name: 'Kick Circuit', theme: 'mint', half: [E, E, E,
                    '..gg....##...##....gg..', '..g.................g..', '#....C..ggg.ggg..C....#', '##...................##', '......HH.......HH......',
                    '......H.........H......', 'gg........#.#........gg', 'ggg.......#.#.......ggg', '......~~.......~~......', '..##...............##..', '..#.................#..',
                    '......gg.......gg......']
            },
            {
                name: 'Penalty Board', theme: 'frost', half: [E, E,
                    'gg...................gg', 'gg...HH.........HH...gg', '.....H....ggg....H.....', '..........###..........', '..C.................C..',
                    '..CC..gg.......gg..CC..', '......gg.......gg......', '##...................##', '#....##..~...~..##....#', '.........~~.~~.........', '..gg...............gg..', '..gg....C.....C....gg..', E]
            }
        ],
        team: [
            {
                name: 'Byte Street', theme: 'dusk', half: [E, E,
                    '...C......###......C...', '...C...............C...', '.......gg.....gg.......', '##....ggg.....ggg....##', '#.....................#',
                    '....###...~.~...###....', '......#...~.~...#......', 'gg.......g...g.......gg', 'gg..H....g...g....H..gg', '....H.............H....', '....HH....###....HH....', E,
                    '..gg..C..g...g..C..gg..']
            },
            {
                name: 'Overpass', theme: 'ember', half: [E, E, E,
                    '..##.....gg.gg.....##..', '..#......g...g......#..', '......C.........C......', 'gg...CC....H....CC...gg', 'gg.........H.........gg',
                    'g....gg....H....gg....g', '....ggg.........ggg....', '~~.....##.....##.....~~', '~~......#.....#......~~', E, '...H....gg...gg....H...',
                    '...HH......C......HH...']
            }
        ],
        solo: [
            {
                name: 'Mainframe', theme: 'mint', corner: [
                    '.................', '.................', '......gg.........', '......gg...##....', '...........#..x..', '....C............', '..ggCC....ggg....', '..gg......gg.....',
                    '......HHH....#...', '......H...x..##..', '...x..H.......#..', '..##.......gg....', '...#..gg...gg..~~', '......gg..C...~~.', '.........CC......', '....gg......~~...', '....gg..x...~....']
            },
            {
                name: 'Server Farm', theme: 'frost', corner: [
                    '.................', '.................', '.................', '.......ggg.......', '...##..ggg..##...', '...#..........#..', '......x.....g....', '..gg....H...gg...',
                    '..gg....H......x.', '......HHH........', '.............##..', '#....x...C...#...', '##.......C.......', '......gg....gg...', '.....~gg....g....', '.....~......x....', '.....~..##.......']
            }
        ],
        bugs: [
            {
                name: 'The Nest', theme: 'dusk', corner: [
                    '..............', '..............', '...##.........', '...#....gg....', '........gg....', '..gg..........', '..gg...C......', '.......CC.....', '#.............', '##..g.........', '....gg........', '..............', '..~~..........', '..~~..........']
            },
            {
                name: 'Debug Bay', theme: 'mint', corner: [
                    '..............', '..............', '......C.......', '..HH....g.....', '..H.....gg....', '........gg....', '...gg.........', '....g....##...', '.........#....', '#.............', '##...gg.......', '.....g........', '..............', '...~~.........']
            }
        ]
    };
    const KIND = { '#': [WALL, 0], H: [WALL, 1], C: [WALL, 2], g: [GRASS, 0], '~': [COOL, 0], x: [CRATE, 0], '.': [FLOOR, 0] };

    // Where everyone starts. The first place is the player's
    const SPOTS = {
        solo: (w, h) => { const a = 3, cx = w >> 1, cy = h >> 1; return [[a, a], [w - 1 - a, a], [a, h - 1 - a], [w - 1 - a, h - 1 - a], [cx, a], [cx, h - 1 - a], [a, cy], [w - 1 - a, cy]]; },
        bugs: (w, h) => { const cx = w >> 1; return [[cx, h - 4], [cx - 3, h - 4], [cx + 3, h - 4]]; },
        team: (w, h) => { const cx = w >> 1; return [[cx, h - 3], [cx - 4, h - 3], [cx + 4, h - 3], [cx, 2], [cx - 4, 2], [cx + 4, 2]]; }
    };

    // { w, h, tiles, skin, theme, name, spots }. skin says what a wall looks like
    const buildMap = (mode, index) => {
        const def = MAPS[mode][index % MAPS[mode].length];
        let rows;
        if (def.half) {
            const top = def.half, turned = top.slice(0, -1).reverse().map(r => [...r].reverse().join(''));
            rows = top.concat(turned);
        } else {
            const wide = def.corner.map(r => r + [...r].slice(0, -1).reverse().join(''));
            rows = wide.concat(wide.slice(0, -1).reverse());
        }
        const w = rows[0].length + 2, h = rows.length + 2;
        const tiles = Array.from({ length: h }, () => new Array(w).fill(WALL)), skin = Array.from({ length: h }, () => new Array(w).fill(0));
        rows.forEach((r, y) => [...r].forEach((c, x) => { [tiles[y + 1][x + 1], skin[y + 1][x + 1]] = KIND[c]; }));
        const spots = (SPOTS[mode] || SPOTS.team)(w, h);
        spots.forEach(([sx, sy]) => { for (let y = sy - 1; y <= sy + 1; y++) for (let x = sx - 1; x <= sx + 1; x++) if (x > 0 && y > 0 && x < w - 1 && y < h - 1) tiles[y][x] = FLOOR; });
        if (mode === 'ball') {
            const cx = w >> 1;
            for (let x = cx - 3; x <= cx + 3; x++) for (const y of [1, 2, 3, h - 4, h - 3, h - 2]) tiles[y][x] = FLOOR;
            for (let x = cx - 2; x <= cx + 2; x++) { tiles[0][x] = GOAL; tiles[h - 1][x] = GOAL; }
        }
        return { w, h, tiles, skin, theme: def.theme, name: def.name, spots };
    };

    return { ROBOTS, IDS, MODES, LEVELS, EVENTS, NAMES, THEMES, MAPS, TILE, buildMap };
})();
if (typeof module !== 'undefined') module.exports = ArenaData;      // so the rules can be tested without a browser
