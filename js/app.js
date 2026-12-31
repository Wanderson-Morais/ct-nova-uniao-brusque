// CT Nova União PF Brusque
const FAIXAS = [["Branca","#FFFFFF",4,200],
  ["Cinza","#8E9096",4,15],
  ["Amarela","#FFD400",7,15],
  ["Laranja","#F05A28",10,15],
  ["Verde","#006B3A",13,15],
  ["Azul","#1C75BC",16,200],
  ["Roxa","#7A1FB8",16,200],
  ["Marrom","#5E3714",18,200],
  ["Preta","#101116",19,200],
  ["Vermelha e preta","linear-gradient(90deg, #E3141C 50%, #101116 50%)",49,200],
  ["Vermelha e branca","linear-gradient(90deg, #E3141C 50%, #FFFFFF 50%)",56,200],
  ["Vermelha","#E3141C",66,200]];

class Pagina {
  constructor() {
    const id = (n) => document.getElementById(n);
    this.raiz = id('pagina'); this.fio = id('fio'); this.trilho = id('trilho'); this.mapa = id('mapa');
    this.foto = 0; this.auto = true; this.parado = false; this.foco = false; this.cenas = [];
    this.miniaturas = Array.from(document.querySelectorAll('[data-foto]'));
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');

    // carrossel
    id('anterior').addEventListener('click', () => this.irPara(this.foto - 1));
    id('proxima').addEventListener('click', () => this.irPara(this.foto + 1));
    id('pausar').addEventListener('click', () => this.ligarAuto(!this.auto));
    this.miniaturas.forEach((b, i) => b.addEventListener('click', () => this.irPara(i)));
    this.trilho.addEventListener('scroll', () => this.lerFoto(), { passive: true });
    const g = id('galeria');
    g.addEventListener('mouseenter', () => { this.parado = true; });
    g.addEventListener('mouseleave', () => { this.parado = false; });
    g.addEventListener('focusin', (e) => { this.foco = e.target.matches(':focus-visible'); });
    g.addEventListener('focusout', () => { this.foco = false; });
    g.addEventListener('touchstart', () => { clearTimeout(this.espera); this.parado = true; }, { passive: true });
    g.addEventListener('touchend', () => { this.espera = setTimeout(() => { this.parado = false; }, 6000); });

    // idade e faixas
    id('idade').addEventListener('input', (e) => this.mostrarIdade(Number(e.target.value)));
    this.mostrarIdade(Number(id('idade').value));

    // mapa
    id('abre-mapa').addEventListener('click', () => { if (!this.mapa.open) this.mapa.showModal(); });
    id('fecha-mapa').addEventListener('click', () => this.mapa.close());
    this.mapa.addEventListener('click', (e) => { if (e.target === this.mapa) this.mapa.close(); });

    // movimento
    window.addEventListener('scroll', () => this.medir(), { passive: true });
    this.raiz.addEventListener('click', (e) => this.empurrar(e));
    this.mq.addEventListener('change', () => { this.ligarAuto(!this.mq.matches); this.desmontar(); if (!this.mq.matches) this.animar(); });
    this.ligarAuto(!this.mq.matches);
    this.contar();
    this.medir();
    if (!this.mq.matches) this.animar();
  }
  ligarAuto(sim) {
    this.auto = sim;
    const b = document.getElementById('pausar');
    b.setAttribute('aria-label', sim ? 'Pausar as fotos' : 'Passar as fotos sozinhas');
    b.querySelector('path').setAttribute('d', sim ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3L20 12L6 21z');
    document.getElementById('contador').setAttribute('aria-live', sim ? 'off' : 'polite');
  }
  contar() {
    clearInterval(this.relogio);
    this.relogio = setInterval(() => {
      if (this.auto && !this.parado && !this.foco && !document.hidden) this.irPara(this.foto + 1);
    }, 6000);
  }
  mostrarFoto(i) {
    this.foto = i;
    document.getElementById('contador').textContent = (i + 1) + ' de 6';
    this.miniaturas.forEach((b, n) => {
      b.style.borderColor = n === i ? '#B8161D' : '#FFFFFF';
      b.setAttribute('aria-current', n === i ? 'true' : 'false');
    });
  }
  mostrarIdade(a) {
    document.getElementById('idade-texto').textContent = a + ' anos';
    const lista = document.getElementById('faixas-idade'), nomes = FAIXAS.filter((f) => a >= f[2] && a <= f[3]);
    if (this.nomes === nomes.map((f) => f[0]).join()) return;
    this.nomes = nomes.map((f) => f[0]).join();
    const antes = new Map(Array.from(lista.children).map((e) => [e.textContent, e]));
    lista.replaceChildren(...nomes.map((f) => {
      if (antes.has(f[0])) return antes.get(f[0]);
      const e = document.createElement('span'), cor = document.createElement('span');
      e.className = 'chip';
      e.style.cssText = 'display: inline-flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 600';
      cor.style.cssText = 'width: 44px; height: 18px; border: 1px solid #101116; background: ' + f[1];
      e.append(cor, f[0]);
      return e;
    }));
  }
  empurrar(e) {
    if (this.mq.matches || !e.target.closest) return;
    const nova = e.target.closest('#faixas li > div[aria-hidden]'), abre = e.target.closest('[data-f]');
    const mexe = (el, g, eixo) => {
      if (el.balanco) el.balanco.cancel();
      el.balanco = el.animate([0, 1, -.7, .45, -.25, .1, 0].map((k) => Object.assign({ transform: 'rotate(' + (g * k) + 'deg)', easing: 'ease-in-out' }, eixo)), { duration: 1500 });
    };
    if (nova) {
      const c = nova.getBoundingClientRect();
      mexe(nova, e.clientX < c.left + c.width / 2 ? -11 : 11, { transformOrigin: '50% 0' });
    } else if (abre) {
      const eixo = { transformBox: 'view-box', transformOrigin: '722px 146px' };
      abre.parentElement.querySelectorAll('[data-f="pe"], [data-f="pd"]').forEach((p) => mexe(p, p.getAttribute('data-f') === 'pe' ? 7 : -7, eixo));
    }
  }
  medir() {
    this.fundo = Math.max(this.fundo || 0, window.scrollY);
    if (!this.fio) return;
    const d = document.documentElement, t = d.scrollHeight - window.innerHeight;
    const p = t > 0 ? Math.min(1, window.scrollY / t) : 0;
    this.fio.style.transform = 'scaleX(' + p + ')';
    this.fio.style.backgroundColor = ['#FFFFFF', '#1C75BC', '#7A1FB8', '#5E3714', '#E3141C'][Math.min(4, Math.floor(p * 5))];
  }
  desmontar() {
    if (this.olho) this.olho.disconnect();
    this.olho = null;
    this.cenas.forEach((c) => { clearTimeout(c.prazo); c.vivas.forEach((a) => a.cancel()); });
    this.cenas = [];
  }
  animar() {
    const R = this.raiz;
    if (!R || !window.IntersectionObserver || !R.animate) return;
    const q = (s, e) => Array.from((e || R).querySelectorAll(s));
    const SAI = 'cubic-bezier(.05,.7,.1,1)', PULA = 'cubic-bezier(.175,.885,.32,1.275)', VAI = 'cubic-bezier(.4,0,.2,1)';
    const cena = (gatilho, pecas) => { if (gatilho) this.cenas.push({ el: gatilho, pecas, vivas: [], fase: 'fora' }); };
    const sobe = (e, d) => [e, [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], 560, d || 0, SAI];
    const pop = (e, d) => [e, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 380, d || 0, PULA];
    const estica = (e, d, t) => [e, [{ clipPath: 'inset(-40px 100% -40px -20px)' }, { clipPath: 'inset(-40px -20px -40px -20px)' }], t || 600, d || 0, VAI];
    const desce = (e, d) => [e, [{ clipPath: 'inset(-4px -30px 100% -30px)' }, { clipPath: 'inset(-4px -30px -30px -30px)' }], 520, d || 0, SAI];
    const balanca = (e, d, g) => [e, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(' + g + 'deg)' }, { transform: 'rotate(' + (-g * .55) + 'deg)' }, { transform: 'rotate(' + (g * .25) + 'deg)' }, { transform: 'rotate(0deg)' }], 1300, d, 'ease-in-out', { transformOrigin: '50% 0' }];
    const risca = (e, d, t) => { const n = Math.ceil(e.getTotalLength()) + 2; return [e, [{ strokeDasharray: n + ' ' + n, strokeDashoffset: n }, { strokeDasharray: n + ' ' + n, strokeDashoffset: 0 }], t, d, VAI]; };

    const H = q('header')[0], F = (n) => q('[data-f="' + n + '"]', H)[0], eixo = { transformBox: 'view-box', transformOrigin: '722px 146px' };
    const abre = [], h1 = q('h1', H)[0], lado = h1.parentElement.children[1];
    q('span', h1).forEach((e, i) => abre.push([e, [{ opacity: 0, transform: 'translateY(48px)' }, { opacity: 1, transform: 'none' }], 620, i * 90, SAI]));
    q('img', lado).forEach((e, i) => abre.push(pop(e, 260 + i * 110)));
    abre.push(sobe(q('p', lado)[0], 420), sobe(q('.bt', lado)[0], 500));
    ['l', 'r'].forEach((n) => q('path', F(n)).forEach((e) => abre.push(risca(e, 120, 620))));
    q('path', F('no')).forEach((e) => abre.push(risca(e, 700, 300)));
    ['pe', 'pd'].forEach((n, i) => {
      abre.push([F(n), [{ clipPath: 'inset(0 -40% 100% -40%)' }, { clipPath: 'inset(0 -40% -10% -40%)' }], 480, 860, 'cubic-bezier(.3,0,.6,1)']);
      const g = i ? -5 : 5;
      abre.push([F(n), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(' + g + 'deg)' }, { transform: 'rotate(' + (-g * .5) + 'deg)' }, { transform: 'rotate(' + (g * .2) + 'deg)' }, { transform: 'rotate(0deg)' }], 1400, 1150, 'ease-in-out', eixo]);
    });
    abre.push([F('no'), [{ transform: 'scale(1)' }, { transform: 'scale(.88)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], 420, 980, VAI, eixo]);
    abre.push([h1, [{ transform: 'none' }, { transform: 'scale(.98)' }, { transform: 'scale(1.008)' }, { transform: 'none' }], 420, 990, VAI, { transformOrigin: '0 100%' }]);
    cena(H, abre);

    q('section h2').forEach((h) => {
      const p = h.nextElementSibling;
      cena(h.parentElement, [estica(h, 0, 700)].concat(p ? [sobe(p, 180)] : []));
    });
    q('#treino > div > div:nth-child(2) > *').forEach((c, i) => {
      const f = c.children[1];
      cena(c, [sobe(c, i * 90), estica(f, 220 + i * 90, 520), [f.children[1], [{ transform: 'scaleX(0)' }, { transform: 'none' }], 320, 620 + i * 90, PULA, { transformOrigin: '100% 50%' }]]);
    });
    const gal = q('#treino [role=group]')[0];
    if (gal) { cena(gal, [sobe(gal)]); const m = gal.lastElementChild; cena(m, q('button', m).map((b, i) => pop(b, i * 60))); }
    q('#horarios > div > div:nth-child(2) > *').forEach((c, i) => {
      cena(c, [sobe(c, i * 70)].concat(q('li', c).map((l, k) => estica(l, 240 + i * 70 + k * 90, 380))));
    });
    const fita = q('#kimono')[0].previousElementSibling;
    cena(fita, [estica(fita, 0, 800)]);
    const kim = q('#kimono svg[role=img]')[0];
    if (kim) {
      const k = [], filhos = Array.from(kim.children);
      let n = 0, ultimo = 0;
      filhos.forEach((e) => {
        const t = e.tagName.toLowerCase();
        if (t === 'line') { ultimo = 420 + n * 130; n++; k.push([e, [{ opacity: 0 }, { opacity: 1 }], 120, ultimo, 'linear'], risca(e, ultimo, 420)); }
        else if (t === 'circle' || t === 'text') k.push([e, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], 340, ultimo + 160, PULA, { transformBox: 'fill-box', transformOrigin: 'center' }]);
      });
      cena(kim, k);
    }
    q('#kimono table').forEach((t) => cena(t, q('tbody tr', t).map((l, i) => [l, [{ opacity: 0, transform: 'translateX(-18px)' }, { opacity: 1, transform: 'none' }], 360, i * 60, SAI])));
    q('#faixas img').forEach((e) => cena(e, [sobe(e, 120)]));
    const barras = q('#faixas div[style*="position: absolute"][style*="width:"]');
    if (barras.length) cena(barras[0].parentElement.parentElement.parentElement, barras.map((b, i) => [b, [{ clipPath: 'inset(-2px 100% -2px 0)' }, { clipPath: 'inset(-2px -2px -2px 0)' }], 520, i * 24, SAI]));
    q('#faixas li').forEach((l) => {
      const f = l.firstElementChild, i = Array.from(l.parentElement.children).indexOf(l) % 9;
      if (!f || f.getAttribute('aria-hidden') !== 'true') return;
      cena(l, [desce(f, i * 55), balanca(f, i * 55 + 300, i % 2 ? -4 : 4), [l.children[1], [{ opacity: 0 }, { opacity: 1 }], 300, i * 55 + 260, 'linear']]);
    });
    q('#faixas svg[viewBox="0 0 320 48"]').forEach((v) => {
      const g = q('rect', v).filter((e) => { const w = Number(e.getAttribute('width')); return w > 5 && w < 9; });
      cena(v.parentElement, [estica(v, 0, 480)].concat(g.map((e, i) => [e, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 260, 380 + i * 55, PULA, { transformBox: 'fill-box', transformOrigin: '50% 0' }])));
    });
    const C = q('#contato')[0], zap = q('.bt', C)[0];
    cena(zap, [pop(zap, 160)]);
    q(':scope > div > div:nth-child(2) > *', C).forEach((c, i) => cena(c, [sobe(c, i * 90)]));

    const tocar = (c) => { if (c.fase !== 'pronta') return; clearTimeout(c.prazo); c.fase = 'foi'; c.vivas.forEach((a) => a.play()); };
    const armar = (c) => {
      c.prazo = setTimeout(() => tocar(c), 500);
      c.fase = 'pronta';
      c.vivas = c.pecas.map((p) => {
        const a = p[0].animate(p[5] ? p[1].map((k) => Object.assign({}, k, p[5])) : p[1], { duration: p[2], delay: p[3], easing: 'linear', fill: 'backwards' });
        a.effect.updateTiming({ easing: p[4] });
        a.pause();
        return a;
      });
    };
    this.olho = new IntersectionObserver((es) => es.forEach((e) => {
      const grupo = this.cenas.filter((x) => x.el === e.target);
      grupo.forEach((c) => {
        if (e.isIntersecting) {
          if (c.fase === 'fora' && (e.boundingClientRect.top < -2 || window.scrollY < (this.fundo || 0) - 4)) c.fase = 'foi';
          if (c.fase === 'fora') armar(c);
          if (c.fase === 'pronta' && (e.intersectionRatio >= .2 || e.intersectionRect.height > 260)) tocar(c);
        }
      });
      if (this.olho && grupo.every((c) => c.fase === 'foi')) this.olho.unobserve(e.target);
    }), { threshold: [0, .1, .2, .3] });
    this.cenas.forEach((c) => this.olho.observe(c.el));
  }
  passo() {
    const f = this.trilho ? this.trilho.children : [];
    return f.length > 1 ? f[1].offsetLeft - f[0].offsetLeft : 0;
  }
  irPara(n) {
    this.contar();
    const i = (n + 6) % 6, calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.trilho) this.trilho.scrollTo({ left: i * this.passo(), behavior: calma ? 'auto' : 'smooth' });
  }
  lerFoto() {
    const t = this.trilho, p = this.passo();
    if (!t || !p) return;
    const fim = t.scrollLeft >= t.scrollWidth - t.clientWidth - 4;
    const i = fim ? 5 : Math.min(5, Math.round(t.scrollLeft / p));
    if (i !== this.foto) this.mostrarFoto(i);
  }
}
new Pagina();
