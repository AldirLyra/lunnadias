/* Lunna Dias: movimento com a biblioteca Motion (motion.dev). Sem JavaScript, ou com
   "reduzir movimento" ligado no aparelho, a página inteira continua visível e utilizável. */
/* Cole aqui os dados das contas gratuitas (passo a passo no Readme.txt). Vazio = continua no FormSubmit. */
const FORMULARIOS = {
  brevo: '',     // e-books: endereço do formulário no Brevo, começa com https:// e tem sibforms.com
  web3forms: '', // contato: chave de acesso do Web3Forms
};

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

  if (!calmo) {
    /* frase de apresentação acende palavra por palavra, no ritmo da leitura */
    const leitura = $('.leitura');
    if (leitura) {
      const palavras = leitura.textContent.trim().split(/\s+/);
      leitura.setAttribute('aria-label', palavras.join(' '));
      leitura.innerHTML = palavras.map(p => `<span aria-hidden="true">${p}</span>`).join(' ');
      const s = [...leitura.children];
      M.scroll(p => s.forEach((e, i) => { e.style.opacity = .25 + .75 * Math.max(0, Math.min(1, p * (s.length + 4) - i)); }), { target: leitura, offset: ['start 0.85', 'end 0.5'] });
    }
    /* profundidade ligada à rolagem */
    const liga = (el, quadros, alvo, offset = ['start end', 'end start']) => { if (el) M.scroll(M.animate(el, quadros, { ease: 'linear' }), { target: alvo || el, offset }); };
    const [f1, f2, f3] = $$('.foto'), [t1, t2, t3] = $$('.fala');
    if (f3) {
      const faixa = (p, a, b) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
      const texto = (el, v, y) => { el.style.opacity = v; el.style.visibility = v < .02 ? 'hidden' : 'visible'; el.style.transform = `translateY(${y}px)`; };
      M.scroll(p => {
        const a = faixa(p, .19, .38), b = faixa(p, .65, .84);
        f1.style.transform = `scale(${1 + p * .3})`; f2.style.transform = `scale(${1.14 - faixa(p, .1, .7) * .14})`; f3.style.transform = `scale(${1.14 - faixa(p, .55, 1) * .14})`;
        f1.style.opacity = 1 - faixa(p, .12, .32); f2.style.opacity = a * (1 - faixa(p, .58, .78)); f3.style.opacity = b;
        const s1 = faixa(p, .08, .24), e2 = faixa(p, .28, .42), s2 = faixa(p, .56, .68), e3 = faixa(p, .72, .88);
        texto(t1, 1 - s1, -50 * s1); texto(t2, e2 * (1 - s2), 50 * (1 - e2) - 50 * s2); texto(t3, e3, 50 * (1 - e3));
      }, { target: $('.abertura'), offset: ['start start', 'end end'] });
    }
    /* a foto da palestra abre até ocupar a tela */
    liga($('.palestras-fundo'), { clipPath: ['inset(14% 9% 14% 9% round 40px)', 'inset(0% 0% 0% 0% round 0px)'] }, $('.palestras'), ['start 0.9', 'start 0.1']);
    liga($('.palestras-fundo'), { y: ['-5%', '5%'] }, $('.palestras'));
    liga($('.consultorias>img'), { y: ['24%', '0%'] }, $('.consultorias'), ['start end', 'end end']);
    liga($('.contato-chamada img'), { y: ['24%', '0%'] }, $('.contato-chamada'), ['start end', 'end end']);
    liga($('.midia>img'), { y: ['24%', '0%'] }, $('.midia'), ['start end', 'end end']);
    const fila = $('.turmas div');
    if (fila) { M.scroll(p => { fila.style.transform = `translateX(${-p * Math.max(0, fila.scrollWidth - innerWidth)}px)`; }, { target: $('.turmas'), offset: ['start end', 'end start'] }); }
    /* entradas: cada grupo aparece em sequência quando chega na tela, uma vez só */
    const entra = (itens, classe, passo = .08, quando = itens[0]) => {
      if (!quando || quando.getBoundingClientRect().top < innerHeight * .9) return; // já visível: fica como está
      itens.forEach((e, i) => { e.classList.add('espera'); e.style.setProperty('--d', (i * passo).toFixed(2) + 's'); });
      M.inView(quando, () => { itens.forEach(e => { e.classList.remove('espera'); e.classList.add(classe); }); }, { margin: '0px 0px -14% 0px' });
    };
    $$('main h2:not(.leitura)').forEach(h => {
      const palavras = h.textContent.trim().split(/\s+/); h.setAttribute('aria-label', palavras.join(' '));
      h.innerHTML = palavras.map(p => `<span class="palavra" aria-hidden="true">${p}</span>`).join(' ');
      entra([...h.children], 'sobe', .07, h);
    });
    ['.consultorias li', '.midia li', '.treinos-lista details, .linha-externa', '.rostos button', '.ebooks .capas li'].forEach(q => entra($$(q), 'sobe', .09));
    $$('.feitos>div').forEach(e => entra([e], 'sobe'));
    entra($$('.clientes li'), 'surge', .045);
    $$('.eventos-grade span, .blog-grade span').forEach(e => entra([e], 'abre', 0, e.parentElement));
    /* os números contam até o valor real */
    $$('.feitos dt').forEach(e => {
      const fim = e.textContent, n = parseInt(fim, 10); if (e.getBoundingClientRect().top < innerHeight) return;
      M.inView(e, () => {
        let t0; const conta = t => { t0 ??= t; const k = Math.min(1, (t - t0) / 1400); e.textContent = k === 1 ? fim : fim.replace(/\d+/, Math.round(n * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(conta); };
        requestAnimationFrame(conta);
      }, { margin: '0px 0px -14% 0px' });
    });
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

  /* formulários: a configuração fica em FORMULARIOS, no topo do arquivo */
  const abriu = Date.now(), libera = () => $$('.baixar').forEach(a => { a.hidden = false; });
  /* robô preenche o campo escondido ou envia rápido demais */
  const robo = f => f.elements.site.value !== '' || Date.now() - abriu < 3000;
  const manda = async (url, dados) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dados) });
    const j = await r.json(); if (!r.ok || String(j.success) !== 'true') throw 0;
  };
  const formulario = (id, ok, envia) => $(id)?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, aviso = $('.aviso', f), b = $('button', f);
    if (!noAr) { aviso.textContent = 'Esta é uma prévia: o envio e os downloads funcionam só no site publicado.'; return; }
    if (robo(f)) { aviso.textContent = 'Não deu para enviar. Aguarde alguns segundos e tente de novo.'; return; }
    b.disabled = true; aviso.textContent = 'Enviando...';
    const dados = Object.fromEntries(new FormData(f)); delete dados.site;
    try { if (await envia(dados, aviso) !== false) { aviso.textContent = ok; f.reset(); } }
    catch { aviso.textContent = 'Não consegui enviar agora. Tente de novo ou chame no WhatsApp (63) 99241-2070.'; }
    b.disabled = false;
  });
  const reserva = dados => manda('https://formsubmit.co/ajax/' + ['eu', 'lunnadias.com.br'].join('@'), dados);

  formulario('#form-ebooks', 'E-mail recebido. Os três e-books estão liberados!', async dados => {
    if (!FORMULARIOS.brevo) { await reserva(dados); return libera(); }
    /* Brevo: guarda o contato na lista e envia o e-mail de confirmação; o link dele abre emailRecebido.html */
    const f = document.createElement('form'); f.method = 'post'; f.action = FORMULARIOS.brevo; f.hidden = true;
    Object.entries({ EMAIL: dados.email, email_address_check: '', locale: 'pt' }).forEach(([name, value]) => f.append(Object.assign(document.createElement('input'), { name, value })));
    document.body.append(f); f.submit(); return false;
  });

  const contato = $('#form-contato');
  if (contato && noAr && FORMULARIOS.web3forms) {
    /* verificação "não sou um robô" do hCaptcha, incluída no plano gratuito do Web3Forms */
    const c = Object.assign(document.createElement('div'), { className: 'h-captcha' }); c.dataset.captcha = 'true'; c.dataset.theme = 'dark'; $('button', contato).before(c);
    document.head.append(Object.assign(document.createElement('script'), { src: 'https://web3forms.com/client/script.js', async: true }));
  }
  formulario('#form-contato', 'Mensagem enviada. Obrigada pelo contato, logo responderei!', async (dados, aviso) => {
    if (!FORMULARIOS.web3forms) return reserva(dados);
    if (!dados['h-captcha-response']) { aviso.textContent = 'Marque a caixa "sou humano" antes de enviar.'; return false; }
    await manda('https://api.web3forms.com/submit', { access_key: FORMULARIOS.web3forms, from_name: 'Site Lunna Dias', ...dados });
  });
})();
