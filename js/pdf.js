/* Integração local com os modelos PDF. Não há envio de dados para servidor. */
(function () {
  'use strict';
  const W = 841.8900146484375, H = 595.2760009765625, HALF = W / 2;
  const BLUE = '#1645A6';
  const PDF_BLUE = [22 / 255, 69 / 255, 166 / 255];
  const TYPES = { musico: 'Músico', organista: 'Organista' };
  const FONT = PDFLib.StandardFonts.Helvetica;
  const labels = { nome: 'nome completo', congregacao: 'comum congregação', instrumento: 'instrumento e tonalidade', anciao: 'ancião', cooperador: 'cooperador oficial', regional: 'encarregado regional', local: 'encarregado local', data: 'data', localidade: 'localidade do teste' };
  const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ').normalize('NFC').replace(/♭/g, 'b').replace(/♯/g, '#');
  const dateBR = value => /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') ? value.split('-').reverse().join('/') : '';
  const fontPromise = PDFLib.PDFDocument.create().then(doc => doc.embedFont(FONT));

  // Coordenadas em pontos, medidas sobre o modelo original da primeira via.
  // A segunda via é deslocada exatamente pela metade da largura da página.
  const specs = [
    {key:'nome', x:19, y:112, width:382, size:9.3, min:6.5},
    {key:'congregacao', x:19, y:134, width:210, size:9.0, min:6.2},
    {key:'instrumento', x:236, y:134, width:165, size:9.0, min:6.2},
    {key:'anciao', x:31.5, y:339, width:171, size:9, min:6, center:true},
    {key:'cooperador', x:31.5, y:374.5, width:171, size:9, min:6, center:true},
    {key:'regional', x:31.5, y:401, width:171, size:8.1, min:5.8, center:true, prefix:'Regional: '},
    {key:'local', x:31.5, y:409.7, width:171, size:8.1, min:5.8, center:true, prefix:'Local: '},
    {key:'data', x:19, y:498, width:77, size:9, min:7, center:true},
    {key:'localidade', x:102, y:498, width:239, size:9, min:6.2}
  ];

  // A mesma medida tipográfica controla a prévia e o PDF.
  function layout(data, font, strict) {
    const entries = [];
    const issues = [];
    for (const spec of specs) {
      const value = spec.key === 'data' ? dateBR(data.data) : clean(data[spec.key]);
      if (!value) continue;
      const text = (spec.prefix ?? '') + value;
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
        entries.push({text: text.slice(0, Math.max(1, Math.floor(text.length * spec.width / (widthAtOne * size) - 1))) + '…', x: spec.x, y: spec.y, size, width:spec.width});
        continue;
      }
      const x = spec.center ? spec.x + (spec.width - widthAtOne * size) / 2 : spec.x;
      entries.push({text, x, y:spec.y, size, width:spec.width});
    }
    if (strict && issues.length) throw new Error(issues.join('\n'));
    return { entries, issues };
  }

  const images = Object.fromEntries(Object.keys(TYPES).map(type => {
    const im = new Image();
    const load = new Promise((resolve, reject) => { im.onload = () => resolve(im); im.onerror = () => reject(new Error('Não foi possível carregar a prévia.')); });
    im.src = './assets/previa-' + type + '.png';
    return [type, load];
  }));

  async function preview(canvas, data) {
    const type = TYPES[data.tipo] ? data.tipo : 'musico';
    const [background, font] = await Promise.all([images[type], fontPromise]);
    const context = canvas.getContext('2d');
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(background, 0, 0, canvas.width, canvas.height);
    context.setTransform(canvas.width / HALF, 0, 0, canvas.height / H, 0, 0);
    context.fillStyle = BLUE;
    context.textBaseline = 'alphabetic';
    const result = layout(data, font, false);
    for (const entry of result.entries) {
      context.font = entry.size + 'px Arial, Helvetica, sans-serif';
      context.fillText(entry.text, entry.x, entry.y, entry.width);
    }
    return result.issues;
  }

  async function create(data) {
    if (!TYPES[data.tipo]) throw new Error('Selecione Músico ou Organista.');
    for (const key of Object.keys(labels)) {
      if (!clean(data[key])) throw new Error('Preencha o campo ' + labels[key] + '.');
    }
    if (!dateBR(data.data)) throw new Error('Informe uma data válida.');
    const res = await fetch('./assets/modelo-' + data.tipo + '.pdf');
    if (!res.ok) throw new Error('Não foi possível carregar o modelo PDF. Abra o sistema conectado uma primeira vez.');
    const doc = await PDFLib.PDFDocument.load(await res.arrayBuffer());
    const font = await doc.embedFont(FONT);
    const {entries} = layout(data, font, true);
    const page = doc.getPage(0), {width, height} = page.getSize();
    for (const offset of [0, width / 2]) {
      for (const entry of entries) {
        page.drawText(entry.text, {x: entry.x + offset, y: height - entry.y, font, size: entry.size, color: PDFLib.rgb(...PDF_BLUE)});
      }
    }
    doc.setTitle('Pedido de Avaliação de ' + TYPES[data.tipo] + ' - Oficialização');
    doc.setSubject(data.tipo === 'organista' ? 'Modelo adaptado para organista' : 'Pedido de avaliação - duas vias');
    doc.setCreator('Pedido de Avaliação de Músicos e Organistas');
    return doc.save();
  }

  function filename(data) {
    const name = clean(data.nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'candidato';
    return 'Pedido-Avaliacao-' + data.tipo + '-' + name + '.pdf';
  }
  window.AvaliacaoPDF = { preview, create, filename };
})();
