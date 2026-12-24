# For You ✦

Website romântico feito com HTML, CSS e JavaScript nativo — preparado para GitHub Pages.

Este site foi desenhado como um presente pessoal e emocional. Não usa frameworks, não depende de servidores nem de APIs externas. Todos os textos, imagens e cores são fáceis de personalizar.

---

## Estrutura de ficheiros

```
ILoveYouBaby/
├── index.html                  # Página inicial (splash / apresentação)
├── pages/
│   ├── minha-linda.html        # Galeria de fotografias ("Minha Linda")
│   ├── little-things.html      # Pequenas coisas ("Pequenas Coisas")
│   └── letter.html             # Carta com envelope ("Letter")
├── src/
│   ├── styles/
│   │   └── main.css            # Todos os estilos (cores, tipografia, animações)
│   └── scripts/
│       ├── audio.js            # Controlo de música ambiente (persiste entre páginas)
│       └── main.js             # Inicialização, navegação, lightbox, envelope
├── assets/
│   ├── audio/
│   │   ├── ambient.mp3         # ← Coloque aqui o seu ficheiro MP3
│   │   └── README.txt          # Instruções de áudio
│   └── images/
│       ├── photos/             # ← Coloque aqui as suas fotografias
│       ├── backgrounds/        # Fundos decorativos (opcional)
│       └── decorations/        # Elementos decorativos (opcional)
├── README.md
└── LICENSE
```

---

## 1. Executar localmente

Abra o ficheiro `index.html` diretamente no navegador (duplo clique).

Ou, para um servidor local (recomendado para testar caminhos corretamente):

```bash
# Com Python
python -m http.server 8000
# Depois aceda a: http://localhost:8000

# Com Node.js (npx http-server)
npx http-server .
```

---

## 2. Adicionar fotografias (galeria «Minha Linda»)

Coloque as imagens (jpg, png, webp, gif ou avif) em `assets/images/photos/`. O `src/scripts/gallery.js` mostra-as todas, por ordem de nome.

Funciona no GitHub Pages (repositório público, endereço `*.github.io`) e num servidor local (`python -m http.server`). Não funciona ao abrir o ficheiro com duplo clique.

---

## 3. Adicionar música

1. Coloque o seu ficheiro MP3 em `assets/audio/ambient.mp3`.
2. O caminho já está definido no HTML de cada página (`src="assets/audio/ambient.mp3"`).
3. Se preferir outro nome de ficheiro, atualize o atributo `src` da tag `<audio>` em todos os HTMLs e a constante `AUDIO_SRC` em `src/scripts/audio.js`.

**Importante:**
- A música **não começa automaticamente** (restrição dos navegadores). O utilizador deve clicar no botão ♫ para iniciar.
- A música continua a tocar entre páginas graças ao `sessionStorage` (estado guardado e restaurado em cada navegação).
- Não publique música comercial protegida por direitos de autor sem permissão.

---

## 4. Alterar a carta («Letter»)

1. Abra `pages/letter.html`.
2. Edite os textos dentro da tag `<article class="letter-card">`:
   - `<p>` — saudação (ex: "Meu amor,")
   - `<p>` — corpo da carta (substitua pelo teu texto)
   - `<p class="letter-sign">` — despedida (ex: "Com carinho,")
   - `<p>` — o teu nome
3. Se quiser adicionar mais parágrafos, duplique a tag `<p>` dentro do `letter-card`.
4. O envelope abre com um clique (animação CSS). Pode ajustar a velocidade em `src/styles/main.css` (propriedade `--transition-smooth`).

---

## 5. Alterar cores e aparência

Todas as cores estão no topo de `src/styles/main.css`, nas variáveis CSS (`:root`). Altere-as para mudar a atmosfera do site:

```css
:root {
  --ink: #5a4a55;          /* Texto principal */
  --muted: #9a8393;        /* Texto secundário */
  --rose: #d8a8bd;         /* Rosa suave */
  --plum: #8e758f;         /* Ameixa suave */
  --cream: #fffaf7;        /* Fundo principal */
  --glass: rgba(255,255,255,0.65);
  /* ... */
}
```

As animações também são controladas por variáveis (`--transition-smooth`, `--transition-quick`).

---

## 6. Alterar textos

Todos os textos estão escritos diretamente nos arquivos HTML. Basta abrir o ficheiro que quer editar (ex: `pages/letter.html` para a carta, `pages/minha-linda.html` para a galeria) e alterar o texto que quiser.

«Minha Linda» mantém-se exatamente assim, conforme pedido.

---

## 7. Publicar no GitHub Pages

1. Crie um repositório público no GitHub (não inicialize com README se já tem ficheiros locais).
2. Envie todos os ficheiros da pasta `ILoveYouBaby` para a branch `main` (ou `master`).
3. No GitHub, vá a **Settings → Pages**.
4. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
5. Selecione a branch (`main`) e a pasta `/ (root)`.
6. Clique em **Save**.
7. O site estará disponível em:
   `https://SEU-UTILIZADOR.github.io/NOME-DO-REPOSITORIO/`

**Caminhos:** Todos os links usam caminhos relativos (`src/styles/main.css`, `pages/minha-linda.html`, etc.), portanto funcionam tanto na raiz do domínio como num subdiretório do GitHub Pages.

---

## 8. Notas importantes

- Não inicializei nenhum repositório Git — isso fica a seu critério.
- Não existem dependências externas além de fontes do Google Fonts (carregadas via CDN no `<head>`).
- O áudio não está incluído: adicione apenas um ficheiro MP3 que tenha direito a publicar.
- Não coloque dados pessoais sensíveis no repositório público.
- O site funciona completamente offline (apenas as fontes do Google precisam de internet).

---

Feito com carinho. 🤍