/* Lunna Dias: movimento com a biblioteca Motion (motion.dev). Sem JavaScript, ou com
   "reduzir movimento" ligado no aparelho, a página inteira continua visível e utilizável. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const M = window.Motion;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches || !M;
  const noAr = /(^|\.)lunnadias\.com\.br$/.test(location.hostname); // só envia e-mail de verdade no domínio oficial
  const mola = { type: 'spring', visualDuration: .6, bounce: .18 };
  const saida = [.16, 1, .3, 1];
  document.documentElement.classList.add("js");
  if (!calmo) document.documentElement.classList.add("anima");

  /* menu do celular */
  const menu = $('#menu'), abre = $('.abre-menu');
  const fecha = () => { menu.classList.remove('aberto'); abre.setAttribute('aria-expanded', 'false'); };
  abre?.addEventListener('click', () => {
    const vai = !menu.classList.contains('aberto');
    if (!vai) return fecha();
    menu.classList.add('aberto'); abre.setAttribute('aria-expanded', 'true');
    if (!calmo) M.animate($$('a', menu), { opacity: [0, 1], x: [-18, 0] }, { delay: M.stagger(.03), duration: .45, ease: saida });
  });
  menu?.addEventListener('click', e => e.target.closest('a') && fecha());
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.classList.contains('aberto')) { fecha(); abre.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.topo')) menu && fecha(); });

  /* abertura: a peça roxa do logo fica atrás da Lunna e cresce até virar a próxima seção */
  const abertura = $('.abertura');
  if (abertura) {
    const palco = $('.palco'), svg = $('.peca'), peca = $('path', svg), figura = $('.figura'), texto = $('.abertura-texto');
    const C = [812, 288]; // ponto cheio da peça, de onde ela cresce
    let x0, y0, e0, e1, alvo = 0, agora = 0, entrada = calmo ? 1 : 0, vivo = false;
    const mede = () => {
      const W = palco.clientWidth, H = palco.clientHeight, w = figura.offsetWidth, h = figura.offsetHeight;
      const cel = W <= 900;
      x0 = figura.offsetLeft + w * (cel ? .42 : .4); y0 = H - h * (cel ? .68 : .7);
      const par = $('p', texto), livre = x0 - par.offsetLeft - par.offsetWidth - 28; // a peça nunca encosta no texto
      e0 = cel ? h * .98 / 290 : Math.min(h * .95 / 290, livre / 203);
      e1 = Math.hypot(Math.max(x0, W - x0), Math.max(y0, H - y0)) / 44;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); desenha();
    };
    const desenha = () => {
      const p = Math.max(0, Math.min(1, (agora - .04) / .58));
      const k = e0 * entrada * Math.pow(e1 / e0, p * p * (3 - 2 * p));
      peca.setAttribute('transform', `translate(${x0} ${y0}) rotate(${(1 - entrada) * -50 - p * 24}) scale(${Math.max(k, .001)}) translate(${-C[0]} ${-C[1]})`);
      const t = Math.min(1, agora / .3), f = Math.max(0, Math.min(1, (agora - .14) / .4));
      texto.style.opacity = 1 - t; texto.style.visibility = t >= 1 ? 'hidden' : ''; texto.style.transform = `translateY(${-60 * t}px)`;
      if (entrada === 1) figura.style.transform = `translateY(${f * f * 108}%) scale(${1 + agora * .12})`;
    };
    const quadro = () => { agora += (alvo - agora) * .16; if (Math.abs(alvo - agora) < .0004) { agora = alvo; vivo = false; } desenha(); if (vivo) requestAnimationFrame(quadro); };
    mede(); new ResizeObserver(mede).observe(palco); figura.addEventListener('load', mede);
    if (!calmo) {
      M.scroll(p => { alvo = p; if (!vivo) { vivo = true; requestAnimationFrame(quadro); } }, { target: abertura, offset: ['start start', 'end end'] });
      M.animate(0, 1, { type: 'spring', visualDuration: .9, bounce: .25, delay: .1, onUpdate: v => { entrada = v; desenha(); }, onComplete: () => { entrada = 1; desenha(); } });
      M.animate('h1 i', { y: ['110%', '0%'] }, { duration: 1, ease: saida, delay: M.stagger(.09, { startDelay: .15 }) });
      M.animate(figura, { y: ['30%', '0%'] }, { type: 'spring', visualDuration: .8, bounce: .12, delay: .2 });
    }
  }

  if (!calmo) {
    /* frase de apresentação acende palavra por palavra, no ritmo da leitura */
    const leitura = $('.leitura');
    if (leitura) {
      const palavras = leitura.textContent.trim().split(/\s+/);
      leitura.setAttribute('aria-label', palavras.join(' '));
      leitura.innerHTML = palavras.map(p => `<span aria-hidden="true">${p}</span>`).join(' ');
      const s = [...leitura.children];
      M.scroll(p => s.forEach((e, i) => { e.style.opacity = .3 + .7 * Math.max(0, Math.min(1, p * (s.length + 4) - i)); }), { target: leitura, offset: ['start 0.85', 'end 0.5'] });
    }
    /* profundidade ligada à rolagem */
    const liga = (el, quadros, alvo, offset = ['start end', 'end start']) => { if (el) M.scroll(M.animate(el, quadros, { ease: 'linear' }), { target: alvo || el, offset }); };
    liga($('.palestras-fundo'), { y: ['-5%', '5%'] }, $('.palestras'));
    liga($('.consultorias>img'), { y: ['22%', '0%'] }, $('.consultorias'), ['start end', 'end end']);
    liga($('.contato-chamada img'), { y: ['30%', '0%'] }, $('.contato-chamada'), ['start end', 'end end']);
    liga($('.midia>img'), { y: ['25%', '0%'] }, $('.midia'), ['start end', 'end end']);
    const fila = $('.turmas div');
    if (fila) { M.scroll(p => { fila.style.transform = `translateX(${-p * Math.max(0, fila.scrollWidth - innerWidth)}px)`; }, { target: $('.turmas'), offset: ['start end', 'end start'] }); }
    /* as capas se abrem em leque quando aparecem */
    const capas = $$('.ebooks .capas img');
    if (capas.length) M.inView('.ebooks .capas', () => { M.animate(capas, { rotate: [-9, 0], y: [50, 0] }, { ...mola, delay: M.stagger(.08) }); }, { amount: .35 });
    M.press('.botao', el => { M.animate(el, { scale: .96 }, { type: 'spring', stiffness: 900, damping: 40 }); return () => M.animate(el, { scale: 1 }, { type: 'spring', stiffness: 500, damping: 18 }); });
  }

  /* treinamentos: um aberto por vez, com altura animada */
  const itens = $$('details');
  const abreItem = (d, sim) => {
    const c = $('.dobra', d);
    if (calmo) { d.open = sim; return; }
    if (sim) { d.classList.remove('fechando'); d.open = true; M.animate(c, { height: [c.offsetHeight === c.scrollHeight ? 0 : c.offsetHeight, c.scrollHeight] }, { duration: .55, ease: saida }).then(() => { if (!d.classList.contains('fechando')) c.style.height = 'auto'; }); }
    else { d.classList.add('fechando'); M.animate(c, { height: [c.offsetHeight, 0] }, { duration: .4, ease: saida }).then(() => { if (d.classList.contains('fechando')) { d.open = false; d.classList.remove('fechando'); c.style.height = 'auto'; } }); }
  };
  itens.forEach(d => $('summary', d).addEventListener('click', e => {
    e.preventDefault(); const sim = !d.open || d.classList.contains('fechando');
    itens.forEach(o => { if (o !== d && o.open) abreItem(o, false); }); abreItem(d, sim);
  }));

  /* frases */
  const trilho = $('.trilho');
  const anda = n => trilho.scrollBy({ left: n * (trilho.children[1].offsetLeft - trilho.children[0].offsetLeft), behavior: calmo ? 'auto' : 'smooth' });
  $$('[data-vai]').forEach(b => b.addEventListener('click', () => anda(+b.dataset.vai)));
  trilho?.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); anda(n); } });

  /* depoimentos */
  const falas = $$('.falas article'), rostos = $('.rostos');
  if (falas.length) {
    let atual = 0;
    const mostra = (i, foco) => {
      if (i === atual && falas[i].classList.contains('ativo')) return;
      const lado = i > atual ? 1 : -1; atual = i;
      falas.forEach((f, k) => f.classList.toggle('ativo', k === i));
      [...rostos.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      if (foco) rostos.children[i].focus();
      if (!calmo && pronto) {
        M.animate($('img', falas[i]), { x: [lado * 60, 0], rotate: [lado * 4, 0], opacity: [.2, 1] }, mola);
        M.animate($$('blockquote,p', falas[i]), { x: [lado * 40, 0], opacity: [0, 1] }, { ...mola, delay: M.stagger(.06) });
      }
    };
    let pronto = false;
    falas.forEach((f, i) => {
      const b = document.createElement('button'), nome = $('b', f).textContent, img = $('img', f);
      b.type = 'button'; b.id = 'aba-' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', nome); b.setAttribute('aria-controls', f.id = 'fala-' + i);
      const im = new Image(144, 144); im.src = img.getAttribute('src'); im.alt = ''; im.loading = 'lazy'; b.append(im);
      f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', b.id);
      b.addEventListener('click', () => mostra(i)); rostos.append(b);
    });
    rostos.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); mostra((atual + n + falas.length) % falas.length, true); } });
    mostra(0); pronto = true;
  }

  /* vídeos: o player só carrega quando a pessoa pede */
  const cinema = $('.cinema');
  if (cinema && noAr) {
    $$('[data-video]').forEach(a => a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey) return; e.preventDefault();
      $('.tela', cinema).innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0" title="${a.textContent.trim()}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      $('a', cinema).href = a.href; cinema.showModal();
      if (!calmo) M.animate(cinema, { scale: [.9, 1], opacity: [0, 1] }, mola);
    }));
    $('button', cinema).addEventListener('click', () => cinema.close());
    cinema.addEventListener('click', e => e.target === cinema && cinema.close());
    cinema.addEventListener('close', () => { $('.tela', cinema).innerHTML = ''; });
  }

  /* formulários: enviam sem sair da página; se falhar, cai no envio comum */
  const libera = () => $$('.baixar').forEach(a => { a.hidden = false; });
  const formulario = (id, ok, depois) => $(id)?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, aviso = $('.aviso', f), b = $('button', f);
    if (!noAr) { aviso.textContent = 'Esta é uma prévia: o envio e os downloads funcionam só no site publicado.'; return; }
    b.disabled = true; aviso.textContent = 'Enviando...';
    try {
      const dados = Object.fromEntries(new FormData(f)); delete dados._next;
      const r = await fetch(f.action.replace('.co/', '.co/ajax/'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dados) });
      const j = await r.json(); if (!r.ok || String(j.success) !== 'true') throw 0;
      aviso.textContent = ok; f.reset(); depois?.();
    } catch { aviso.textContent = ''; f.submit(); }
    b.disabled = false;
  });
  formulario('#form-ebooks', 'E-mail recebido. Os três e-books estão liberados!', libera);
  formulario('#form-contato', 'Mensagem enviada. Obrigada pelo contato, logo responderei!');
})();
