(function(){
  const TRANSITION_MS = 300; // padrão solicitado
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ensureElements(){
    let overlay = document.querySelector('.gold-transition-overlay');
    if (!overlay){
      overlay = document.createElement('div');
      overlay.className = 'gold-transition-overlay';
      document.body.appendChild(overlay);
    }
    let bar = document.getElementById('goldProgressBar');
    if (!bar){
      bar = document.createElement('div');
      bar.id = 'goldProgressBar';
      bar.style.opacity = '0';
      document.body.appendChild(bar);
    }
    return { overlay, bar };
  }

  function startBar(bar){
    bar.style.opacity = '1';
    // avança rapidamente para 90%
    requestAnimationFrame(()=>{
      bar.style.width = '90%';
    });
  }

  // Exposto globalmente para integração com layout.js
  window.startGoldTransition = function(href){
    if (prefersReduced) { window.location.href = href; return; }
    const { overlay, bar } = ensureElements();
    overlay.classList.add('is-visible');
    document.body.classList.add('is-transitioning');
    startBar(bar);
    setTimeout(()=>{ window.location.href = href; }, TRANSITION_MS);
  };

  function attachNavigationIntercept(){
    // Mantemos apenas o efeito para botões especiais; links padrão navegam normalmente
    const header = document.getElementById('site-header');
    if (!header) return;
    const ctas = header.querySelectorAll('.nav__cta');
    ctas.forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const href = btn.getAttribute('href');
        if (!href) return;
        e.preventDefault();
        window.startGoldTransition(href);
      });
    });
    const mobile = document.getElementById('mobileMenu');
    if (mobile){
      mobile.querySelectorAll('.nav__cta').forEach(btn=>{
        btn.addEventListener('click', (e)=>{
          const href = btn.getAttribute('href');
          if (!href) return;
          e.preventDefault();
          window.startGoldTransition(href);
        });
      });
    }
  }

  function spawnParticles(x, y){
    if (prefersReduced) return;
    const N = 10;
    const container = document.createElement('div');
    container.className = 'gold-particles';
    container.style.left = x + 'px';
    container.style.top = y + 'px';
    document.body.appendChild(container);
    for(let i=0;i<N;i++){
      const p = document.createElement('span');
      p.className = 'gold-particle';
      const angle = Math.random() * Math.PI * 2;
      const distance = 40 + Math.random() * 30;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      p.style.setProperty('--dx', dx.toFixed(1)+'px');
      p.style.setProperty('--dy', dy.toFixed(1)+'px');
      p.style.animationDelay = (Math.random()*80)+'ms';
      container.appendChild(p);
    }
    setTimeout(()=>{ if(container.parentNode) container.parentNode.removeChild(container); }, 700);
  }

  function attachParticleClicks(){
    const allowedSelectors = 'a, button, .btn-primary, .btn-ghost, .btn-route, .nav__cta, .chip, .admin-tab, .contact__item';
    document.body.addEventListener('click', (e)=>{
      const target = e.target.closest(allowedSelectors);
      if (!target) return;
      // Usa coordenadas da página para posicionar corretamente
      spawnParticles(e.pageX, e.pageY);
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    // Inicializa interceptors e partículas
    attachNavigationIntercept();
    attachParticleClicks();

    // ===== Scroll‑reveal para cards e listas =====
    try{
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targets = Array.from(document.querySelectorAll('.practice-card, .practice-list li'));
      targets.forEach(el=> el.classList.add('reveal'));
      if(!prefersReduced){
        const obs = new IntersectionObserver((entries)=>{
          entries.forEach(entry=>{
            if(entry.isIntersecting){ entry.target.classList.add('in-view'); }
          });
        }, { threshold: 0.15 });
        targets.forEach(el=> obs.observe(el));
      } else {
        targets.forEach(el=> el.classList.add('in-view'));
      }
    }catch(err){ /* silencioso */ }

    // ===== Tilt suave nos cards =====
    (function initTilt(){
      const cards = Array.from(document.querySelectorAll('.practice-card[data-tilt]'));
      const maxTilt = 6; // graus
      function handleMove(e){
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const rx = ((cy/rect.height) - 0.5) * -maxTilt;
        const ry = ((cx/rect.width) - 0.5) * maxTilt;
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      }
      function resetTilt(e){
        const card = e.currentTarget;
        card.style.transform = '';
      }
      cards.forEach(card=>{
        card.addEventListener('mousemove', handleMove);
        card.addEventListener('mouseleave', resetTilt);
      });
    })();
  });
})();