import fs from 'node:fs';
import path from 'node:path';
import { preview } from './template.mjs';

const [tracePath, outPath] = process.argv.slice(2);
if (!tracePath || !outPath) {
  console.error('usage: node build-preview.mjs <trace.json> <out.html>');
  process.exit(1);
}
const html = preview(JSON.parse(fs.readFileSync(tracePath,'utf8')));
fs.mkdirSync(path.dirname(outPath), { recursive:true });
fs.writeFileSync(outPath, html);
console.log('preview ->',outPath);
