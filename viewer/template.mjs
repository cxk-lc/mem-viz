import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\r\n/g,'\n');
const json = value => JSON.stringify(value).replace(/</g,'\\u003c');

// The server, downloaded files and the Pages site all use the same self-contained player.
export function preview(trace) {
  const pages = read('pages.html');
  return read('index.html')
    .replace('<link rel="stylesheet" href="../web/app.css">', () => '<style>'+read('../web/app.css')+'</style>')
    .replace(/<script src="\.\.\/web\/(\w+\.js)"><\/script>/g, (_,file) =>
      '<script>'+read('../web/'+file)+'</script>')
    .replace('<div id="app"></div>', () =>
      '<div id="app"></div><script type="application/json" id="page-template">'+json(pages)+'</script>')
    .replace('>/*__TRACE_DATA__*/<', () => '>'+json(trace)+'<');
}
