import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {transformSync} from 'esbuild';
import {runnerState10,grayBounds10,protectedBounds10} from './runner-state10.ts';
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.resolve(dir,'../../out/v00-draft10');
// Transpile existing local TSX in memory; no build outputs, hooks, installs or browser mutations.
const cache=new Map();
function load(file){
 file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;
 const module={exports:{}};cache.set(file,module);const local=createRequire(file);
 const require=specifier=>{
  if(!specifier.startsWith('.'))return local(specifier);
  const base=path.resolve(path.dirname(file),specifier);
  const target=[base,base+'.tsx',base+'.ts'].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile());
  assert.ok(target,specifier);return /\.tsx?$/.test(target)?load(target):local(target);
 };
 const {code:outputText}=transformSync(fs.readFileSync(file,'utf8'),{loader:file.endsWith('.tsx')?'tsx':'ts',format:'cjs',jsx:'automatic',target:'es2022'});
 vm.runInNewContext('(function(require,module,exports){'+outputText+'\n})',{console},{filename:file})(require,module,module.exports);
 return module.exports;
}
const {Stadium10}=load(path.join(dir,'Stadium10.tsx')),{Stadium9}=load(path.join(dir,'Stadium9.tsx')),{Stadium8}=load(path.join(dir,'Stadium8.tsx'));
const {X}=load(path.join(dir,'../shared/Comic.tsx')),{Runner8}=load(path.join(dir,'Art8.tsx'));
function xCount(node){
 if(!node||typeof node!=='object')return 0;
 if(Array.isArray(node))return node.reduce((s,n)=>s+xCount(n),0);
 if(node.type===X)return 1;
 if([Stadium10,Stadium9,Stadium8,Runner8].includes(node.type))return xCount(node.type(node.props));
 return xCount(node.props?.children);
}
const normalize=node=>JSON.stringify(node,(_,v)=>typeof v==='function'?'component:'+v.name:v);
const rows=[],overlaps=[];
for(let f=100;f<190;f++){
 const state=runnerState10(f),tree=Stadium10({f}),original=f<105?Stadium8({f}):Stadium9({f});
 const count=xCount(tree);assert.equal(count,1,'Actual JSX layer tree X count at '+f);
 const a=tree.props.children,b=original.props.children;
 // All outer visual layers and the entire track/award SVG remain byte-identical serialized JSX.
 assert.equal(normalize(a.filter((_,i)=>i!==1)),normalize(b.filter((_,i)=>i!==1)),'Unchanged outer art '+f);
 assert.equal(normalize(a[1].props.children[0]),normalize(b[1].props.children[0]),'Unchanged stadium SVG '+f);
 const xProps=a[1].props.children[1].props.children.props.children.props;
 for(const key of ['x','foot','size','angle'])assert.equal(xProps[key],state.x[key],'Rendered X geometry '+f);
 const boxes=protectedBounds10(f),gray=state.gray.map(r=>{
  const bounds=grayBounds10(r),intersects=[];
  for(const [name,b]of Object.entries(boxes))if(bounds.left<b.right&&bounds.right>b.left&&bounds.top<b.bottom&&bounds.bottom>b.top){intersects.push(name);overlaps.push({frame:f,i:r.i,name});}
  return {...r,bounds,intersects};
 });
 rows.push({frame:f,xCount:count,x:state.x,gray,protected:boxes});
}
assert.equal(overlaps.length,0,JSON.stringify(overlaps));
assert.equal(runnerState10(100).x.x,1097);assert.equal(runnerState10(125).x.x,1400);
assert.equal(runnerState10(145).gray[0].size,.7);
const result={status:'PASS',requiredRange:[100,165],checkedRange:[100,189],framesChecked:90,requiredFramesChecked:66,xCountMinimum:1,xCountMaximum:1,method:'Actual TSX React element tree, resolving Stadium and Runner8 components; rendered geometry shared with coordinate model; full transformed symbol SVG bounds and X sprite bounds plus 60px on every side',overlaps,nonCharacterLayersIdentical:true,rows};
const filename=path.join(out,'runner-check10.json'),body=JSON.stringify(result,null,2);
if(fs.existsSync(filename))assert.equal(fs.readFileSync(filename,'utf8'),body);else fs.writeFileSync(filename,body,{flag:'wx'});
console.log('PASS runners: actual JSX X count=1 at all 90 frames (required 66); 0 coordinate overlaps; all non-character stadium layers unchanged');
