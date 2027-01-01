// Draws the profile page:  node scripts/build.mjs
// Every layer is one image in four versions: wide or narrow screen, light or dark.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { terminal, terminalAlt } from './terminal.mjs';
import { bar, bars, button, history } from './bars.mjs';

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`;
const GH = 'https://github.com/abhinavnagar29';

const layers = [
    { id: 'models', layer: 'MODELS', name: 'IndicLens', url: `${GH}/IndicLens`, text: ['A model can sound fluent about India and still', 'be wrong. My thesis measures the difference.'], value: '4,869', label: 'questions, 9 dimensions', stack: 'Python, vLLM, SLURM', color: '#f43f5e' },
    { id: 'runtime', layer: 'AI RUNTIME', name: 'Kaven', url: `${GH}/kaven`, text: ['A local AI agent. The code it writes runs in', 'a C sandbox, cut off from network and files.'], value: '53 → 83%', label: 'of 30 agent tasks, same model', stack: 'Python, C, C++', color: '#f8553a' },
    { id: 'agents', layer: 'AGENTS', name: 'Lazy Planner', url: `${GH}/LazyPlanner`, text: ['The model proposes, code executes. Nothing', 'reaches your calendar before a clear yes.'], value: '1 function', label: 'can change a calendar', stack: 'LangGraph, FastAPI', color: '#f97316' },
    { id: 'ranking', layer: 'RANKING', name: 'OmniStream', url: `${GH}/OmniStream`, text: ['A recommender that retrains itself, and rolls', 'back on its own if the new model ranks worse.'], value: '17×', label: 'faster vector search', stack: 'pgvector, Redis, LightGBM', color: '#eab308' },
    { id: 'application', layer: 'APPLICATION', name: 'LinkVault', url: `${GH}/Linkvault`, text: ['Links that expire. Nine views means nine, even', 'when everyone clicks at the same moment.'], value: '100 → 9', label: 'raced for 9 places, 9 got in', stack: 'React, Node.js, PostgreSQL', color: '#22c55e' },
    { id: 'network', layer: 'NETWORK', name: 'SimNet', url: `${GH}/SimNet`, text: ['The same traffic over IP and Named Data', 'Networking, to see where caching pays off.'], value: '19.3%', label: 'lower latency, skewed demand', stack: 'Python, Dijkstra, Flask', color: '#14b8a6' },
    { id: 'storage', layer: 'STORAGE', name: 'FlexQL', url: `${GH}/FlexQL`, text: ['A SQL engine that writes to a log first, so it', 'can rebuild its tables after a restart.'], value: '1.85M', label: 'rows inserted per second', stack: 'C++17, sockets, WAL', color: '#0ea5e9' },
    { id: 'memory', layer: 'SHARED MEMORY', name: 'SyncText', url: `${GH}/SyncText`, text: ['Several people edit one document. CRDTs merge', 'the changes, and nobody waits for a lock.'], value: '0 locks', label: 'on the update path', stack: 'C++17, POSIX IPC', color: '#6366f1' },
    { id: 'processes', layer: 'PROCESSES', name: 'MyTerm', url: `${GH}/MyTerm-Custom-Linux-Terminal-Emulator`, text: ['A terminal and shell in C, down to fork, exec', 'and the pipes between them.'], value: 'N − 1', label: 'pipes for an N-stage pipeline', stack: 'C, X11, Pango', color: '#a855f7' },
];
const N = layers.length + 1; // the header is the first stop
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// The ground gets darker the further down you go.
const themes = {
    light: { top: '#fffaf1', bottom: '#e3dccf', ink: '#17150f', muted: '#4d473d', dim: '#6a6357', rail: '#b9ae9b', seam: '#d6ccba' },
    dark: { top: '#23222b', bottom: '#0b0b0f', ink: '#f4f0e8', muted: '#bdb7ab', dim: '#958e81', rail: '#4a4955', seam: '#34333e' },
};
const CYCLE = 9;
// One request falls through all the images. Each shows it only during its own second.
const motion = (i, h) => {
    const a = (i / N) * 100, b = ((i + 1) / N) * 100, m = (a + b) / 2, e = 0.01;
    return `<style>.p{animation:p ${CYCLE}s linear infinite}.n{animation:n ${CYCLE}s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes p{0%,${Math.max(0, a - e).toFixed(2)}%{transform:translateY(0);opacity:0}${a.toFixed(2)}%{transform:translateY(0);opacity:1}${(b - e).toFixed(2)}%{transform:translateY(${h}px);opacity:1}${b.toFixed(2)}%,100%{transform:translateY(${h}px);opacity:0}}
@keyframes n{0%,${m.toFixed(2)}%{transform:scale(1);opacity:0}${(m + 0.5).toFixed(2)}%{transform:scale(1);opacity:.7}${Math.min(99.9, m + 9).toFixed(2)}%,100%{transform:scale(3);opacity:0}}
@media (prefers-reduced-motion:reduce){.p,.n{animation:none;opacity:0}}</style>`;
};
const frame = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" font-family="${SANS}">${body}</svg>`;
const shape = (w, h, fill, round) => {
    const r = 18;
    const d = round === 'top' ? `M0 ${h}V${r}Q0 0 ${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h}Z` : round === 'bottom' ? `M0 0H${w}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}Z` : `M0 0H${w}V${h}H0Z`;
    return `<path d="${d}" fill="${fill}"/>`;
};
const mono = (x, y, size, fill, s, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="${MONO}" ${extra}>${esc(s)}</text>`;
const text = (x, y, size, fill, s, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
const packet = (x) => `<circle class="p" cx="${x}" cy="0" r="5" fill="#ff5a36"/>`;

function header(t, narrow) {
    const [w, h] = narrow ? [400, 146] : [846, 166];
    const x = narrow ? 26 : 42;
    const L = narrow ? 50 : 76;
    const body = narrow
        ? text(L, 52, 26, t.ink, 'The whole stack', 'font-weight="700" letter-spacing="-.6"')
          + text(L, 82, 15, t.muted, 'One project at each layer. Tap to open it.') + mono(L, 122, 12, '#ff5a36', 'a request goes in here')
        : text(L, 62, 36, t.ink, 'The whole stack', 'font-weight="700" letter-spacing="-1"')
          + text(L, 96, 18, t.muted, 'One project at each layer. Click any of them to open it.') + mono(L, 142, 13, '#ff5a36', 'a request goes in here');
    const y = narrow ? 118 : 138;
    return frame(w, h, 'The whole stack. One project at each layer.',
        motion(0, h) + shape(w, h, t.top, 'top') + `<path d="M${x} ${y}V${h}" stroke="${t.rail}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="#ff5a36"/>` + body);
}

function strip(l, i, t, narrow) {
    const last = i === layers.length - 1;
    const [w, h] = narrow ? [400, 178] : [846, 118];
    const x = narrow ? 26 : 42;
    const L = narrow ? 50 : 76;
    const cy = narrow ? 34 : 59;
    const body = narrow
        ? mono(L, 38, 11, t.dim, l.layer, 'letter-spacing="1"') + text(L, 66, 22, t.ink, l.name, 'font-weight="700" letter-spacing="-.4"')
          + text(376, 60, 22, t.ink, l.value, 'font-weight="700" text-anchor="end" letter-spacing="-.5"')
          + l.text.map((s, k) => text(L, 92 + k * 20, 14, t.muted, s)).join('')
          + mono(L, 144, 11.5, t.dim, l.stack) + text(L, 163, 11.5, t.dim, `${l.value}: ${l.label}`)
        : mono(L, 37, 11, t.dim, l.layer, 'letter-spacing="1.2"') + text(L, 67, 24, t.ink, l.name, 'font-weight="700" letter-spacing="-.5"') + mono(L, 91, 11.5, t.dim, l.stack)
          + l.text.map((s, k) => text(296, 55 + k * 22, 15, t.muted, s)).join('')
          + text(818, 61, 27, t.ink, l.value, 'font-weight="700" text-anchor="end" letter-spacing="-.6"') + text(818, 83, 12, t.dim, l.label, 'text-anchor="end"');
    return frame(w, h, `${l.layer.toLowerCase()} layer, ${l.name}. ${l.text.join(' ')} ${l.value} ${l.label}.`,
        motion(i + 1, last ? cy : h) + shape(w, h, mix(t.top, t.bottom, (i + 1) / layers.length), last && 'bottom')
        + `<path d="M0 .5H${w}" stroke="${t.seam}"/><rect x="0" y="0" width="5" height="${last ? h - 18 : h}" fill="${l.color}"/>`
        + `<path d="M${x} 0V${last ? cy : h}" stroke="${t.rail}" stroke-width="2"/><circle class="n" cx="${x}" cy="${cy}" r="8" fill="${l.color}" opacity="0"/><circle cx="${x}" cy="${cy}" r="8" fill="${mix(t.top, t.bottom, (i + 1) / layers.length)}" stroke="${l.color}" stroke-width="4"/>`
        + body + packet(x));
}

const out = (name, svg) => fs.writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), svg);
for (const [mode, t] of Object.entries(themes)) for (const narrow of [false, true]) {
    const tag = `${mode}${narrow ? '-narrow' : ''}`;
    out(`top-${tag}`, header(t, narrow));
    layers.forEach((l, i) => out(`${l.id}-${tag}`, strip(l, i, t, narrow)));
}

