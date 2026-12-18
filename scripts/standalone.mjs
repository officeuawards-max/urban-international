import { readFile, readdir, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const media = new URL('media/', dist);
const mimeTypes = { gif: 'image/gif', jpg: 'image/jpeg', png: 'image/png', ttf: 'font/ttf', webp: 'image/webp' };
const filenames = (await readdir(media)).filter(name => mimeTypes[name.split('.').at(-1)]);
const sources = await Promise.all(filenames.map(async name => {
  const contents = await readFile(new URL(name, media));
  const mimeType = mimeTypes[name.split('.').at(-1)];
  return ['/media/' + name, 'data:' + mimeType + ';base64,' + contents.toString('base64')];
}));

function embedMedia(content) {
  for (const [path, dataUrl] of sources) content = content.replaceAll(path, dataUrl);
  return content;
}

let page = await readFile(new URL('index.html', dist), 'utf8');
const scriptTag = page.match(/<script type="module"[^>]+src="([^"]+)"[^>]*><\/script>/);
const styleTag = page.match(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/);
if (!scriptTag || !styleTag) throw new Error('The standalone page needs one bundled script and one stylesheet.');

const [script, styles, license] = await Promise.all([
  readFile(new URL(scriptTag[1].slice(1), dist), 'utf8'),
  readFile(new URL(styleTag[1].slice(1), dist), 'utf8'),
  readFile(new URL('../src/components/react-bits-LICENSE.md', import.meta.url), 'utf8'),
]);

page = page
  .replace(scriptTag[0], () => '<script type="module">' + embedMedia(script).replaceAll('</script', '<\\/script') + '</script>')
  .replace(styleTag[0], () => '<style>' + embedMedia(styles) + '</style>')
  .replace('</head>', () => '<!-- React Bits Fade Content\n' + license + '\n-->\n</head>');

await writeFile(new URL('URBAN International.html', dist), page);

