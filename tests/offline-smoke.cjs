// Simula instalação, atualização de cache antigo e operação offline.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const scope = 'https://example.test/repositorio/';
const otherScope = 'https://example.test/outro/';
const version = '5.0.0';
const events = Object.create(null), stores = new Map();
let network = true, claimed = false, skipped = false;
const absolute = key => new URL(typeof key==='string'?key:key.url,scope).href;
const asset = url => {
  const relative = new URL(url).pathname.slice(new URL(scope).pathname.length);
  return new Response(fs.readFileSync(path.resolve(root,relative || 'index.html')));
};
class MockCache {
  constructor(){this.entries = new Map();}
  async addAll(keys){for(const key of keys)this.entries.set(absolute(key),asset(absolute(key)));}
  async match(key){return this.entries.get(absolute(key))?.clone();}
  async put(key,response){this.entries.set(absolute(key),response);}
  async keys(){return [...this.entries.keys()].map(url=>new Request(url));}
  async delete(key){return this.entries.delete(absolute(key));}
}
const caches = {
  open:async name=>{ if(!stores.has(name)) stores.set(name,new MockCache());return stores.get(name);},
  keys:async()=>[...stores.keys()],
  delete:async name=>stores.delete(name)
};
const self = {location:{origin:'https://example.test'},registration:{scope},clients:{claim:async()=>{claimed=true;}},skipWaiting:async()=>{skipped=true;},addEventListener:(event,handler)=>events[event]=handler};
vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),{self,caches,URL,Request,Response,Set,fetch:async request=>{if(!network)throw Error('offline');return asset(absolute(request));}});
(async()=>{
  let pending;
  const legacy = await caches.open('cartas-ccb-v3.0.0');
  await legacy.put(scope+'index.html',new Response('HTML antigo'));
  await legacy.put(otherScope+'index.html',new Response('outro repositório'));
  await (await caches.open('cartas-ccb-v4.0.0:'+scope)).put(scope+'index.html',new Response('HTML antigo'));
  await (await caches.open('cartas-ccb-v2.0.0:'+otherScope)).put(otherScope+'index.html',new Response('outro app'));
  events.install({waitUntil:p=>pending=p});await pending;
  events.activate({waitUntil:p=>pending=p});await pending;
  assert.ok(skipped && claimed);
  assert.equal(await legacy.match(scope+'index.html'),undefined);
  assert.ok(await legacy.match(otherScope+'index.html'));
  assert.ok(!stores.has('cartas-ccb-v4.0.0:'+scope));
  assert.ok(stores.has('cartas-ccb-v2.0.0:'+otherScope));
  network=false;
  const get = async (relative,mode='cors')=>{
    pending=undefined;
    events.fetch({request:{url:scope+relative,method:'GET',mode},respondWith:p=>pending=p});
    assert.ok(pending,'recurso sem cache: '+relative);
    const res=await pending;assert.equal(res.ok,true);return res;
  };
  for(const resource of ['js/app.js','js/date.js','js/pdf.js','css/style.css','vendor/pdf-lib.js','assets/modelo-musico.pdf','assets/modelo-organista.pdf','assets/previa-organista.png','assets/previa-musico.png','assets/logo.png','assets/icon-192.png','assets/icon-512.png','manifest.webmanifest']) await get(resource+'?v='+version);
  for(const index of ['', 'index.html?v='+version, 'index.html?v='+version+'&atualizado=123']) assert.ok((await (await get(index,'navigate')).text()).includes('name="app-version" content="5.0.0"'));
  assert.ok(await get('atualizar-v5.html'));
  assert.ok(await get('atualizar-v4.html'));
  pending=undefined;
  events.fetch({request:{url:scope+'foo',method:'GET',mode:'cors'},respondWith:p=>pending=p});
  assert.equal(pending,undefined);
  console.log('OK: cache v5 versionado, remoção controlada do legado, navegação e recursos offline.');
})().catch(e=>{console.error(e);process.exit(1)});
