import {existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'

// Only the local deployment gets private content. Never place it in the public source tree.
const personal=existsSync('personal')
const config=JSON.parse(readFileSync(personal?'personal/wrangler.jsonc':'wrangler.jsonc','utf8'))
config.main='./worker.js'
config.assets.directory='./.runtime/site'
mkdirSync('.runtime/site',{recursive:true})
for(const file of readdirSync('site')){
 const folder=personal && ['items.js','plan.js'].includes(file)?'personal':'site'
 copyFileSync(folder+'/'+file,'.runtime/site/'+file)
}
// Version the actual deployed files, including any private menu overrides.
const index='.runtime/site/index.html'
const html=readFileSync(index,'utf8').replace(/(src|href)=["']?\/?([\w.-]+\.(?:js|css))["']?(?=[\s>])/g,(_,attr,file)=>{
 const version=createHash('sha256').update(readFileSync('.runtime/site/'+file)).digest('hex').slice(0,12)
 return `${attr}="/${file}?v=${version}"`
})
writeFileSync(index,html)
writeFileSync('wrangler.local.jsonc',JSON.stringify(config,null,2))
console.log(personal?'Using local personal content':'Using sample content')
