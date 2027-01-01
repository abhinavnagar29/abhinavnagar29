// The buttons under the terminal, the two bars that open, and the project history inside the first one.
import { GH, HOME, projects } from '../../flexql-playground/site/data.js'; // same facts as the live terminal

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;
const HOT = '#ff5a36', DARK = '#15141b', INK = '#f2eee7';
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${SANS}">${body}</svg>`;

export const button = (label, main, w = 184) => svg(w, 44, `<rect x="1" y="1" width="${w - 2}" height="42" rx="8" fill="${main ? HOT : DARK}" stroke="${main ? HOT : '#4a4757'}"/><text x="${w / 2}" y="27.5" text-anchor="middle" font-size="${w < 160 ? 14 : 15.5}" font-weight="600" fill="${main ? DARK : INK}">${label}</text>`);

export function bar({ title, sub, narrowSub, main }, narrow) {
    const [w, h] = narrow ? [400, 92] : [846, 84];
    const fill = main ? HOT : DARK, ink = main ? DARK : INK, soft = main ? '#3b120a' : '#b9b3c4', cx = w - (narrow ? 38 : 48), cy = h / 2;
    return svg(w, h, `<style>.a{animation:a 1.8s ease-in-out infinite}@keyframes a{50%{transform:translateY(5px)}}@media (prefers-reduced-motion:reduce){.a{animation:none}}</style>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="${fill}" stroke="${main ? HOT : '#4a4757'}" stroke-width="1.5"/>
<text x="${narrow ? 20 : 28}" y="${narrow ? 41 : 38}" font-size="${narrow ? 21 : 23}" font-weight="700" fill="${ink}" letter-spacing="-.3">${title}</text>
<text x="${narrow ? 20 : 28}" y="${narrow ? 66 : 63}" font-size="${narrow ? 14.5 : 15.5}" fill="${soft}">${narrow ? narrowSub : sub}</text>
<circle cx="${cx}" cy="${cy}" r="20" fill="${main ? DARK : HOT}"/><path class="a" d="M${cx - 8} ${cy - 6}l8 8 8-8" fill="none" stroke="${main ? HOT : DARK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`);
}
export const bars = {
    projects: { title: 'Browse all projects', sub: 'My project history, newest first, with the story, code and demo of each one', narrowSub: 'History, stories, code and demos', main: true },
    system: { title: 'See them as one system', sub: 'The same projects stacked in layers, from the language model down to the process', narrowSub: 'From the model down to the process' },
};

const order = ['Kaven', 'IndicLens', 'DermaSense', 'OmniStream', 'SimNet', 'NewsGauge', 'FlexQL', 'Lazy Planner', 'LinkVault', 'SyncText', 'MyTerm'];
const cap = (t) => t[0].toUpperCase() + t.slice(1);
export const history = `| When | Project |
| :-- | :-- |
${order.map((name) => {
    const p = projects.find((x) => x.name === name);
    const what = p.name === 'FlexQL' ? p.what.replace('You are using it now.', `It is the terminal above.`) : p.what;
    const links = [`[Read the story](${HOME}/work/${p.slug}/)`, `[Code](${GH}/${p.repo})`, p.name === 'FlexQL' ? `[Run it](${HOME}/flexql/)` : p.live && `[Live demo](${p.live})`].filter(Boolean).join(' · ');
    return `| ${cap(p.built).replace(', ', ',<br>')} | **${p.name}**: ${p.result}<br>${what}<br>${links} |`;
}).join('\n')}`;
