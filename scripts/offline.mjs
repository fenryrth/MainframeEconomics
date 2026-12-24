import { readFileSync, writeFileSync } from 'node:fs'

const read = path => readFileSync('dist/' + path, 'utf8')
const page = read('index.html')
const script = /<script type="module" crossorigin src="\/(assets\/[^"]+\.js)"><\/script>/
const style = /<link rel="stylesheet" crossorigin href="\/(assets\/[^"]+\.css)">/
if (!script.test(page) || !style.test(page)) throw Error('Expected the Vite script and stylesheet')
const offline = page
  .replace(script, (_, path) => '<script type="module">' + read(path).replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(style, (_, path) => '<style>' + read(path) + '</style>')
  .replace('<head>', '<head>\n    <!-- Mainframe Economics · AGPL-3.0 · Source and license: https://github.com/fenryrth/MainframeEconomics/tree/codex/terminal-freight -->')
  .replace('</body>', () => '<script type="text/plain" id="license">' + readFileSync('LICENSE', 'utf8') + '</script>\n  </body>')
writeFileSync('dist/Mainframe-Economics.html', offline)
