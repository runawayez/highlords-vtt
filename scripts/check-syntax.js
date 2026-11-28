#!/usr/bin/env node
/* Valida a sintaxe de todos os scripts da aplicação, incluindo o <script> inline do index.html. */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const raiz = path.resolve(__dirname, '..');
let falhas = 0;

function arquivosJs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'vendor' ? [] : arquivosJs(p);
    return e.name.endsWith('.js') || e.name.endsWith('.cjs') ? [p] : [];
  });
}

for (const dir of ['p2p/assets', 'api', 'scripts', 'tests', 'browser-tests']) {
  const abs = path.join(raiz, dir);
  if (!fs.existsSync(abs)) continue;
  for (const arquivo of arquivosJs(abs)) {
    try {
      execFileSync(process.execPath, ['--check', arquivo], { stdio: 'pipe' });
    } catch (e) {
      falhas++;
      console.error('✗ ' + path.relative(raiz, arquivo) + '\n' + String(e.stderr || e.message));
    }
  }
}

const html = fs.readFileSync(path.join(raiz, 'p2p/index.html'), 'utf8');
const ini = html.lastIndexOf('<script>') + 8;
const fim = html.lastIndexOf('</script>');
try {
  if (ini < 8 || fim < ini) throw new Error('Script inline não encontrado');
  new Function(html.slice(ini, fim));
} catch (e) {
  falhas++;
  console.error('✗ p2p/index.html (script inline): ' + e.message);
}

if (falhas) {
  console.error(`\n${falhas} arquivo(s) com erro de sintaxe.`);
  process.exit(1);
}
console.log('Sintaxe OK.');
