// Simula instalação e requisição offline do Service Worker com arquivos do projeto.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const scope = 'https://example.test/repositorio/';
const events = Object.create(null), storage = new Map();
let network = true;
const absolute = key => new URL(typeof key === 'string' ? key : key.url, scope).href;
const cache = {
  async addAll(keys) { for (const key of keys) {const relative = absolute(key).slice(scope.length);const p = relative || 'index.html';storage.set(absolute(key), new Response(fs.readFileSync(path.resolve(root,p))));} },
  async match(key) {return storage.get(absolute(key));},
  async put(key, response) {storage.set(absolute(key), response);}
};
const self = {location:{origin:'https://example.test'},registration:{scope},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(event,handler)=>events[event]=handler};
const caches = {open:async()=>cache,keys:async()=>[],delete:async()=>true};
vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'), {self,caches,URL,Request,Response,fetch:async()=>{if(!network)throw Error('offline');return new Response('online');}});
(async()=>{
 let pending;
 events.install({waitUntil:p=>pending=p});await pending;
 events.activate({waitUntil:p=>pending=p});await pending;
 network=false;
 for (const resource of ['index.html','js/app.js','js/date.js','vendor/pdf-lib.js','assets/modelo-musico.pdf','assets/modelo-organista.pdf','assets/previa-organista.png','assets/previa-musico.png','assets/logo.png','assets/icon-192.png','assets/icon-512.png']) {
   events.fetch({request:{url:scope+resource,method:'GET'},respondWith:p=>pending=p});
   assert.equal((await pending).ok,true);
 }
 console.log('OK: instalação do cache e recursos servidos sem rede (simulação).');
})().catch(e=>{console.error(e);process.exit(1)});
