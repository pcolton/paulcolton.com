// Package the standalone Kyoto walkthrough for Pages. Only this viewer requests
// its assets. Keep the offline copy and the original static viewer intact.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { kyotoSource } from './kyoto-source.mjs';
import { createHash } from 'node:crypto';

const root = new URL('../docs/3d/kyoto/walkthrough/', import.meta.url);
const source = kyotoSource('Kyoto-Walk.html');
let html = await readFile(source, 'utf8');
const files = new Map();

// Serve the compressed bytes directly instead of embedding base64 in the page.
html = html.replace(/<script type="application\/octet-stream" id="asset-([\w-]+)">([A-Za-z0-9+/=]+)<\/script>/g,
    (_, key, encoded) => {
        if (files.has(key)) throw new Error('Duplicate asset ' + key);
        files.set(key, Buffer.from(encoded, 'base64'));
        return '';
    });
const assets = {};
let size = 0;
for (const key of ['city','forest','floor','west','east','temple','vol','Stone','Bark','Relief','dawn']) {
    const bytes = files.get(key);
    if (!bytes) throw new Error('Missing asset ' + key);
    const image = bytes.toString('ascii', 8, 12) === 'WEBP';
    if (!image && bytes.readUInt16BE() !== 0x1f8b) throw new Error('Unknown asset ' + key);
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    assets[key] = 'assets/' + key + (image ? '.webp' : '.bin') + '?v=' + hash;
    size += bytes.length;
}
if (files.size !== Object.keys(assets).length) throw new Error('Unexpected viewer assets');

function replaceOnce(anchor, value) {
    if (html.indexOf(anchor) < 0 || html.indexOf(anchor) !== html.lastIndexOf(anchor))
        throw new Error('Expected one viewer anchor ' + anchor);
    html = html.replace(anchor, () => value);
}
replaceOnce('<link rel="icon" href="data:,">', `<link rel="icon" type="image/svg+xml" href="../../mark.svg">
<meta name="description" content="Walk through old Kyoto after rain, between cherry blossoms and lanterns.">
<meta property="og:image" content="https://paulcolton.com/3d/kyoto.webp">`);
replaceOnce('</style>', `#gallery{
  position:fixed;top:calc(16px + env(safe-area-inset-top));left:calc(16px + env(safe-area-inset-left));
  display:inline-flex;align-items:center;gap:4px;padding:0 15px 0 10px;min-height:44px;
  color:#fffdf9;font-weight:500;text-decoration:none;border-radius:24px;
  background:#181416c9;box-shadow:0 3px 20px #0002,inset 0 0 0 1px #fff2;
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);touch-action:manipulation
}
#gallery:hover{background:#33292be6}
#gallery:focus-visible{outline:2px solid #ffcbb6;outline-offset:2px}
@media (pointer:fine){
  #tools[data-idle]:not([hidden]) ~ #gallery:not(:focus):not(:hover){opacity:0;pointer-events:none}
}
</style>`);
replaceOnce('</nav>', `</nav>
<a id="gallery" href="../preview/" aria-label="Back to previews">
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>Previews
</a>`);
replaceOnce('!locked()&&e.clientY>innerHeight-100','!locked()&&(e.clientY<90||e.clientY>innerHeight-100)');

const start = html.indexOf('function decode(name){');
const end = html.indexOf('async function inflate(name){');
if (start < 0 || end <= start) throw new Error('Unexpected walkthrough loader');
html = html.slice(0, start) + `const assets=${JSON.stringify(assets,null,2)};
let loaded=0;
async function decode(name){
    const response=await fetch(assets[name]);
    if(!response.ok)throw Error('Could not load Kyoto. Please reload the page.');
    const data=await response.arrayBuffer();
    loaded+=data.byteLength;
    if(document.body.dataset.state!=='error'){
        message.textContent=loaded===${size}?'Preparing the street…':'Loading Kyoto · '+Math.floor(100*loaded/${size})+'%';
    }
    return data;
}
` + html.slice(end);
replaceOnce('render=await renderer(gl);','loaded=0;\n        render=await renderer(gl);');
replaceOnce('new Blob([decode(key)]', 'new Blob([await decode(key)]');
replaceOnce('new Blob([decode(name)]', 'new Blob([await decode(name)]');
replaceOnce('role="status">Preparing the street…', 'role="status">Loading Kyoto…');

await mkdir(new URL('assets/', root), {recursive:true});
for (const [key, bytes] of files) {
    await writeFile(new URL(assets[key].split('?')[0], root), bytes);
}
await writeFile(new URL('index.html', root), html.trimEnd() + '\n');
console.log('Packaged Kyoto walkthrough with', files.size, 'assets and', size, 'bytes');