const picture = (id, url, alt) => `<a href="${url}"><picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/${id}-dark-narrow.svg"><source media="(max-width: 600px)" srcset="assets/${id}-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/${id}-dark.svg"><img align="top" width="100%" src="assets/${id}-light.svg" alt="${esc(alt)}"></picture></a>`;
const stack = [picture('top', 'https://abhinavnagar29.github.io', 'The whole stack. One project at each layer.'),
    ...layers.map((l) => picture(l.id, l.url, `${l.layer.toLowerCase()} layer: ${l.name}. ${l.text.join(' ')} ${l.value} ${l.label}.`))].join('');
out('terminal', terminal(false));
out('terminal-narrow', terminal(true));

const LIVE = 'https://abhinavnagar29.github.io/flexql/';
const drawn = (id, alt, width = ' width="100%"') => `<picture><source media="(max-width: 600px)" srcset="assets/${id}-narrow.svg"><img${width} src="assets/${id}.svg" alt="${alt}"></picture>`;
const hero = `<a href="${LIVE}">${drawn('terminal', terminalAlt)}</a>`;

const buttons = [
    ['run', 'Run the terminal', LIVE],
    ['portfolio', 'Portfolio', 'https://abhinavnagar29.github.io'],
].map(([id, label, url]) => {
    out(`button-${id}`, button(label, id === 'run'));
    out(`button-${id}-narrow`, button(label, id === 'run', 140));
    return `<a href="${url}">${drawn(`button-${id}`, label, '')}</a>`;
}).join('\n');

