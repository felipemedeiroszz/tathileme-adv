(function(){
  const isIndex = /(?:^|\\\\|\/)index\.html?$/.test(location.pathname) || location.pathname.endsWith('/') || location.pathname === '';
  const routes = [
    { href: 'index.html', label: 'Home' },
    { href: 'sobre.html', label: 'Sobre' },
    { href: 'graduacoes.html', label: 'Minhas Atuações' },
    { href: 'servicos.html', label: 'Serviços' },
    { href: 'agendamento.html', label: 'Agendamento' },
    { href: 'contato.html', label: 'Contato' },
    { 
      href: 'paciente.html', 
      label: 'Área do Paciente',
      isButton: true,
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
              <path d="M12 12c2.761 0 5-2.686 5-6s-2.239-6-5-6-5 2.686-5 6 2.239 6 5 6zm0 2c-4.337 0-8 2.239-8 5v3h16v-3c0-2.761-3.663-5-8-5z" fill="currentColor"/>
            </svg>`
    }
  ];

  function navLink(route){
    const path = location.pathname.split('/').pop() || 'index.html';
    const active = (path === route.href) || (isIndex && route.href === 'index.html');
    
    if (route.isButton) {
      return `
        <li class="nav__item--button">
          <a href="${route.href}" class="nav__cta">
            ${route.icon || ''}
            <span>${route.label}</span>
          </a>
        </li>`;
    } else {
      return `<li class="nav__item"><a class="nav__link ${active? 'active':''}" href="${route.href}">${route.label}</a></li>`;
    }
  }

  const header = document.getElementById('site-header');
  if(header){
    header.innerHTML = `
      <div class="container nav nav--centered">
        <div class="nav__left">
          <a class="logo" href="index.html" aria-label="Início">
            <img src="img/icon.png" alt="Logo" onerror="this.onerror=null;this.src='assets/img/logo.svg'" />
          </a>
        </div>
        <nav class="nav__center" aria-label="Principal">
          <ul class="nav__list">
            ${routes.map(route => navLink(route)).join('')}
          </ul>
          <button class="nav__toggle" aria-label="Abrir menu" aria-expanded="false" aria-controls="mobileMenu">☰</button>
        </nav>
        <div class="nav__right">
          <button class="nav__toggle" aria-label="Abrir menu" aria-expanded="false" aria-controls="mobileMenu">☰</button>
        </div>
      </div>
      <div id="mobileMenu" class="mobile-menu" hidden>
        <ul>
          ${routes.map(route => navLink(route)).join('')}
        </ul>
      </div>
    `;

    // Lógica do menu hamburguer
    const toggles = header.querySelectorAll('.nav__toggle');
    const mobileMenu = header.querySelector('#mobileMenu');
    
    function closeMenu() {
      mobileMenu.hidden = true;
      toggles.forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
    }
    
    function openMenu() {
      mobileMenu.hidden = false;
      toggles.forEach(toggle => toggle.setAttribute('aria-expanded', 'true'));
    }
    
    // Função para animar o botão
    function animateButton(button) {
      button.classList.add('animate');
      setTimeout(() => {
        button.classList.remove('animate');
      }, 500);
    }
    
    // Função para configurar os botões de toggle
    function setupToggle(toggle) {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const isOpen = mobileMenu.hidden === false;
        
        // Anima o botão
        animateButton(toggle);
        
        // Alterna o menu com um pequeno atraso para sincronizar com a animação
        setTimeout(() => {
          if (isOpen) closeMenu(); else openMenu();
        }, 100);
      });
      
      // Efeito de hover
      toggle.addEventListener('mouseenter', () => {
        toggle.style.transform = 'translateY(-2px)';
      });
      
      toggle.addEventListener('mouseleave', () => {
        toggle.style.transform = '';
      });
    }
    
    // Configura todos os botões de toggle
    toggles.forEach(toggle => setupToggle(toggle));
    
    // Fecha o menu ao clicar em um link
    const links = mobileMenu.querySelectorAll('a');
    links.forEach(link => link.addEventListener('click', closeMenu));
    
    // Fecha o menu ao clicar fora
    document.addEventListener('click', (e) => {
      const isClickInside = header.contains(e.target);
      if (!isClickInside) closeMenu();
    });
    
    // Fecha o menu ao redimensionar para desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMenu();
    });

    // (Área do Paciente agora abre em nova página: paciente.html)

    // Nota: A lógica de acesso admin foi movida para a logo do rodapé (ver abaixo)
  }

  // Adiciona efeito de pulso ao botão 'Área do Paciente'
  document.addEventListener('DOMContentLoaded', function() {
    const pacienteBtns = document.querySelectorAll('.nav__cta');
    pacienteBtns.forEach(btn => {
      // Adiciona a classe pulse após um pequeno atraso
      setTimeout(() => {
        btn.classList.add('pulse');
        
        // Remove a classe após a animação para que possa ser ativada novamente
        setTimeout(() => {
          btn.classList.remove('pulse');
        }, 2000);
      }, 1000);
      
      // Adiciona um efeito de clique
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const href = this.getAttribute('href');

        // Efeito de clique
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
          this.style.transform = '';
          // Transição dourada com overlay + barra de progresso
          if (window.startGoldTransition) {
            window.startGoldTransition(href);
          } else {
            window.location.href = href;
          }
        }, 200);
      });
    });
  });

  const footer = document.getElementById('site-footer');
  if(footer){
    const year = new Date().getFullYear();
    footer.innerHTML = `
      <div class="container">
        <div style="display:flex; align-items:center; gap:12px;">
          <span class="logo" style="width:36px;height:36px;">
            <img src="img/icon.png" alt="Logo" onerror="this.onerror=null;this.src='assets/img/logo.svg'" />
          </span>
          <strong class="metallic-text">Dra. Thatiane Leme</strong>
        </div>
        <small>© 2025 - Advogada Tributária e Previdenciária</small>
        <small>OAB/SP 431.971</small>
        <small>Desenvolvido por <a class="credit-link" href="https://www.instagram.com/lfinfo_sjb" target="_blank" rel="noopener">Lfinfo</a></small>
      </div>
    `;

    // Admin: triple-click on footer logo to open password modal
    const footerLogo = footer.querySelector('.logo');
    let clicks = [];
    function resetClicks(){ clicks = []; }
    function isTriple(){
      const now = Date.now();
      clicks = clicks.filter(t=> now - t < 600);
      clicks.push(now);
      return clicks.length >= 3;
    }
    function closeAdminModal(modal){ if(modal && modal.parentNode){ modal.parentNode.removeChild(modal); } }
    function openAdminModal(){
      const modal = document.createElement('div');
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="adminModalTitle">
          <h3 id="adminModalTitle" class="modal-title">Acesso Administrativo</h3>
          <p class="modal-desc">Informe a senha para acessar o painel.</p>
          <input id="adminPass" type="password" class="modal-input" placeholder="Senha" />
          <div class="modal-actions">
            <button id="adminCancel" class="btn-ghost">Cancelar</button>
            <button id="adminConfirm" class="btn-primary btn-sm btn-shine">Entrar</button>
          </div>
          <p id="adminError" class="modal-error" hidden>Senha incorreta.</p>
        </div>`;
      document.body.appendChild(modal);
      const input = modal.querySelector('#adminPass');
      const err = modal.querySelector('#adminError');
      setTimeout(()=> input.focus(), 50);
      function onCancel(){ closeAdminModal(modal); }
      function onConfirm(){
        if((input.value||'') === 'remo2025'){
          err.hidden = true;
          closeAdminModal(modal);
          location.href = 'admin.html';
        } else {
          err.hidden = false;
        }
      }
      modal.addEventListener('click', (e)=>{ if(e.target === modal) onCancel(); });
      document.addEventListener('keydown', function onKey(e){ if(e.key==='Escape'){ onCancel(); document.removeEventListener('keydown', onKey); } });
      modal.querySelector('#adminCancel').addEventListener('click', onCancel);
      modal.querySelector('#adminConfirm').addEventListener('click', onConfirm);
    }
    if(footerLogo){
      footerLogo.addEventListener('click', (e)=>{
        // Clique simples não faz nada; só 3 cliques rápidos abrem o modal
        if(isTriple()){
          openAdminModal();
          resetClicks();
        }
      });
    }
  }
  // Carrega efeitos dourados globalmente
  (function loadGoldEffects(){
    if (!window.__goldEffectsLoaded__) {
      window.__goldEffectsLoaded__ = true;
      const s = document.createElement('script');
      s.src = 'assets/js/gold-effects.js';
      s.defer = true;
      document.head.appendChild(s);
    }
  })();
})();
