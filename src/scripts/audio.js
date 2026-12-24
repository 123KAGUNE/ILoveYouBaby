/* audio.js — leitor de música com as faixas de assets/audio/
   Nome do ficheiro: "Artista - Título.mp3"   Capa: "Artista - Título.jpg"
   Funciona no GitHub Pages e num servidor local. */
(() => {
  'use strict';
  const RAIZ = new URL('../../', document.currentScript.src);
  const PASTA = 'assets/audio';
  const MUSICA = /\.(mp3|m4a|ogg|wav)$/i;
  const CHAVE = 'iloveyou-audio-state';

  async function listar() {
    if (RAIZ.hostname.endsWith('.github.io')) {
      const dono = RAIZ.hostname.split('.')[0];
      const repo = RAIZ.pathname.split('/').filter(Boolean)[0] || RAIZ.hostname;
      const res = await fetch(`https://api.github.com/repos/${dono}/${repo}/contents/${PASTA}`);
      if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
      return (await res.json()).map((f) => f.name);
    }
    const res = await fetch(new URL(`${PASTA}/`, RAIZ));
    if (!res.ok) throw new Error(`Servidor respondeu ${res.status}`);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    return [...doc.querySelectorAll('a[href]')].map((a) =>
      decodeURIComponent(a.getAttribute('href').split('/').pop()));
  }

  function lerEstado() {
    try { return JSON.parse(sessionStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }

  const CSS = `
  body { padding-bottom: 180px; }
  #sound-toggle { display: none; }
  .leitor { position: fixed; z-index: 500; left: 50%; transform: translateX(-50%);
    bottom: max(8px, env(safe-area-inset-bottom)); width: min(440px, calc(100% - 16px));
    background: var(--cream); border: 1px solid rgba(169,126,153,.3); border-radius: 18px;
    box-shadow: var(--shadow); padding: 10px; }
  .leitor-barra { display: flex; align-items: center; gap: 10px; }
  .leitor-capa { width: 52px; height: 52px; flex: none; border-radius: 10px; object-fit: cover;
    display: grid; place-items: center; background: #f0dce5; color: var(--plum); }
  .leitor-info { flex: 1; min-width: 0; line-height: 1.3; }
  .leitor-info * { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .leitor-info small { color: var(--muted); }
  .leitor button { min-width: 44px; min-height: 44px; color: var(--ink); }
  .leitor-controlos { display: flex; justify-content: center; gap: 24px; }
  .leitor input { display: block; width: 100%; margin: 4px 0 0; accent-color: var(--plum); }
  .leitor ol { max-height: 40vh; overflow-y: auto; margin: 8px 0 0; padding: 0; list-style: none; }
  .leitor li button { width: 100%; text-align: left; padding: 0 8px; border-radius: 10px; }
  .leitor [aria-current="true"] { background: rgba(216,168,189,.25); }
  .moldura { position: fixed; z-index: 400; top: 0; left: 0; width: 100%; border: 0;
    height: calc(100% - 180px); background: var(--cream); }`;

  function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  // "Artista - Título.mp3" -> { titulo, artista }
  function descrever(ficheiro) {
    const base = ficheiro.replace(/\.[^.]+$/, '');
    const [primeiro, ...resto] = base.split(' - ');
    return resto.length ? { base, artista: primeiro, titulo: resto.join(' - ') }
      : { base, artista: '', titulo: base };
  }

  // Abre as outras páginas numa moldura: a página de fora (e a música) nunca fecha
  function manterMusica() {
    let moldura;
    const abrir = (url) => {
      if (!moldura) {
        moldura = el('iframe', 'moldura');
        moldura.title = 'Página';
        document.body.append(moldura);
        document.body.style.overflow = 'hidden';
      }
      moldura.src = url;
    };
    document.addEventListener('click', (e) => {
      const entrar = e.target.closest('#enter-btn');
      const link = e.target.closest('a[href]');
      if (!entrar && !(link && link.origin === location.origin)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      abrir(entrar ? new URL('pages/minha-linda.html', RAIZ).href : link.href);
    }, true);
  }

  class AudioManager {
    constructor() {
      const estilo = el('style', '', CSS);
      document.head.append(estilo);
      // dentro da moldura não há segundo leitor
      if (window.self !== window.top) {
        estilo.textContent = '#sound-toggle { display: none; }';
        return;
      }
      this.audio = document.getElementById('ambient-audio');
      if (!this.audio) return;
      this.audio.loop = false;
      this.musicas = [];
      this.atual = 0;
      manterMusica();
      this.carregar();
    }

    async carregar() {
      let nomes = [];
      try { nomes = await listar(); } catch (e) { console.error(e); }
      const capas = nomes.filter((n) => /\.(jpe?g|png|webp)$/i.test(n));
      this.musicas = nomes.filter((n) => MUSICA.test(n))
        .sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }))
        .map((nome) => {
          const d = descrever(nome);
          return { nome, ...d, capa: capas.find((c) => c.replace(/\.[^.]+$/, '') === d.base) };
        });
      if (!this.musicas.length) return;
      this.montar();
      const estado = lerEstado();
      const i = this.musicas.findIndex((m) => m.nome === estado.nome);
      this.escolher(Math.max(i, 0));
      if (i >= 0) {
        this.audio.addEventListener('loadedmetadata', () => { this.audio.currentTime = estado.tempo; }, { once: true });
        this.audio.load();
        if (estado.aTocar) this.tocar();
      }
      this.audio.addEventListener('ended', () => this.avancar());
      this.audio.addEventListener('play', () => this.pintar());
      this.audio.addEventListener('pause', () => this.pintar());
      window.addEventListener('pagehide', () => this.guardar());
    }

    montar() {
      const caixa = el('section', 'leitor');
      caixa.setAttribute('aria-label', 'Leitor de música');
      const barra = el('div', 'leitor-barra');
      this.capa = el('span');
      const info = el('div', 'leitor-info');
      this.titulo = el('strong');
      this.artista = el('small');
      info.append(this.titulo, this.artista);
      const botao = (texto, rotulo, acao) => {
        const b = el('button', '', texto);
        b.type = 'button';
        b.setAttribute('aria-label', rotulo);
        b.addEventListener('click', acao);
        return b;
      };
      this.play = botao('▶\uFE0E', 'Tocar', () => (this.audio.paused ? this.tocar() : this.audio.pause()));
      const lista = el('ol');
      lista.hidden = true;
      const linha = (texto, acao) => {
        const li = el('li');
        li.append(botao(texto, texto, () => { acao(); lista.hidden = true; }));
        lista.append(li);
        return li.firstChild;
      };
      linha('↺ Começar pela primeira', () => { this.escolher(0); this.tocar(); });
      this.itens = this.musicas.map((m, i) =>
        linha(m.artista ? `${m.titulo} · ${m.artista}` : m.titulo, () => { this.escolher(i); this.tocar(); }));
      barra.append(this.capa, info, botao('☰', 'Lista de músicas', () => { lista.hidden = !lista.hidden; }));
      const controlos = el('div', 'leitor-controlos');
      controlos.append(
        botao('⏮\uFE0E', 'Música anterior', () => this.voltar()),
        this.play,
        botao('⏭\uFE0E', 'Música seguinte', () => this.avancar()));
      const progresso = el('input');
      progresso.type = 'range';
      progresso.min = 0;
      progresso.max = 1000;
      progresso.value = 0;
      progresso.setAttribute('aria-label', 'Posição na música');
      progresso.addEventListener('input', () => {
        if (this.audio.duration) this.audio.currentTime = (progresso.value / 1000) * this.audio.duration;
      });
      this.audio.preload = 'metadata';
      this.audio.addEventListener('timeupdate', () => {
        progresso.value = (this.audio.currentTime / this.audio.duration) * 1000 || 0;
      });
      this.audio.addEventListener('emptied', () => { progresso.value = 0; });
      caixa.append(barra, progresso, controlos, lista);
      document.body.append(caixa);
    }

    escolher(i) {
      this.atual = i;
      const m = this.musicas[i];
      const endereco = (n) => new URL(`${PASTA}/${encodeURIComponent(n)}`, RAIZ).href;
      this.audio.src = endereco(m.nome);
      this.titulo.textContent = m.titulo;
      this.artista.textContent = m.artista;
      const capa = el(m.capa ? 'img' : 'span', 'leitor-capa', m.capa ? '' : '♫');
      if (m.capa) { capa.src = endereco(m.capa); capa.alt = `Capa de ${m.titulo}`; }
      this.capa.replaceWith(capa);
      this.capa = capa;
      this.itens.forEach((b, n) => b.setAttribute('aria-current', String(n === i)));
      this.pintar();
    }

    // depois de 3 segundos volta ao início da música; antes disso, vai à anterior
    voltar() {
      if (this.audio.currentTime > 3) { this.audio.currentTime = 0; return; }
      this.escolher((this.atual - 1 + this.musicas.length) % this.musicas.length);
      this.tocar();
    }

    avancar() {
      this.escolher((this.atual + 1) % this.musicas.length);
      this.tocar();
    }

    tocar() {
      this.audio.play().catch(() => this.pintar());
    }

    pintar() {
      const aTocar = !this.audio.paused;
      this.play.textContent = aTocar ? '⏸\uFE0E' : '▶\uFE0E';
      this.play.setAttribute('aria-label', aTocar ? 'Pausar' : 'Tocar');
    }

    guardar() {
      try {
        sessionStorage.setItem(CHAVE, JSON.stringify({
          nome: this.musicas[this.atual].nome,
          tempo: this.audio.currentTime,
          aTocar: !this.audio.paused
        }));
      } catch (e) {}
    }
  }

  window.AudioManager = AudioManager;
})();