// The picture sits beside GitHub's own open/close triangle, so it is slightly narrower than the page.
const fold = (id, body) => {
    out(`bar-${id}`, bar(bars[id], false));
    out(`bar-${id}-narrow`, bar(bars[id], true));
    return `<details>\n<summary>${drawn(`bar-${id}`, `${bars[id].title}. ${bars[id].sub}.`, ' width="93%" align="middle"')}</summary>\n<br>\n\n${body}\n\n</details>`;
};
const part = (name) => fs.readFileSync(new URL(`./${name}.md`, import.meta.url), 'utf8').replaceAll('LIVE_URL', LIVE).trim();
fs.writeFileSync(new URL('../README.md', import.meta.url), `${hero}

<p align="center">
${buttons}
</p>

${part('intro')}

${fold('projects', history)}

${fold('system', `<p>${stack}</p>\n\n${part('stack')}`)}

${part('words')}
`);

// GitHub and browsers keep showing an old image under the same name, so each name carries a hash of its content.
const dir = new URL('../assets/', import.meta.url), page = new URL('../README.md', import.meta.url);
const kept = new Set();
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace(/assets\/([a-z-]+)\.svg/g, (_, name) => {
    const svg = fs.readFileSync(new URL(`${name}.svg`, dir));
    const file = `${name}.${createHash('sha256').update(svg).digest('hex').slice(0, 8)}.svg`;
    fs.writeFileSync(new URL(file, dir), svg);
    kept.add(file);
    return `assets/${file}`;
}));
for (const file of fs.readdirSync(dir)) if (file.endsWith('.svg') && !kept.has(file)) fs.unlinkSync(new URL(file, dir));
