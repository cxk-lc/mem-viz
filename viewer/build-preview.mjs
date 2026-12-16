import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [tracePath, outPath] = process.argv.slice(2);
if (!tracePath || !outPath) {
  console.error('usage: node build-preview.mjs <trace.json> <out.html>');
  process.exit(1);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const template = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const trace = fs.readFileSync(tracePath, 'utf8').replace(/</g, '\\u003c');
const html = template.replace('/*__TRACE_DATA__*/', () => trace);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html);
console.log('preview ->', outPath);
