/* Integração local com os modelos PDF. Não há envio de dados para servidor. */
(function () {
  'use strict';
  const VERSION = '4.0.0';
  const ASSET_VERSION = '?v=' + VERSION;
  const W = 841.8900146484375, H = 595.2760009765625, HALF = W / 2;
  const INK = '#000000';
  const PDF_INK = PDFLib.rgb(0,0,0);
  const TYPES = { musico: 'Músico', organista: 'Organista' };
  const FONT = PDFLib.StandardFonts.Helvetica;
  const labels = { nome: 'nome completo', congregacao: 'comum congregação', instrumento: 'instrumento e tonalidade', anciao: 'ancião', cooperador: 'cooperador oficial', regional: 'encarregado regional', local: 'encarregado local', data: 'data', localidade: 'localidade do teste' };
  const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ').normalize('NFC').replace(/♭/g, 'b').replace(/♯/g, '#');
  // Protege também os dados recuperados de versões antigas ou digitados com o prefixo.
  const cleanManager = value => clean(value).replace(/^(?:(?:encarregad[oa]\s+)?(?:regional|local)\s*[:：]\s*)+/i, '').trim();
  const dateBR = value => AvaliacaoDate.parse(value)?.br ?? '';
  const fontPromise = PDFLib.PDFDocument.create().then(doc => doc.embedFont(FONT));

  // Coordenadas em pontos, medidas sobre o modelo original da primeira via.
  // Uma única carta preenchida será incorporada, sem redimensionar, duas vezes.
  const specs = [
    // Campos de emissão no cabeçalho: a vírgula e os dois 'de' pertencem ao modelo original.
    {key:'cidade', x:182.9, y:55.0, width:73.0, size:7.8, min:6, center:true},
    {key:'diaEmissao', x:261.6, y:55.0, width:18.3, size:7.8, min:6, center:true},
    {key:'mesEmissao', x:291.9, y:55.0, width:71.4, size:7.8, min:6, center:true},
    {key:'anoEmissao', x:375.5, y:55.0, width:29.2, size:7.8, min:6, center:true},
    {key:'nome', x:19, y:112, width:382, size:9.3, min:6.5},
    {key:'congregacao', x:19, y:134, width:210, size:9.0, min:6.2},
    {key:'instrumento', x:236, y:134, width:165, size:9.0, min:6.2},
    {key:'anciao', x:31.5, y:339, width:171, size:9, min:6, center:true},
    {key:'cooperador', x:31.5, y:374.5, width:171, size:9, min:6, center:true},
    {key:'regional', x:31.5, y:401, width:171, size:8.1, min:5.8, center:true},
    {key:'local', x:31.5, y:409.7, width:171, size:8.1, min:5.8, center:true},
    {key:'data', x:19, y:498, width:77, size:9, min:7, center:true},
    {key:'localidade', x:102, y:498, width:239, size:9, min:6.2}
  ];

  // A mesma medida tipográfica controla a prévia e o PDF.
  function layout(data, font, strict, issuedAt = new Date()) {
    const entries = [];
    const issues = [];
    const values = {...data, regional:cleanManager(data.regional), local:cleanManager(data.local), ...AvaliacaoDate.issuance(issuedAt)};
    const both = Boolean(clean(values.regional) && clean(values.local));
    for (const spec of specs) {
      const value = spec.key === 'data' ? dateBR(values.data) : clean(values[spec.key]);
      if (!value) continue;
      const text = value;
      const y = spec.key === 'regional' && !both ? 409.7 : spec.y;
      let widthAtOne;
      try {
        font.encodeText(text);
        widthAtOne = font.widthOfTextAtSize(text, 1);
      } catch (_) {
        issues.push('O campo ' + labels[spec.key] + ' contém caracteres não disponíveis na fonte do PDF. Use letras, números e sinais comuns.');
        continue;
      }
      let size = Math.min(spec.size, spec.width / Math.max(widthAtOne, 0.001));
      if (size < spec.min) {
        issues.push('O campo ' + labels[spec.key] + ' está longo demais para o espaço disponível no PDF.');
        // Na prévia, mostre apenas a parte que cabe; nunca trunque silenciosamente no PDF.
        size = spec.min;
        entries.push({text: text.slice(0, Math.max(1, Math.floor(text.length * spec.width / (widthAtOne * size) - 1))) + '…', x: spec.x, y, size, width:spec.width});
        continue;
      }
      const x = spec.center ? spec.x + (spec.width - widthAtOne * size) / 2 : spec.x;
      entries.push({text, x, y, size, width:spec.width});
    }
    if (strict && issues.length) throw new Error(issues.join('\n'));
    return { entries, issues };
  }

  const images = Object.fromEntries(Object.keys(TYPES).map(type => {
    const im = new Image();
    const load = new Promise((resolve, reject) => { im.onload = () => resolve(im); im.onerror = () => reject(new Error('Não foi possível carregar a prévia.')); });
    im.src = './assets/previa-' + type + '.png' + ASSET_VERSION;
    return [type, load];
  }));

  async function preview(canvas, data, view = "one", issuedAt = new Date()) {
    const type = TYPES[data.tipo] ? data.tipo : 'musico';
    const [background, font] = await Promise.all([images[type], fontPromise]);
    const context = canvas.getContext('2d');
    const copies = view === 'two' ? 2 : 1;
    canvas.width = 1263 * copies;
    canvas.height = 1786;
    canvas.setAttribute?.('aria-label', copies === 2 ? 'Prévia de uma folha A4 com duas cartas preenchidas' : 'Prévia de uma carta preenchida');
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    const result = layout(data, font, false, issuedAt);
    const letterWidth = canvas.width / copies;
    for (let copy = 0; copy < copies; copy++) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(background, copy * letterWidth, 0, letterWidth, canvas.height);
      context.setTransform(letterWidth / HALF, 0, 0, canvas.height / H, copy * letterWidth, 0);
      context.fillStyle = INK;
      context.textBaseline = 'alphabetic';
      for (const entry of result.entries) {
        context.font = entry.size + 'px Arial, Helvetica, sans-serif';
        context.fillText(entry.text, entry.x, entry.y, entry.width);
      }
    }
    return result.issues;
  }

  async function create(data, issuedAt = new Date()) {
    if (!TYPES[data.tipo]) throw new Error('Selecione Músico ou Organista.');
    for (const key of Object.keys(labels).filter(key => key !== 'regional' && key !== 'local')) {
      if (!clean(data[key])) throw new Error('Preencha o campo ' + labels[key] + '.');
    }
    if (!cleanManager(data.regional) && !cleanManager(data.local)) throw new Error('Informe pelo menos um encarregado, regional ou local.');
    if (!dateBR(data.data)) throw new Error('Informe uma data válida.');
    const res = await fetch('./assets/modelo-' + data.tipo + '.pdf' + ASSET_VERSION);
    if (!res.ok) throw new Error('Não foi possível carregar o modelo PDF. Abra o sistema conectado uma primeira vez.');
    // Preenche apenas a primeira carta, preservando o conteúdo vetorial original.
    // Incorpora a MESMA carta preenchida duas vezes em uma única folha A4.
    // Isso garante identidade de dados e de posicionamento, independente do aparelho.
    const source = await PDFLib.PDFDocument.load(await res.arrayBuffer());
    const template = source.getPage(0), {width, height} = template.getSize();
    if (source.getPageCount() !== 1 || Math.abs(width - W) > 0.5 || Math.abs(height - H) > 0.5) {
      throw new Error('O modelo precisa ter uma folha A4 paisagem com duas cartas lado a lado.');
    }
    const font = await source.embedFont(FONT);
    const {entries} = layout(data, font, true, issuedAt);
    for (const entry of entries) {
      template.drawText(entry.text, {x: entry.x, y: height - entry.y, font, size: entry.size, color: PDF_INK});
    }
    await source.flush();
    const doc = await PDFLib.PDFDocument.create();
    const half = width / 2;
    const letter = await doc.embedPage(template, {left:0, bottom:0, right:half, top:height});
    const page = doc.addPage([width,height]);
    page.drawPage(letter, {x:0,y:0,width:half,height});
    page.drawPage(letter, {x:half,y:0,width:half,height});
    doc.setTitle('Pedido de Avaliação de ' + TYPES[data.tipo] + ' - Oficialização');
    doc.setSubject(data.tipo === 'organista' ? 'Modelo adaptado para organista' : 'Pedido de avaliação - duas vias');
    doc.setCreator('Pedido de Avaliação de Músicos e Organistas v' + VERSION);
    doc.setCreationDate(issuedAt);
    return doc.save();
  }

  function filename(data) {
    const name = clean(data.nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'candidato';
    return 'Pedido-Avaliacao-' + data.tipo + '-' + name + '-2-vias-v' + VERSION + '.pdf';
  }
  window.AvaliacaoPDF = { VERSION, preview, create, filename, cleanManager };
})();
