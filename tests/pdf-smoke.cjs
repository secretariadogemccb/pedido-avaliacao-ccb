// Teste automatizado do preenchimento vetorial; execute: node tests/pdf-smoke.cjs
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
global.window = global;
global.Image = class { set src(value) { this.onload(); } };
global.fetch = async file => {
  const bytes = fs.readFileSync(path.resolve(root, file.split("?")[0]));
  return {ok:true, arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)};
};
vm.runInThisContext(fs.readFileSync(path.join(root, 'vendor/pdf-lib.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root, 'js/date.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root, 'js/pdf.js'), 'utf8'));
(async () => {
  const data = {tipo:'musico', nome:'João da Silva', congregacao:'Jardim Exemplo', instrumento:'Clarinete em Si♭', anciao:'José Antônio da Silva', cooperador:'Paulo de Souza', regional:'Pedro dos Santos', local:'Marcos Pereira', data:'18/12/2026', localidade:'Congregação Exemplo'};
  const issuedAt = new Date('2026-12-18T23:59:00-03:00');
  const context = {setTransform(){},clearRect(){},drawImage(){},fillText(){}};
  assert.deepEqual(await AvaliacaoPDF.preview({width:1263,height:1786,getContext:()=>context},data,issuedAt),[]);
  const drawn = [];
  const canvas = {width:1263,height:1786,getContext:()=>({...context,fillText(text,x,y){assert.equal(this.fillStyle,'#000000');drawn.push([text,x,y]);}})};
  await AvaliacaoPDF.preview(canvas,data,issuedAt);
  assert.equal(canvas.width,1263);
  assert.equal(canvas.height,1786);
  assert.equal(drawn.length,13);
  assert.deepEqual(drawn.slice(0,4).map(entry=>entry[0]),['Rio de Janeiro','18','dezembro','2026']);
  const regional = drawn.find(entry=>entry[0]===data.regional), local = drawn.find(entry=>entry[0]===data.local);
  assert.ok(regional && local && regional[2]<local[2]);
  assert.equal(drawn.some(entry=>/^(Regional|Local):/.test(entry[0])),false);
  assert.equal(AvaliacaoPDF.VERSION,'5.0.0');
  assert.equal(AvaliacaoPDF.cleanManager('Regional: Pedro dos Santos'),'Pedro dos Santos');
  assert.equal(AvaliacaoPDF.cleanManager('Encarregado local: Marcos Pereira'),'Marcos Pereira');
  assert.equal(AvaliacaoPDF.cleanManager('Local: '),'');
  drawn.length=0;
  await AvaliacaoPDF.preview(canvas,{...data,regional:'Regional: '+data.regional,local:'Local: '+data.local},issuedAt);
  assert.ok(drawn.some(entry=>entry[0]===data.regional));
  assert.ok(drawn.some(entry=>entry[0]===data.local));
  assert.equal(drawn.some(entry=>/^(Regional|Local):/.test(entry[0])),false);
  assert.ok(AvaliacaoPDF.filename(data).endsWith('-2-vias-v5.0.0.pdf'));
  for (const tipo of ['musico','organista']) {
    const bytes = await AvaliacaoPDF.create({...data, tipo, regional:'Regional: '+data.regional, local:'Local: '+data.local},issuedAt);
    const doc = await PDFLib.PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), 1);
    assert.ok(doc.getCreator().includes('v5.0.0'));
    const page = doc.getPage(0);
    await AvaliacaoPDF.preview(canvas,{...data,tipo},issuedAt);
    assert.equal(canvas.width,1263);
    assert.equal(canvas.height,1786);
    assert.ok(Math.abs(page.getWidth()-841.89)<0.1);
    assert.ok(Math.abs(page.getHeight()-595.276)<0.1);
    // As duas operações desenham a mesma carta já preenchida (mesma XObject).
    const contents = page.node.Contents();
    const ref = contents.get(0);
    const stream = doc.context.lookup(ref);
    const operators = PDFLib.decodePDFRawStream(stream).decode();
    const body = Buffer.from(operators).toString('ascii');
    const matches = [...body.matchAll(/(\/[^\s]+) Do/g)];
    assert.equal(matches.length,2);
    const xobjects = page.node.Resources().lookup(PDFLib.PDFName.of('XObject'));
    assert.equal(xobjects.get(PDFLib.PDFName.of(matches[0][1].slice(1))).toString(),xobjects.get(PDFLib.PDFName.of(matches[1][1].slice(1))).toString());
  }
  await AvaliacaoPDF.create({...data,regional:''},issuedAt);
  await AvaliacaoPDF.create({...data,local:''},issuedAt);
  await assert.rejects(AvaliacaoPDF.create({...data,regional:'',local:''}),/pelo menos um encarregado/);
  await assert.rejects(AvaliacaoPDF.create({...data,data:'31/02/2026'}),/data válida/);
  await assert.rejects(AvaliacaoPDF.create({...data,nome:''}),/nome completo/);
  await assert.rejects(AvaliacaoPDF.create({...data,regional:'W'.repeat(75)}),/longo demais/);
  console.log('OK: exportação dos dois modelos, prévia e validação de campos.');
})().catch(e=>{console.error(e);process.exit(1)});
