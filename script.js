// script.js — comportamento: loading, animações e interatividade leves
(function(){
  'use strict';

  // esconder a tela de loading de forma suave
  function hideLoading(){
    const loading = document.getElementById('loading-screen');
    if(!loading) return;
    loading.style.opacity = '0';
    loading.style.visibility = 'hidden';
    // remover do fluxo após a transição
    setTimeout(()=>{
      if(loading && loading.parentNode){
        loading.parentNode.removeChild(loading);
      }
    }, 600);
  }

  // animar barras de habilidade quando a seção aparecer
  function animateSkills(){
    const skills = document.querySelectorAll('.skill-fill');
    if(!skills.length) return;

    const io = new IntersectionObserver((entries, obs)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          skills.forEach((el,i)=>{
            const pct = el.dataset.percentage || 0;
            setTimeout(()=> el.style.width = pct + '%', i*80);
          });
          obs.disconnect();
        }
      });
    },{threshold:0.25});

    const target = document.getElementById('habilidades');
    if(target) io.observe(target);
    else {
      // fallback: animar após 800ms
      setTimeout(()=>skills.forEach(el=>el.style.width = (el.dataset.percentage||0)+'%'),800);
    }
  }

  // smooth scroll para anchors
  function bindSmoothScroll(){
    document.querySelectorAll('a[href^="#"]').forEach(link=>{
      link.addEventListener('click', function(e){
        const href = this.getAttribute('href');
        if(href.length>1){
          e.preventDefault();
          const target = document.querySelector(href);
          if(target) target.scrollIntoView({behavior:'smooth',block:'start'});
        }
      });
    });
  }

  // handler simples do formulário
  function bindContact(){
    const form = document.querySelector('.contato-form');
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const nome = form.querySelector('input[type="text"]').value || '—';
      const email = form.querySelector('input[type="email"]').value || '—';
      // feedback simples — você pode integrar um serviço real depois
      alert(`Obrigado, ${nome}! Sua mensagem foi recebida (exemplo).\nEmail: ${email}`);
      form.reset();
    });
  }

  // inicialização ao carregar recursos (imagens, fontes)
  window.addEventListener('load', function(){
    // pequeno delay para garantir pintura inicial
    setTimeout(hideLoading, 200);
  });

  // DOM pronto
  document.addEventListener('DOMContentLoaded', function(){
    animateSkills();
    bindSmoothScroll();
    bindContact();
    initReveal();
    bindRipples();
    bindTilt();
    bindBackToTop();
    initProfile();
  });

  /* -- Reveal on scroll -- */
  function initReveal(){
    const obs = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          e.target.classList.add('show');
        }
      });
    },{threshold:0.18});

    // Observe common elements
    document.querySelectorAll('section, .projeto-card, .stat, .hero-content').forEach(el=>{
      el.classList.add('reveal');
      obs.observe(el);
    });
  }

  /* -- Ripple effect -- */
  function bindRipples(){
    const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .btn-small');
    buttons.forEach(btn=>{
      btn.classList.add('ripple');
      btn.addEventListener('click', function(e){
        const rect = btn.getBoundingClientRect();
        const ink = document.createElement('span');
        ink.className = 'ripple-ink';
        const size = Math.max(rect.width, rect.height);
        ink.style.width = ink.style.height = size + 'px';
        ink.style.left = (e.clientX - rect.left - size/2) + 'px';
        ink.style.top = (e.clientY - rect.top - size/2) + 'px';
        btn.appendChild(ink);
        setTimeout(()=> ink.remove(), 700);
      });
    });
  }

  /* -- Tilt effect on project cards -- */
  function bindTilt(){
    const cards = document.querySelectorAll('.projeto-card');
    cards.forEach(card=>{
      // wrap inner content to apply transform
      if(!card.querySelector('.card-inner')){
        const inner = document.createElement('div');
        inner.className = 'card-inner';
        while(card.firstChild) inner.appendChild(card.firstChild);
        card.appendChild(inner);
      }
      const inner = card.querySelector('.card-inner');
      card.addEventListener('mousemove', function(e){
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 6).toFixed(2);
        const rotateY = (x * 6).toFixed(2);
        inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        inner.style.boxShadow = `${-rotateY*2}px ${rotateX*2}px 30px rgba(0,0,0,0.35)`;
      });
      card.addEventListener('mouseleave', function(){
        inner.style.transform = '';
        inner.style.boxShadow = '';
      });
    });
  }

  /* -- Back to top button -- */
  function bindBackToTop(){
    const btn = document.getElementById('back-to-top');
    if(!btn) return;
    window.addEventListener('scroll', function(){
      if(window.scrollY > 300) btn.classList.add('show'); else btn.classList.remove('show');
    });
    btn.addEventListener('click', function(){
      window.scrollTo({top:0,behavior:'smooth'});
    });
  }

  /* -- Profile image upload & preview (stored in localStorage) -- */
  function svgPlaceholder(initials){
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512'><rect width='100%' height='100%' rx='20' fill='%23060712'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Inter, Arial' font-size='160' fill='%23e6eef8'>${initials}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function setProfileImage(dataUrl){
    const navImg = document.getElementById('nav-profile-img');
    const heroImg = document.getElementById('hero-profile-img');
    if(navImg) navImg.src = dataUrl;
    if(heroImg) heroImg.src = dataUrl;
  }

  function initProfile(){
    const avatar = document.getElementById('nav-avatar');
    // load from localStorage
    const stored = localStorage.getItem('md_profile_img');
    if(stored){
      setProfileImage(stored);
    } else {
      setProfileImage(svgPlaceholder('IM'));
      // try to load a profile.jpg placed in the project root (uploaded via attachment)
      // if the file exists (when served), use it as profile image automatically
      try {
        const probe = new Image();
        probe.onload = function(){
          // file exists and loaded
          setProfileImage('profile.jpg');
          try{ localStorage.setItem('md_profile_img', 'profile.jpg'); }catch(e){}
        };
        probe.onerror = function(){ /* not found, ignore */ };
        probe.src = 'profile.jpg';
      } catch(e){}
    }

    if(avatar){
      avatar.addEventListener('click', ()=>{
        // Removed input click logic
      });
    }
  }
})();