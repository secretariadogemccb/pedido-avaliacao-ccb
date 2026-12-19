(function () {
  'use strict';
  const VERSION = '4.0.0';
  const STORAGE = 'cartas-ccb:pedido-avaliacao:v1';
  const form = document.getElementById('form-avaliacao');
  const canvas = document.getElementById('pdf-preview');
  const saveStatus = document.getElementById('save-status');
  const offlineStatus = document.getElementById('offline-status');
  const error = document.getElementById('form-error');
  const organistaNote = document.getElementById('organista-note');
  const generate = document.getElementById('generate');
  const dialog = document.getElementById('reset-dialog');
  const dateInput = document.getElementById('data');
  const pdfResult = document.getElementById('pdf-result');
  const download = document.getElementById('download-pdf');
  const open = document.getElementById('open-pdf');
  const share = document.getElementById('share-pdf');
  const viewOne = document.getElementById('view-one');
  const viewTwo = document.getElementById('view-two');
  let view = 'one', currentURL = null, currentFile = null, generatedAt = null;
  const dot = document.querySelector('.state-dot');
  const fields = ['tipo','nome','congregacao','instrumento','anciao','cooperador','regional','local','data','localidade'];
  let readyOffline = false, pendingFrame = null, generating = false;
  const todayLocal = () => AvaliacaoDate.today();
  const showError = message => { error.textContent = message || ''; error.hidden = !message; };
  const data = () => Object.fromEntries(fields.map(key => [key, form.elements.namedItem(key).value]));
  const setData = values => {
    for (const key of fields) {
      const element = form.elements.namedItem(key);
      if (key === 'tipo') {
        for (const radio of element) radio.checked = radio.value === values[key];
      } else if (key === 'data') {
        element.value = AvaliacaoDate.fromStored(values[key]);
        element.setCustomValidity('');
      } else {
        element.value = typeof values[key] === 'string' ? values[key] : '';
        if (key === 'regional' || key === 'local') element.value = AvaliacaoPDF.cleanManager(element.value);
      }
    }
  };
  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(data()));
      saveStatus.textContent = 'Dados salvos neste navegador.';
      dot.classList.remove('warning');
    } catch (_) {
      saveStatus.textContent = 'Não foi possível salvar os dados neste navegador. Não feche a página.';
      dot.classList.add('warning');
    }
  }
  function restore() {
    const empty = Object.fromEntries(fields.map(key => [key, '']));
    try {
      const saved = localStorage.getItem(STORAGE);
      setData(saved === null ? {...empty, data: todayLocal()} : {...empty, ...JSON.parse(saved)});
    } catch (_) {
      setData({...empty, data:todayLocal()});
    }
  }
  let previewRun = Promise.resolve();
  function refresh() {
    if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = null;
      const current = data();
      const currentView = view;
      organistaNote.hidden = current.tipo !== 'organista';
      previewRun = previewRun.catch(() => {}).then(() => AvaliacaoPDF.preview(canvas, current, currentView, generatedAt ?? new Date())).catch(err => { showError(err.message); });
    });
  }
  function clearPDF() {
    pdfResult.hidden = true;
    download.removeAttribute('href');
    open.removeAttribute('href');
    share.hidden = true;
    if (currentURL) URL.revokeObjectURL(currentURL);
    currentURL = null;
    currentFile = null;
    generatedAt = null;
  }
  function onChange() {
    showError('');
    clearPDF();
    form.elements.namedItem('regional').setCustomValidity('');
    save();
    refresh();
  }
  dateInput.addEventListener('input', () => {
    const result = AvaliacaoDate.maskCaret(dateInput.value, dateInput.selectionStart ?? dateInput.value.length);
    dateInput.value = result.value;
    dateInput.setSelectionRange(result.caret, result.caret);
    dateInput.setCustomValidity('');
  });
  // Permite apagar também o dígito anterior quando o cursor está após uma barra.
  dateInput.addEventListener('beforeinput', event => {
    const pos = dateInput.selectionStart;
    if (event.inputType === 'deleteContentBackward' && pos === dateInput.selectionEnd && pos > 1 && dateInput.value[pos-1] === '/' && event.cancelable) {
      event.preventDefault();
      const result = AvaliacaoDate.maskCaret(dateInput.value.slice(0,pos-2) + dateInput.value.slice(pos),pos-2);
      dateInput.value = result.value;
      dateInput.setSelectionRange(result.caret,result.caret);
      dateInput.setCustomValidity('');
      onChange();
    }
  });
  dateInput.addEventListener('blur', () => {
    dateInput.setCustomValidity(dateInput.value && !AvaliacaoDate.parse(dateInput.value) ? 'Informe uma data válida no formato DD/MM/AAAA.' : '');
  });
  document.getElementById('today').addEventListener('click', () => {
    dateInput.value = todayLocal(); dateInput.setCustomValidity(''); onChange();
  });
  function setView(next) {
    view = next;
    viewOne.setAttribute('aria-pressed', String(view === 'one'));
    viewTwo.setAttribute('aria-pressed', String(view === 'two'));
    refresh();
  }
  viewOne.addEventListener('click', () => setView('one'));
  viewTwo.addEventListener('click', () => setView('two'));
  share.addEventListener('click', async () => {
    if (!currentFile || !navigator.share) return;
    try { await navigator.share({files:[currentFile],title:'Pedido de avaliação - 2 vias'}); }
    catch (err) { if (err.name !== 'AbortError') showError('Não foi possível compartilhar. Use Baixar PDF ou Abrir PDF.'); }
  });
  function offlineLabel() {
    if (!navigator.onLine) offlineStatus.textContent = readyOffline ? 'Offline · disponível' : 'Sem internet';
    else offlineStatus.textContent = readyOffline ? 'Pronto para uso offline' : 'Online · preparando modo offline';
  }

  form.addEventListener('input', onChange);
  form.addEventListener('change', onChange);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (generating) return;
    const values = data();
    for (const key of fields.filter(key => !['tipo','regional','local'].includes(key))) {
      if (!values[key].trim()) {
        const input = form.elements.namedItem(key);
        input.setCustomValidity('Preencha este campo.');
        input.reportValidity();
        input.setCustomValidity('');
        input.focus();
        return;
      }
    }
    if (!AvaliacaoPDF.cleanManager(values.regional) && !AvaliacaoPDF.cleanManager(values.local)) {
      const regionalInput = form.elements.namedItem('regional');
      regionalInput.setCustomValidity('Informe pelo menos um encarregado, regional ou local.');
      regionalInput.reportValidity();
      regionalInput.setCustomValidity('');
      regionalInput.focus();
      return;
    }
    if (!AvaliacaoDate.parse(values.data)) {
      dateInput.setCustomValidity('Informe uma data válida no formato DD/MM/AAAA.');
      dateInput.reportValidity();
      dateInput.focus();
      return;
    }
    if (!form.reportValidity()) return;
    showError('');
    clearPDF();
    generating = true; generate.disabled = true; generate.textContent = 'Gerando…';
    try {
      save();
      const issuedAt = new Date();
      const bytes = await AvaliacaoPDF.create(values, issuedAt);
      if (JSON.stringify(values) !== JSON.stringify(data())) {
        throw new Error('Os dados foram alterados durante a geração. Clique em Gerar PDF novamente.');
      }
      const name = AvaliacaoPDF.filename(values);
      const blob = new Blob([bytes], {type:'application/pdf'});
      currentURL = URL.createObjectURL(blob);
      download.href = currentURL;
      download.download = name;
      open.href = currentURL;
      currentFile = typeof File === 'function' ? new File([blob],name,{type:'application/pdf'}) : null;
      try {
        share.hidden = !(currentFile && typeof navigator.canShare === 'function' && navigator.canShare({files:[currentFile]}) && typeof navigator.share === 'function');
      } catch (_) { share.hidden = true; }
      generatedAt = issuedAt;
      pdfResult.hidden = false;
      setView('two');
      // Link de download persistente, com alternativa para iOS e Android.
      download.click();
    } catch (err) {
      showError(err.message || 'Não foi possível gerar o PDF.');
      error.scrollIntoView({behavior:'smooth',block:'center'});
    } finally {
      generating = false; generate.disabled = false; generate.textContent = 'Gerar PDF';
    }
  });
  document.getElementById('reset').addEventListener('click', () => {
    if (dialog.showModal) dialog.showModal();
    else if (confirm('Apagar todos os dados preenchidos?')) resetForm();
  });
  document.getElementById('cancel-reset').addEventListener('click', () => dialog.close());
  document.getElementById('confirm-reset').addEventListener('click', () => {dialog.close();resetForm();});
  function resetForm() {
    setData({});
    showError('');
    clearPDF();
    setView('one');
    save(); // Persiste o formulário vazio, inclusive após recarregar.
    refresh();
    form.querySelector('input[name="tipo"]').focus();
    window.scrollTo({top:0,behavior:'smooth'});
  }

  // Recusa uma combinação de arquivos de versões diferentes (cache antigo).
  if (AvaliacaoPDF.VERSION !== VERSION) {
    generate.disabled = true;
    showError('Arquivos de versões diferentes. Abra a página de atualização no rodapé.');
    return;
  }
  restore();
  save();
  refresh();
  offlineLabel();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !generatedAt) refresh(); });
  let lastDay = JSON.stringify(AvaliacaoDate.issuance(new Date()));
  setInterval(() => {
    const today = JSON.stringify(AvaliacaoDate.issuance(new Date()));
    if (today !== lastDay) { lastDay = today; if (!generatedAt) refresh(); }
  }, 30000);
  window.addEventListener('online', offlineLabel);
  window.addEventListener('offline', offlineLabel);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost','127.0.0.1'].includes(location.hostname))) {
    function verifyController() {
      const controller = navigator.serviceWorker.controller;
      readyOffline = Boolean(controller && new URL(controller.scriptURL).searchParams.get('v') === VERSION);
      offlineLabel();
    }
    navigator.serviceWorker.addEventListener('controllerchange', verifyController);
    navigator.serviceWorker.register('./sw.js?v=' + VERSION, {updateViaCache:'none'}).then(registration => {
      verifyController();
      if (navigator.onLine) registration.update().catch(()=>{});
      return navigator.serviceWorker.ready;
    }).then(verifyController).catch(() => {offlineStatus.textContent='Offline indisponível neste navegador';});
  } else {
    offlineStatus.textContent = 'Para uso offline, abra via HTTPS ou localhost.';
  }
})();
