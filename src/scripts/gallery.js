(async () => {
  'use strict';
  const PASTA = 'assets/images/photos';
  const IMAGEM = /\.(jpe?g|png|webp|gif|avif)$/i;
  const grelha = document.querySelector('.gallery-grid');
  if (!grelha) return;

  async function listarNoGitHub() {
    const dono = location.hostname.split('.')[0];
    const base = location.pathname.split('/pages/')[0].split('/').filter(Boolean);
    const repo = base[0] || location.hostname;
    const res = await fetch(`https://api.github.com/repos/${dono}/${repo}/contents/${PASTA}`);
    if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
    return (await res.json()).filter((f) => f.type === 'file').map((f) => f.name);
  }

  async function listarNoServidor() {
    const res = await fetch(`../${PASTA}/`);
    if (!res.ok) throw new Error(`Servidor respondeu ${res.status}`);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    return [...doc.querySelectorAll('a[href]')].map((a) =>
      decodeURIComponent(a.getAttribute('href').split('?')[0].split('/').pop()));
  }

  function avisar(texto) {
    const p = document.createElement('p');
    p.className = 'gallery-empty';
    p.style.gridColumn = '1 / -1';
    p.textContent = texto;
    grelha.replaceChildren(p);
  }

  try {
    const nomes = location.hostname.endsWith('.github.io')
      ? await listarNoGitHub()
      : await listarNoServidor();
    const fotos = [...new Set(nomes.filter((n) => IMAGEM.test(n)))]
      .sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));

    if (!fotos.length) return avisar('Ainda não há fotografias.');

    grelha.replaceChildren(...fotos.map((nome, i) => {
      const item = document.createElement('article');
      item.className = 'gallery-item';
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.alt = `Fotografia ${i + 1}`;
      img.src = `../${PASTA}/${encodeURIComponent(nome)}`;
      item.append(img);
      return item;
    }));
  } catch (erro) {
    console.error(erro);
    avisar('Não foi possível carregar as fotografias.');
  }
})();
