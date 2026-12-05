import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';

const out = process.argv[2] || 'dist/index.html';
const res = await build({
  entryPoints: ['src/main.js'], bundle: true, format: 'iife', minify: true,
  legalComments: 'none', target: 'es2020', write: false,
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const lic = (name, file) => `${name}\n${readFileSync(file, 'utf8').trim()}`;
const licenses = [
  'This file bundles the following third-party software:',
  '',
  lic('three.js r186 (https://threejs.org/) - MIT License', 'node_modules/three/LICENSE'),
  '',
  lic('anime.js v3.2.2 (https://animejs.com/) - MIT License', 'node_modules/animejs/LICENSE.md'),
  '',
  'Wombat pixel art routines are from games/kami-wombat in this repository (MIT License).',
].join('\n').replace(/\*\//g, '* /');
const html = readFileSync('template.html', 'utf8')
  .replace('/*__LICENSES__*/', `/*\n${licenses}\n*/`)
  .replace('/*__BUNDLE__*/', () => js);
mkdirSync(out.replace(/\/[^/]+$/, ''), { recursive: true });
writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0) + 'KB');
