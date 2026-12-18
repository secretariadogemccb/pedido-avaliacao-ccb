// Teste automatizado do preenchimento vetorial; execute: node tests/pdf-smoke.cjs
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
global.window = global;
global.Image = class { set src(value) { this.onload(); } };
global.fetch = async file => {
  const bytes = fs.readFileSync(path.resolve(root, file));
  return {ok:true, arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)};
};
vm.runInThisContext(fs.readFileSync(path.join(root, 'vendor/pdf-lib.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root, 'js/pdf.js'), 'utf8'));
(async () => {
  const data = {tipo:'musico', nome:'João da Silva', congregacao:'Jardim Exemplo', instrumento:'Clarinete em Si♭', anciao:'José Antônio da Silva', cooperador:'Paulo de Souza', regional:'Pedro dos Santos', local:'Marcos Pereira', data:'2026-12-17', localidade:'Congregação Exemplo'};
  const context = {setTransform(){},clearRect(){},drawImage(){},fillText(){}};
  assert.deepEqual(await AvaliacaoPDF.preview({width:1263,height:1786,getContext:()=>context},data),[]);
  for (const tipo of ['musico','organista']) {
    const bytes = await AvaliacaoPDF.create({...data, tipo});
    const doc = await PDFLib.PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), 1);
    assert.ok(doc.getPage(0).getWidth() > doc.getPage(0).getHeight());
  }
  await assert.rejects(AvaliacaoPDF.create({...data,nome:''}),/nome completo/);
  await assert.rejects(AvaliacaoPDF.create({...data,regional:'W'.repeat(75)}),/longo demais/);
  console.log('OK: exportação dos dois modelos, prévia e validação de campos.');
})().catch(e=>{console.error(e);process.exit(1)});
