// local check of a few overlay frames on the demo props (one bundle, one browser): node stills.mjs <outdir> [frames...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const out = process.argv[2]; const frames = process.argv.slice(3).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const props = process.env.PROPS ? JSON.parse((await import('node:fs')).readFileSync(process.env.PROPS, 'utf8')) : undefined;
const comp = await selectComposition({serveUrl, id: 'Episode', inputProps: props});
for (const f of frames) {
  await renderStill({composition: comp, serveUrl, output: path.join(out, `f${f}.jpg`), frame: f, imageFormat: 'jpeg', inputProps: props});
  console.log('still', f);
}
