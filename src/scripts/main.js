(() => {
  'use strict';
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-list a');

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href) return;
    const linkFile = href.split('/').pop();
    if (linkFile === currentPath) {
      link.classList.add('is-active');
    }
  });
  if (window.AudioManager) {
    new window.AudioManager();
  }
  function createStars(count = 40) {
    const starsContainer = document.querySelector('.stars');
    if (!starsContainer) return;

    for (let i = 0; i < count; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      const size = Math.random() * 3 + 1;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.opacity = Math.random() * 0.6 + 0.2;
      const duration = Math.random() * 4 + 3;
      star.style.setProperty('--duration', `${duration}s`);
      star.style.animationDelay = `${Math.random() * 5}s`;
      starsContainer.appendChild(star);
    }
  }

  createStars();
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxClose) {
    function openLightbox(src, caption) {
      lightboxImg.src = src;
      lightboxCaption.textContent = caption || '';
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    // Delegação de clique para itens da galeria
    document.addEventListener('click', (e) => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      e.preventDefault();

      const img = item.querySelector('img');
      const caption = item.querySelector('.gallery-caption');

      if (img && img.src) {
        openLightbox(img.src, caption ? caption.textContent : '');
      }
    });

    lightboxClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  const envelope = document.querySelector('.envelope');
  if (envelope) {
    envelope.addEventListener('click', () => {
      envelope.classList.toggle('opened');
    });
    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        envelope.click();
      }
    });
  }

  const enterBtn = document.getElementById('enter-btn');
  if (enterBtn) {
    enterBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const hero = document.querySelector('.hero');
      if (hero) {
        hero.style.opacity = '0';
        hero.style.transform = 'translateY(-20px)';
        hero.style.transition = 'all 0.6s ease';
      }
      setTimeout(() => {
        window.location.href = enterBtn.getAttribute('href') || 'pages/minha-linda.html';
      }, 600);
    });
  }
})();