/* Data civil brasileira, sem conversão de fuso horário. */
(function(root) {
  'use strict';
  const pad = value => String(value).padStart(2, '0');
  const digits = value => String(value ?? '').replace(/\D/g, '').slice(0, 8);
  function mask(value) {
    const d = digits(value);
    return [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean).join('/');
  }
  function fromStored(value) {
    const str = String(value ?? '').trim();
    // Versão 1 salvava ISO (AAAA-MM-DD); versão 2 guarda a digitação DD/MM/AAAA.
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    return iso ? iso[3] + '/' + iso[2] + '/' + iso[1] : mask(str);
  }
  function parse(value) {
    const str = String(value ?? '').trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(str);
    if (!iso && !br) return null;
    const [day, month, year] = iso ? [Number(iso[3]),Number(iso[2]),Number(iso[1])] : [Number(br[1]),Number(br[2]),Number(br[3])];
    if (year < 1900 || year > 2199 || month < 1 || month > 12 || day < 1) return null;
    const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (day > maxDay) return null;
    return { br: pad(day) + '/' + pad(month) + '/' + year, iso: year + '-' + pad(month) + '-' + pad(day) };
  }
  function today(now = new Date()) {
    return pad(now.getDate()) + '/' + pad(now.getMonth() + 1) + '/' + now.getFullYear();
  }
  // Emissão sempre na data civil do Rio de Janeiro, independentemente do fuso do aparelho.
  function issuance(now = new Date()) {
    const parts = new Intl.DateTimeFormat('pt-BR', {
      timeZone:'America/Sao_Paulo', day:'2-digit', month:'long', year:'numeric'
    }).formatToParts(now);
    const part = key => parts.find(p => p.type === key)?.value ?? '';
    return {cidade:'Rio de Janeiro', diaEmissao:part('day'), mesEmissao:part('month'), anoEmissao:part('year')};
  }
  function maskCaret(raw, position) {
    const before = String(raw ?? '').slice(0, position).replace(/\D/g, '').length;
    const value = mask(raw);
    if (!before) return {value, caret:0};
    let count = 0, caret = 0;
    for (; caret < value.length; caret++) {
      if (/\d/.test(value[caret])) count++;
      if (count === before) {caret++;break;}
    }
    return {value, caret};
  }
  root.AvaliacaoDate = {mask, fromStored, parse, today, maskCaret, issuance};
})(typeof globalThis !== 'undefined' ? globalThis : this);
