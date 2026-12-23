import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const root=fileURLToPath(new URL('..',import.meta.url))
const read=file=>readFile(path.join(root,file),'utf8')
const output=path.join(root,'dist','pelican-ride.html')

// A single file avoids cross-origin restrictions on textures and fonts under file:.
async function bundle(entry) {
  const result=await build({
    absWorkingDir:root,entryPoints:[entry],write:false,bundle:true,
    loader:{'.webp':'dataurl','.woff':'dataurl','.woff2':'dataurl'},
    minify:true,format:'iife',charset:'utf8',target:['es2019','chrome90','safari15'],
    legalComments:'inline',sourcemap:false
  })
  if(result.outputFiles.length!==1)throw Error('Unexpected extra output for '+entry)
  return result.outputFiles[0].text
}
const notices=['LICENSE','licenses/three.txt','licenses/baloo-2.txt','licenses/noto-sans-sc.txt']
const [template,css,script,licenses]=await Promise.all([
  read('src/index.html'),bundle('src/style.css'),bundle('src/main.js'),
  Promise.all(notices.map(async name=>name+'\n'+await read(name)))
])
// Replacement callbacks keep literal dollar signs in minified code intact.
const page=template
  .replace('/* GAME_STYLE */',()=>css)
  .replace('/* GAME_SCRIPT */',()=>script)
  .replace('<!-- LICENSES -->',()=>'<script type="text/plain" id="licenses">\n'+licenses.join('\n\n')+'</script>')
if(/GAME_(SCRIPT|STYLE)|<!-- LICENSES -->/.test(page)||!page.includes(script)||!page.includes(css))
  throw Error('Missing inline resource')
await mkdir(path.dirname(output),{recursive:true})
await writeFile(output,page)
console.log('dist/pelican-ride.html', (Buffer.byteLength(page)/1048576).toFixed(2), 'MiB')
