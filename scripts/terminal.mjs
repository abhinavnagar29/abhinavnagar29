// The terminal at the top of the profile. It replays one real session of the playground:
// Chrome on my laptop, 27 December 2026. Re-record the numbers here if the engine changes.
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`;
const C = { bg: '#15141b', panel: '#1c1b24', line: '#3a3847', ink: '#f2eee7', dim: '#a29caf', hot: '#ff6a47', kw: '#c4a7ff', ok: '#7ee0a3', err: '#ff8f9f', disk: '#fbbf24' };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const session = (narrow) => [
    { cmd: 'whoami', at: '$' },
    { text: 'Abhinav Nagar', color: C.ink, bold: true, big: true },
    { text: 'I learn a system by building the layer', more: ' underneath it.', color: C.ink },
    { text: 'M.Tech CSE, IIT Kharagpur, 2027' },
    { gap: 1 },
    { cmd: 'flexql', at: '$' },
    { text: narrow ? 'my own database engine, in C++17' : 'my own database engine, written in C++17' },
    { cmd: 'SELECT NAME, RESULT FROM PROJECTS WHERE ID < 7;', at: 'flexql>' },
    { row: ['NAME', 'RESULT'], color: C.kw },
    { row: ['FlexQL', '1.85 million rows inserted per second'] },
    { row: ['OmniStream', 'vector search made 17x faster'] },
    { row: ['LinkVault', '100 people race for 9 views, 9 get in'] },
    { row: ['Lazy Planner', '1 function can change your calendar'] },
    { row: ['IndicLens', narrow ? '4,869 questions on India, for AI models' : '4,869 questions on India, put to AI models'] },
    { row: ['SimNet', '19.3% lower latency from caching'] },
    { gap: 1 },
    { cmd: 'load 1000000', at: 'flexql>', mark: 'load' },
    { text: '1,000,000 rows stored and logged in 399 ms', color: C.ok },
    { cmd: 'kill -9 flexql', at: '$', mark: 'kill' },
    { text: 'Killed. Memory is empty.', color: C.err },
    { cmd: 'flexql', at: '$', mark: 'back' },
    { text: 'Read the log. 1,000,025 rows are back, in 348 ms', color: C.ok },
];

export function terminal(narrow) {
    const [w, size, lh, x, bar] = narrow ? [400, 11.5, 19, 18, 34] : [846, 14, 22.5, 28, 40];
    const cw = size * 0.602, px = (s) => s.length * cw;
    const at = {};
    let y = bar + lh + (narrow ? 4 : 8), t = 0.5, body = '';
    const show = (when) => `class="s" style="animation-delay:${when.toFixed(2)}s"`;
    const put = (tx, s, color, extra = '') => `<text x="${tx.toFixed(1)}" y="${y.toFixed(1)}" fill="${color}" ${extra}>${esc(s)}</text>`;
    for (const l of session(narrow)) {
        if (l.gap) { y += lh * 0.55; continue; }
        if (l.cmd) {
            const from = x + px(`${l.at} `), long = l.cmd.length, secs = Math.min(1.1, long * 0.05);
            const lines = narrow && px(l.cmd) > w - from - 10 ? ['SELECT NAME, RESULT FROM PROJECTS', 'WHERE ID < 7;'] : [l.cmd];
            body += `<g ${show(t)}>${put(x, l.at, C.hot)}</g>`;
            t += 0.35;
            if (l.mark) at[l.mark] = t + secs;
            for (const part of lines) {
                const s = secs / lines.length;
                body += put(from, part, C.ink, `class="s" style="animation-delay:${t.toFixed(2)}s"`)
                    + `<rect class="c" x="${from.toFixed(1)}" y="${(y - size).toFixed(1)}" width="${(px(part) + 12).toFixed(1)}" height="${(size * 1.4).toFixed(1)}" fill="${C.bg}" style="animation-duration:${s.toFixed(2)}s;animation-delay:${t.toFixed(2)}s;animation-timing-function:steps(${part.length})"/>`;
                t += s;
                y += lh;
            }
            t += 0.3;
            continue;
        }
        if (l.row) {
            body += `<g ${show(t)}>${put(x, l.row[0], l.color ?? C.ink)}${put(x + px('Lazy Planner   '), l.row[1], l.color ?? C.ink)}</g>`;
            t += 0.07; y += lh;
            continue;
        }
        if (l.big) y += narrow ? 6 : 10;
        const parts = l.more && narrow ? [l.text, l.more.trim()] : [l.text + (l.more ?? '')];
        for (const s of parts) {
            body += put(x, s, l.color ?? C.dim, `${show(t)} ${l.big ? `font-size="${narrow ? 22 : 30}"` : ''} ${l.bold ? 'font-weight="700"' : ''}`);
            y += lh * (l.big ? 1.15 : 1);
        }
        t += l.color === C.ok || l.color === C.err ? 0.9 : 0.4;
    }
    body += `<g ${show(t)}>${put(x, 'flexql>', C.hot)}<rect class="k" x="${(x + px('flexql> ')).toFixed(1)}" y="${(y - size * 0.85).toFixed(1)}" width="${cw.toFixed(1)}" height="${(size * 1.1).toFixed(1)}" fill="${C.hot}"/></g>`;
    const h = Math.round(y + (narrow ? 18 : 24));

    // Memory empties when the process dies. Disk does not, and that is the whole idea.
    let gauge = '';
    if (!narrow) {
        const total = t, pct = (s) => ((s / total) * 100).toFixed(2);
        const top = bar + 34, H = h - top - 58, gw = 48;
        // Each thin stripe stands for rows. They rise into the box and drop out of it.
        const tank = (gx, name, color, cls) => `<text x="${gx + gw / 2}" y="${top + H + 24}" fill="${C.dim}" text-anchor="middle" font-size="13">${name}</text><pattern id="${cls}" width="${gw}" height="6" patternUnits="userSpaceOnUse"><rect width="${gw}" height="3" fill="${color}"/></pattern><clipPath id="${cls}c"><rect x="${gx + 5}" y="${top + 5}" width="${gw - 10}" height="${H - 10}"/></clipPath><rect x="${gx}" y="${top}" width="${gw}" height="${H}" rx="5" fill="${C.panel}" stroke="${C.line}"/><g clip-path="url(#${cls}c)"><rect class="${cls}" x="${gx + 5}" y="${top + 5}" width="${gw - 10}" height="${H - 10}" fill="url(#${cls})" opacity=".8"/></g>`;
        gauge = `<style>.m,.d{transform-box:fill-box;animation:m ${total.toFixed(2)}s linear both}.d{animation-name:d}
