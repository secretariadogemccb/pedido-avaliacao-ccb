// Teste de integração simulado do formulário, geração e prévia (sem navegador).
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
for (const id of ['today','view-one','view-two']) assert.ok(!html.includes('id="'+id+'"'));
const inputs = new Map();
function element(id) {
  return {id,value:'',hidden:false,disabled:false,listeners:{},classList:{add(){},remove(){}},attrs:{},
    addEventListener(event,fn){(this.listeners[event]??=[]).push(fn);},
    async dispatch(event,ev={}){for(const fn of this.listeners[event]??[])await fn({preventDefault(){},...ev});},
    setCustomValidity(v){this.validityMessage=v;},reportValidity(){return !this.validityMessage;},
    setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end;},focus(){},
    setAttribute(attr,value){this.attrs[attr]=value;},removeAttribute(attr){delete this.attrs[attr];delete this[attr];},
    click(){this.clicked=true;},scrollIntoView(){},close(){},showModal(){},selectionStart:0,selectionEnd:0};
}
for(const m of html.matchAll(/\bid="([^"]+)"/g))inputs.set(m[1],element(m[1]));
const form = inputs.get('form-avaliacao');
const radios = [{value:'musico',checked:false},{value:'organista',checked:false}];
Object.defineProperty(radios,'value',{get(){return radios.find(r=>r.checked)?.value??'';}});
form.elements={namedItem:key=>key==='tipo'?radios:inputs.get(key)};
form.querySelector=()=>({focus(){}});
const canvas=inputs.get('pdf-preview');
const drawings=[];
canvas.getContext=()=>({setTransform(){},clearRect(){},drawImage(){},fillText(text){drawings.push(text);}});
const store=new Map([['cartas-ccb:pedido-avaliacao:v1',JSON.stringify({tipo:'musico',nome:'João Exemplo',congregacao:'Jardim Exemplo',instrumento:'Clarinete',anciao:'José Exemplo',cooperador:'Paulo Exemplo',regional:'Regional: Pedro Exemplo',local:'Local: Marcos Exemplo',data:'31/12/2026',localidade:'Congregação Exemplo'})]]);
const document={getElementById(id){assert.ok(inputs.has(id),'elemento inexistente: '+id);return inputs.get(id);},querySelector(){return element('dot');},addEventListener(){},hidden:false};
const frames=new Map();let nextFrame=0;
const sandbox={document,navigator:{onLine:false},location:{protocol:'file:',hostname:''},localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)},requestAnimationFrame:fn=>{frames.set(++nextFrame,fn);return nextFrame;},cancelAnimationFrame:id=>frames.delete(id),setInterval(){},scrollTo(){},addEventListener(){},Blob,URL,Date,Intl,setTimeout,clearTimeout,ArrayBuffer,Uint8Array,Uint16Array,Uint32Array,DataView,console,Image:class{set src(v){this.onload();}},fetch:async file=>{const b=fs.readFileSync(path.resolve(root,file.split('?')[0]));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};}};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
const ctx=vm.createContext(sandbox);
for(const f of ['vendor/pdf-lib.js','js/date.js','js/pdf.js','js/app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
async function flush(){for(const [id,fn] of [...frames]){frames.delete(id);fn();}await new Promise(r=>setImmediate(r));}
(async()=>{
  await flush();
  assert.equal(canvas.width,1263);
  assert.equal(canvas.height,1786);
  assert.equal(inputs.get('data').value,'31/12/2026');
  assert.equal(inputs.get('regional').value,'Pedro Exemplo');
  assert.equal(inputs.get('local').value,'Marcos Exemplo');
  await form.dispatch('submit');
  await flush();
  assert.equal(inputs.get('form-error').hidden,true,inputs.get('form-error').textContent);
  assert.equal(inputs.get('pdf-result').hidden,false);
  assert.equal(inputs.get('download-pdf').clicked,true);
  assert.ok(inputs.get('download-pdf').download.endsWith('-2-vias-v5.0.0.pdf'));
  assert.equal(canvas.width,1263);
  assert.equal(canvas.height,1786);
  const blob=await (await fetch(inputs.get('download-pdf').href)).arrayBuffer();
  const doc=await sandbox.PDFLib.PDFDocument.load(blob);
  assert.equal(doc.getPageCount(),1);
  const page=doc.getPage(0);
  assert.ok(Math.abs(page.getWidth()-841.89)<0.1);
  assert.ok(Math.abs(page.getHeight()-595.276)<0.1);
  assert.equal([...Buffer.from(sandbox.PDFLib.decodePDFRawStream(doc.context.lookup(page.node.Contents().get(0))).decode()).toString('ascii').matchAll(/\/[^\s]+ Do/g)].length,2);
  await inputs.get('confirm-reset').dispatch('click');
  await flush();
  assert.equal(canvas.width,1263);
  assert.equal(canvas.height,1786);
  assert.equal(inputs.get('data').value,'');
  assert.equal(inputs.get('pdf-result').hidden,true);
  console.log('OK: formulário sem botões antigos, restauração, geração A4 com duas vias, prévia fixa e reset.');
})().catch(e=>{console.error(e);process.exit(1)});
