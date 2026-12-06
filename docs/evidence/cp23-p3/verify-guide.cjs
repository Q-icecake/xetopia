const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const {parseAst} = require('node:module').createRequire(path.resolve('game/world/package.json'))('rolldown/parseAst');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
function sections(html) {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  const core = scripts.find(s => s.includes('const AkariCore'));
  const data = scripts.find(s => s.includes('AKARI_DATA') && !s.includes('function afterRuleChange'));
  const ui = scripts.find(s => s.includes('function afterRuleChange'));
  function between(a, b) {
    const i = ui.indexOf(a), j = ui.indexOf(b, i + a.length);
    if (i < 0 || j < 0) throw Error('Missing section boundary');
    return ui.slice(i, j);
  }
  return Object.fromEntries(Object.entries({
    embeddedData:data, validator:core, helpText:between('const HELP=', 'function helpBox'),
    helpArea:between('function helpArea(', 'function checkSummary('),
    boardActions:between('function toggle(', "root.addEventListener('click'")
  }).map(([k,s])=>[k,sha(s.replace(/\r\n/g,'\n'))]));
}
function fromBundle(id) {
  const dir=path.join('game/checkpoints',id,'assets');
  const strings=[];
  function visit(n) {
    if(!n||typeof n!=='object')return;
    const value=n.type==='Literal'?n.value:n.type==='TemplateElement'?n.value.cooked:null;
    if(typeof value==='string' && value.includes('function afterRuleChange') && value.includes('const AkariCore'))strings.push(value);
    for(const child of Object.values(n))if(typeof child==='object')visit(child);
  }
  for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.js'))) {
    const src=fs.readFileSync(path.join(dir,name),'utf8');
    if(src.includes('function afterRuleChange'))visit(parseAst(src));
  }
  if(!strings.length)throw Error('No bundled guide');
  return sections(strings.sort((a,b)=>a.length-b.length)[0]);
}
const old=fromBundle('cp23-p2'),current=fromBundle('cp23-p3');
const source=sections(fs.readFileSync('game/minigames/guides/akari/guide-fragment.html','utf8'));
if(JSON.stringify(old)!==JSON.stringify(current)||JSON.stringify(source)!==JSON.stringify(current))throw Error('Protected section changed');
console.log(JSON.stringify({sameInBothSealedBundlesAndSource:true,sha256:current}));
