// Run with Node.js after rebuilding the standalone viewer in the Kyoto project.
// Keep its embedded light map, geometry and shaders intact.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { kyotoSource } from './kyoto-source.mjs';

const source = kyotoSource('Kyoto.html');
const destination = new URL('../docs/3d/kyoto/index.html', import.meta.url);
const domain = (await readFile(new URL('../docs/CNAME', import.meta.url), 'utf8')).trim();
if (!/^[a-z0-9.-]+$/i.test(domain)) throw new Error('Invalid public domain in docs/CNAME');
let html = await readFile(source, 'utf8');

// Require an unambiguous match so upstream viewer changes fail loudly.
function replaceOnce(anchor, replacement) {
    if (html.indexOf(anchor) < 0 || html.indexOf(anchor) !== html.lastIndexOf(anchor)) {
        throw new Error('Expected exactly one viewer anchor: ' + anchor);
    }
    html = html.replace(anchor, () => replacement);
}

replaceOnce('<link rel="icon" href="data:,">', `<link rel="icon" type="image/svg+xml" href="../mark.svg">
<meta name="description" content="Explore a Kyoto street after rain in four views, from the final image to the depth of the scene.">
<meta property="og:type" content="website">
<meta property="og:title" content="Kyoto · After Rain">
<meta property="og:site_name" content="3D Explorations">
<meta property="og:url" content="https://${domain}/3d/kyoto/">
<meta property="og:image" content="https://${domain}/3d/kyoto.webp">
<meta property="og:image:alt" content="Pink cherry blossoms frame a five-story pagoda along a Kyoto street after rain.">
<meta name="twitter:card" content="summary_large_image">`);

// Keep the controls available when the image leaves space for them.
// On zoom or rotation the idle behavior follows the current canvas bounds.
replaceOnce('nav[data-idle]', 'nav[data-idle]:not([data-room])');
replaceOnce("        art.style.height=height+'px';", `        art.style.height=height+'px';
        tools.toggleAttribute('data-room',(h-height)/2 >= 120);`);

replaceOnce('</style>', `#gallery{
  position:fixed;top:calc(16px + env(safe-area-inset-top));left:calc(16px + env(safe-area-inset-left));
  display:inline-flex;align-items:center;gap:4px;padding:0 15px 0 10px;min-height:38px;
  color:#fffdf9;font-weight:500;text-decoration:none;border-radius:24px;
  background:#181416c9;box-shadow:0 3px 20px #0002,inset 0 0 0 1px #fff2;
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);touch-action:manipulation
}
#gallery:hover{background:#33292be6}
#gallery:focus-visible{outline:2px solid #ffcbb6;outline-offset:2px}
body:has(#tools[data-idle]:not([data-room]):not([hidden]):not(:focus-within):not(:hover)) #gallery:not(:focus):not(:hover){opacity:0;pointer-events:none}
@media (pointer:coarse){#gallery{min-height:44px}}
@media (max-width:680px){#status{top:calc(72px + env(safe-area-inset-top));max-width:94vw;white-space:normal;text-align:center;width:max-content}}
</style>`);

replaceOnce('</main>', `</main>
<a id="gallery" href="./preview/" aria-label="Back to previews">
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>Previews
</a>`);

replaceOnce('let view, mode=0,', `const galleryViews=['final','materials','clay','depth'];
const initialView=Math.max(0,galleryViews.indexOf(new URLSearchParams(location.search).get('view')));
function updateGalleryLink(i){
    $('gallery').setAttribute('href','./preview/?view='+galleryViews[i]);
}
updateGalleryLink(initialView);
let view, mode=initialView,`);
replaceOnce('    view.setMode(i);', `    view.setMode(i);
    updateGalleryLink(i);`);

await mkdir(new URL('.', destination), {recursive:true});
await writeFile(destination, html.trimEnd() + '\n');
console.log('Prepared docs/3d/kyoto/index.html');
