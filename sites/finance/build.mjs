import {readFileSync} from 'node:fs'
const read = name => readFileSync(new URL(name, import.meta.url),'utf8')
const html = read('index.html')
process.stdout.write(read('worker.mjs').replace("import html from './index.html'", () => 'const html='+JSON.stringify(html)+';'))
