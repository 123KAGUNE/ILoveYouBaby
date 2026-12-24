/* ==========================================================================
   audio.js — Controlo de música ambiente com persistência entre páginas
   
   Guarda o estado de reprodução no sessionStorage para que a música
   continue a tocar (ou continue pausada) ao navegar entre páginas.
   
   COLOCAR O FICHEIRO DE MÚSICA:
   Ponha o teu ficheiro MP3 em: assets/audio/ambient.mp3
   E atualize o caminho no HTML (src="assets/audio/ambient.mp3") ou
   defina a variável AUDIO_SRC abaixo.
   ------------------------------------------------------------------ */

const AUDIO_SRC = 'assets/audio/ambient.mp3';
const STORAGE_KEY = 'iloveyou-audio-state';

class AudioManager {
  constructor() {
    this.audio = null;
    this.btn = null;
    this.isPlaying = false;
    this.init();
  }

  init() {
    // Cria o elemento de áudio se ainda não existir na página
    let audioEl = document.getElementById('ambient-audio');
    if (!audioEl) {
      audioEl = document.createElement('audio');
      audioEl.id = 'ambient-audio';
      audioEl.loop = true;
      audioEl.preload = 'none';
      audioEl.src = AUDIO_SRC;
      document.body.appendChild(audioEl);
    }
    this.audio = audioEl;

    this.btn = document.getElementById('sound-toggle');
    if (!this.btn) return;

    // Restaura o estado guardado na sessão anterior
    this.restoreState();

    // Atualiza o texto do botão
    this.updateButtonText();

    // Evento de clique no botão
    this.btn.addEventListener('click', () => this.toggle());

    // Sincroniza o estado visual quando o áudio começa ou para
    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.updateButtonVisuals();
      this.saveState();
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.updateButtonVisuals();
      this.saveState();
    });

    // Guarda o estado antes de navegar para outra página (links internos)
    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;
      // Ignora links externos e âncoras da mesma página
      if (href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
      link.addEventListener('click', () => this.saveState());
    });

    // Também guarda o estado ao clicar no botão "Entrar" da home (é um <button>, não <a>)
    const enterBtn = document.getElementById('enter-btn');
    if (enterBtn) {
      enterBtn.addEventListener('click', () => this.saveState());
    }
  }

  toggle() {
    if (!this.audio) return;
    if (this.audio.paused) {
      this.audio.play().catch(() => {
        // Navegadores bloqueiam autoplay sem interação do utilizador
      });
    } else {
      this.audio.pause();
    }
  }

  updateButtonVisuals() {
    if (!this.btn) return;
    if (this.audio.paused) {
      this.btn.classList.remove('is-playing');
      this.btn.setAttribute('aria-pressed', 'false');
    } else {
      this.btn.classList.add('is-playing');
      this.btn.setAttribute('aria-pressed', 'true');
    }
  }

  updateButtonText() {
    // Texto fixo em português; o botão já tem o texto no HTML
  }

  saveState() {
    if (!this.audio) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentTime: this.audio.currentTime,
        paused: this.audio.paused,
        src: this.audio.src
      }));
    } catch (e) {
      // sessionStorage pode não estar disponível em alguns ambientes
    }
  }

  restoreState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      if (state.src !== this.audio.src) return; // ficheiro diferente, ignora
      // Restaura o tempo após carregar metadados
      if (!this.audio.paused && !state.paused) {
        // Estava a tocar: tentar retomar depois de carregar
        const onLoaded = () => {
          try { this.audio.currentTime = state.currentTime; } catch (e) {}
          try { this.audio.play(); } catch (e) {}
          this.audio.removeEventListener('loadedmetadata', onLoaded);
        };
        this.audio.addEventListener('loadedmetadata', onLoaded);
      } else {
        try { this.audio.currentTime = state.currentTime; } catch (e) {}
      }
      this.isPlaying = !state.paused;
    } catch (e) {
      // ignora erros de leitura
    }
    this.updateButtonVisuals();
  }
}

// Instância global
window.AudioManager = AudioManager;