@keyframes m{0%,${pct(at.load)}%{transform:translateY(98%)}${pct(at.load + 0.6)}%,${pct(at.kill)}%{transform:none}${pct(at.kill + 0.15)}%,${pct(at.back)}%{transform:translateY(100%)}${pct(at.back + 0.6)}%,100%{transform:none}}
@keyframes d{0%,${pct(at.load)}%{transform:translateY(98%)}${pct(at.load + 0.6)}%,100%{transform:none}}</style>${tank(690, 'memory', C.ok, 'm')}${tank(766, 'disk', C.disk, 'd')}`;
    }
    const label = 'A terminal session. Abhinav Nagar. I learn a system by building the layer underneath it. M.Tech CSE, IIT Kharagpur, 2027. His own database, FlexQL, lists his projects, stores a million rows in 399 ms, is killed with kill -9, and gets every row back from its log in 348 ms.';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}" font-family="${MONO}" font-size="${size}" xml:space="preserve">
<style>text{white-space:pre;font-variant-ligatures:none}.s{animation:s .01s both}.c{transform-box:fill-box;transform-origin:right;transform:scaleX(0);animation:c both}.k{animation:k 1.1s steps(1) infinite}
@keyframes s{from{opacity:0}to{opacity:1}}@keyframes c{from{transform:scaleX(1)}to{transform:scaleX(0)}}@keyframes k{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/><path d="M1 ${bar}H${w - 1}" stroke="${C.line}"/>
<text x="${x}" y="${bar / 2 + 4.5}" fill="${C.dim}" font-size="${narrow ? 11 : 12.5}">abhinav@iitkgp</text><text x="${w - x}" y="${bar / 2 + 4.5}" fill="${C.hot}" text-anchor="end" font-size="${narrow ? 11 : 12.5}">${narrow ? 'tap to run it live' : 'click to run this in your browser'}</text>
${body}${gauge}</svg>`;
}
export const terminalAlt = 'Abhinav Nagar. I learn a system by building the layer underneath it. M.Tech CSE, IIT Kharagpur, 2027. A recorded session of FlexQL, my own database: it stores a million rows, is killed, and gets every row back from its log.';
