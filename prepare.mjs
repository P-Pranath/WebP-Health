import {existsSync, mkdirSync, readFileSync, copyFileSync, writeFileSync, readdirSync} from 'node:fs'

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
writeFileSync('wrangler.local.jsonc',JSON.stringify(config,null,2))
console.log(personal?'Using local personal content':'Using sample content')
