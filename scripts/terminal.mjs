// The terminal at the top of the profile: FlexQL, my own database, answering questions about me.
// The live page (LIVE in build.mjs) holds the same tables and gives the same answers.
import { can } from '../../flexql-playground/site/data.js';

const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`;
const C = { bg: '#15141b', panel: '#1c1b24', line: '#3a3847', ink: '#f2eee7', dim: '#a29caf', soft: '#cfc9d8', hot: '#ff6a47', kw: '#c4a7ff', ok: '#7ee0a3' };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const terminalAlt = `Abhinav Nagar. I learn a system by building the layer underneath it. M.Tech CSE, IIT Kharagpur, 2027. FlexQL, my own database, lists what I can do: ${can.map(([a, b]) => `${a} (${b})`).join('; ')}. Looking for SDE and ML engineering roles from 2027.`;

const session = (narrow) => [
    { cmd: 'whoami', at: '$' },
    { text: 'Abhinav Nagar', color: C.ink, bold: true, big: true },
    { text: 'I learn a system by building the layer', more: ' underneath it.', color: C.ink },
    { text: 'M.Tech CSE, IIT Kharagpur, 2027' },
    { gap: 1 },
    { cmd: 'flexql', at: '$' },
    { text: narrow ? 'my own database, in C++17. Ask it about me.' : 'my own database engine, written in C++17. Ask it what I can do.' },
    { cmd: 'SELECT I_CAN, PROOF FROM ABHINAV;', at: 'flexql>' },
    { row: ['I_CAN', 'PROOF'], color: C.kw },
    ...can.map((row) => ({ row })),
    { gap: 1 },
    { cmd: "SELECT SKILLS FROM SKILLS WHERE AREA = 'Languages';", at: 'flexql>' },
    { text: 'C++, C, Python, JavaScript, SQL', color: C.ink },
    { cmd: 'SELECT NEXT FROM ME;', at: 'flexql>' },
    { text: 'SDE and ML engineering roles from 2027', color: C.ok },
];

export function terminal(narrow) {
    const [w, size, lh, x, bar] = narrow ? [400, 11.5, 18.5, 18, 34] : [846, 15, 23.5, 32, 42];
    const cw = size * 0.602, px = (s) => s.length * cw;
    let y = bar + lh + (narrow ? 4 : 8), t = 0.5, body = '';
    const show = (when) => `class="s" style="animation-delay:${when.toFixed(2)}s"`;
    const put = (tx, s, color, extra = '') => `<text x="${tx.toFixed(1)}" y="${y.toFixed(1)}" fill="${color}" ${extra}>${esc(s)}</text>`;
    for (const l of session(narrow)) {
        if (l.gap) { y += lh * 0.55; continue; }
        if (l.cmd) {
            const from = x + px(`${l.at} `), long = l.cmd.length, secs = Math.min(1.1, long * 0.05);
            const lines = narrow && px(l.cmd) > w - from - 10 ? [l.cmd.slice(0, l.cmd.indexOf(' WHERE')), l.cmd.slice(l.cmd.indexOf('WHERE'))] : [l.cmd];
            body += `<g ${show(t)}>${put(x, l.at, C.hot)}</g>`;
            t += 0.35;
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
            const [what, proof] = l.row;
            if (narrow && !l.color) { // no room for two columns: the proof goes under what it proves
                body += `<g ${show(t)}>${put(x, what, C.ink)}`;
                y += lh * 0.86;
                body += `${put(x + px('  '), proof, C.dim)}</g>`;
                y += lh * 0.14;
            } else if (narrow) body += `<g ${show(t)}>${put(x, 'I_CAN / PROOF', l.color)}</g>`;
            else body += `<g ${show(t)}>${put(x, what, l.color ?? C.ink)}${put(x + px('share memory without locks   '), proof, l.color ?? C.soft)}</g>`;
            t += l.color ? 0.2 : 0.22; y += lh;
            continue;
        }
        if (l.big) y += narrow ? 6 : 10;
        const parts = l.more && narrow ? [l.text, l.more.trim()] : [l.text + (l.more ?? '')];
        for (const s of parts) {
            body += put(x, s, l.color ?? C.dim, `${show(t)} ${l.big ? `font-size="${narrow ? 22 : 30}"` : ''} ${l.bold ? 'font-weight="700"' : ''}`);
            y += lh * (l.big ? 1.15 : 1);
        }
        t += l.color === C.ok ? 0.9 : 0.4;
    }
    body += `<g ${show(t)}>${put(x, 'flexql>', C.hot)}<rect class="k" x="${(x + px('flexql> ')).toFixed(1)}" y="${(y - size * 0.85).toFixed(1)}" width="${cw.toFixed(1)}" height="${(size * 1.1).toFixed(1)}" fill="${C.hot}"/></g>`;
    const h = Math.round(y + (narrow ? 18 : 24));

    const label = terminalAlt;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}" font-family="${MONO}" font-size="${size}" xml:space="preserve">
<style>text{white-space:pre;font-variant-ligatures:none}.s{animation:s .01s both}.c{transform-box:fill-box;transform-origin:right;transform:scaleX(0);animation:c both}.k{animation:k 1.1s steps(1) infinite}
@keyframes s{from{opacity:0}to{opacity:1}}@keyframes c{from{transform:scaleX(1)}to{transform:scaleX(0)}}@keyframes k{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/><path d="M1 ${bar}H${w - 1}" stroke="${C.line}"/>
<text x="${x}" y="${bar / 2 + 4.5}" fill="${C.dim}" font-size="${narrow ? 11 : 12.5}">abhinav@iitkgp</text><text x="${w - x}" y="${bar / 2 + 4.5}" fill="${C.hot}" text-anchor="end" font-size="${narrow ? 11 : 12.5}">${narrow ? 'tap to ask it yourself' : 'click to ask it yourself'}</text>
${body}</svg>`;
}
