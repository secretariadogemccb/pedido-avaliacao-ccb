(function () {
  'use strict';
  const STORAGE = 'cartas-ccb:pedido-avaliacao:v1';
  const form = document.getElementById('form-avaliacao');
  const canvas = document.getElementById('pdf-preview');
  const saveStatus = document.getElementById('save-status');
  const offlineStatus = document.getElementById('offline-status');
  const error = document.getElementById('form-error');
  const organistaNote = document.getElementById('organista-note');
  const generate = document.getElementById('generate');
  const dialog = document.getElementById('reset-dialog');
  const dot = document.querySelector('.state-dot');
  const fields = ['tipo','nome','congregacao','instrumento','anciao','cooperador','regional','local','data','localidade'];
  let readyOffline = false, pendingFrame = null, generating = false;
  const todayLocal = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };
  const showError = message => { error.textContent = message || ''; error.hidden = !message; };
  const data = () => Object.fromEntries(fields.map(key => [key, form.elements.namedItem(key).value]));
  const setData = values => {
    for (const key of fields) {
      const element = form.elements.namedItem(key);
      if (key === 'tipo') {
        for (const radio of element) radio.checked = radio.value === values[key];
      } else {
        element.value = typeof values[key] === 'string' ? values[key] : '';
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
      organistaNote.hidden = current.tipo !== 'organista';
      previewRun = previewRun.catch(() => {}).then(() => AvaliacaoPDF.preview(canvas, current)).catch(err => { showError(err.message); });
    });
  }
  function onChange() {
    showError('');
    save();
    refresh();
  }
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
    for (const key of fields.filter(key => key !== 'tipo')) {
      if (!values[key].trim()) {
        const input = form.elements.namedItem(key);
        input.setCustomValidity('Preencha este campo.');
        input.reportValidity();
        input.setCustomValidity('');
        input.focus();
        return;
      }
    }
    if (!form.reportValidity()) return;
    showError('');
    generating = true; generate.disabled = true; generate.textContent = 'Gerando…';
    try {
      save();
      const bytes = await AvaliacaoPDF.create(values);
      const url = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
      const a = document.createElement('a');
      a.href = url; a.download = AvaliacaoPDF.filename(values);
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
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
    save(); // Persiste o formulário vazio, inclusive após recarregar.
    refresh();
    form.querySelector('input[name="tipo"]').focus();
    window.scrollTo({top:0,behavior:'smooth'});
  }

  restore();
  save();
  refresh();
  offlineLabel();
  window.addEventListener('online', offlineLabel);
  window.addEventListener('offline', offlineLabel);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost','127.0.0.1'].includes(location.hostname))) {
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
      readyOffline = true;offlineLabel();
    }).catch(() => {offlineStatus.textContent='Offline indisponível neste navegador';});
  } else {
    offlineStatus.textContent = 'Para uso offline, abra via HTTPS ou localhost.';
  }
})();
