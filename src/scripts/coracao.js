(() => {
  'use strict';
  const titulo = document.querySelector('.hero h1');
  if (!titulo) return;
  const L = 340, A = 270;
  const tela = document.createElement('canvas');
  const escala = window.devicePixelRatio || 1;
  tela.width = L * escala;
  tela.height = A * escala;
  tela.style.cssText = `width:min(${L}px, 100%, 40vh);height:auto`;
  tela.setAttribute('role', 'button');
  tela.setAttribute('tabindex', '0');
  tela.setAttribute('aria-label', 'Coração: toque para o espalhar');
  tela.style.cursor = 'pointer';
  titulo.before(tela);
  const ctx = tela.getContext('2d');
  ctx.scale(escala, escala);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cores = ['#d8a8bd', '#c9809f', '#8e758f'];
  const pontos = Array.from({ length: 260 }, (_, i) => {
    const t = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return {
      x: x * r * 6.6, y: -y * r * 6.6,
      de: { x: (Math.random() - 0.5) * L, y: (Math.random() - 0.5) * A },
      cor: cores[i % cores.length],
      tam: 8 + Math.random() * 8
    };
  });

  const frases = ['eu te amo', 'I love you', 'te quiero', 'je t’aime', 'ti amo',
    'ich liebe dich', '愛してる', '사랑해', '我爱你', 'я тебя люблю'];
  let toque = -Infinity;
  const tocar = () => { toque = performance.now(); };
  tela.addEventListener('click', tocar);
  tela.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(); }
  });

  function orbita(agora, frente) {
    frases.forEach((frase, i) => {
      const ang = i / frases.length * Math.PI * 2 + (parado ? 0 : agora / 3500);
      const fundo = Math.sin(ang);
      if ((fundo > 0) !== frente) return;
      ctx.globalAlpha = 0.65 + 0.35 * fundo;
      ctx.font = `italic ${13 + 3 * fundo}px "Cormorant Garamond", serif`;
      ctx.fillStyle = '#8e758f';
      ctx.fillText(frase, L / 2 + Math.cos(ang) * 130, A / 2 + fundo * 62 + Math.cos(ang) * 30);
    });
    ctx.globalAlpha = 1;
  }

  const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inicio;
  function desenhar(agora) {
    inicio ??= agora;
    const p = parado ? 1 : Math.min((agora - inicio) / 2500, 1);
    const suave = 1 - (1 - p) ** 3;
    const batida = p < 1 || parado ? 1 : 1 + 0.05 * Math.max(0, Math.sin(agora / 180)) ** 4;
    ctx.clearRect(0, 0, L, A);
    orbita(agora, false);
    const desde = (agora - toque) / 1600;
    const espalha = !parado && desde < 1 ? Math.sin(Math.PI * desde) : 0;
    for (const q of pontos) {
      ctx.font = `${q.tam}px serif`;
      ctx.fillStyle = q.cor;
      ctx.fillText('♥\uFE0E',
        L / 2 + (q.de.x + (q.x - q.de.x) * suave) * batida + q.de.x * espalha,
        A / 2 - 10 + (q.de.y + (q.y - q.de.y) * suave) * batida + q.de.y * espalha);
    }
    ctx.globalAlpha = suave * (1 - espalha);
    ctx.font = 'italic 600 30px "Cormorant Garamond", serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fffaf7';
    ctx.strokeText('Silvinha', L / 2, A / 2 - 18);
    ctx.fillStyle = '#5a4a55';
    ctx.fillText('Silvinha', L / 2, A / 2 - 18);
    ctx.globalAlpha = 1;
    orbita(agora, true);
    if (!parado) requestAnimationFrame(desenhar);
  }
  requestAnimationFrame(desenhar);
})();