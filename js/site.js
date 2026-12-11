/* Registro1989 — interações do site (sem bibliotecas). Escrito à mão. */
/* montar(sinal): liga tudo o que é da página. A navegação sem recarregar (lá embaixo) troca o conteúdo e chama de novo;
   o sinal (AbortController) desliga ouvintes, relógios e laços da página anterior. */
document.documentElement.classList.add("js");
window.R89Montar = (sinal) => {
  "use strict";
  const vivo = () => !sinal.aborted;
  const S = { passive: true, signal: sinal };
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- relógio da fita VHS: hoje, mas em 1989 ---------- */
  const relogio = $("[data-relogio]");
  if (relogio) {
    const MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
    const p2 = (n) => String(n).padStart(2, "0");
    const tic = () => {
      const d = new Date();
      relogio.textContent = `${p2(d.getDate())} ${MES[d.getMonth()]} 1989  ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
    };
    tic();
    const id = setInterval(tic, 1000);
    sinal.addEventListener("abort", () => clearInterval(id));
  }

  /* ---------- menu do celular ---------- */
  const btn = $(".menu-btn");
  if (btn) {
    btn.addEventListener("click", () => {
      const aberto = document.body.classList.toggle("menu-aberto");
      btn.setAttribute("aria-expanded", String(aberto));
    });
    $$("#menu a").forEach((a) => a.addEventListener("click", () => {
      document.body.classList.remove("menu-aberto");
      btn.setAttribute("aria-expanded", "false");
    }));
  }

  /* ---------- lanterna ---------- */
  const escuro = $("#lanterna");
  if (escuro) {
    let alvoX = 0.5, alvoY = 0.42, x = 0.5, y = 0.42, ultimoToque = 0, raioBase = 170, raio = 0, ligada = false;
    const medir = () => {
      const r = escuro.getBoundingClientRect();
      raioBase = Math.max(120, Math.min(r.width, r.height) * (matchMedia("(hover: none)").matches ? 0.3 : 0.22));
    };
    medir();
    addEventListener("resize", medir, S);
    const mover = (cx, cy) => {
      const r = escuro.getBoundingClientRect();
      alvoX = (cx - r.left) / r.width;
      alvoY = (cy - r.top) / r.height;
      ultimoToque = performance.now();
    };
    escuro.addEventListener("pointermove", (e) => mover(e.clientX, e.clientY), { passive: true });
    escuro.addEventListener("pointerdown", (e) => mover(e.clientX, e.clientY), { passive: true });
    escuro.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) mover(t.clientX, t.clientY); }, { passive: true });
    // liga a lanterna com uma piscada (pilha fraca)
    const piscadas = calmo ? [[0, 1]] : [[150, .35], [260, 0], [420, .7], [500, .1], [640, 1]];
    piscadas.forEach(([t, f]) => setTimeout(() => { raio = raioBase * f; if (f === 1) ligada = true; }, t + 300));
    let visivel = true;
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(escuro);
    const quadro = (agora) => {
      if (!vivo()) return;
      if (visivel) {
        // sem mouse/dedo por 2,5 s: a luz passeia devagar (e acompanha a rolagem no celular)
        if (agora - ultimoToque > 2500 && !calmo) {
          const t = agora / 1000;
          alvoX = 0.5 + Math.sin(t * 0.37) * 0.3;
          alvoY = 0.45 + Math.sin(t * 0.53 + 1.2) * 0.22;
        }
        const k = calmo ? 1 : 0.12;
        x += (alvoX - x) * k;
        y += (alvoY - y) * k;
        const tremor = ligada && !calmo ? Math.sin(agora / 47) * 1.5 + Math.sin(agora / 131) * 2 : 0;
        escuro.style.setProperty("--mx", (x * 100).toFixed(2) + "%");
        escuro.style.setProperty("--my", (y * 100).toFixed(2) + "%");
        escuro.style.setProperty("--raio-lanterna", Math.max(0, (ligada ? raioBase : raio) + tremor).toFixed(1) + "px");
      }
      requestAnimationFrame(quadro);
    };
    escuro.style.setProperty("--raio-lanterna", "0px");
    requestAnimationFrame(quadro);
  }

  /* ---------- máquina de escrever ---------- */
  const tws = $$(".tw");
  if (tws.length && !calmo) {
    const textos = tws.map((el) => el.dataset.tw || el.textContent);
    tws.forEach((el) => { el.textContent = " "; });
    let i = 0;
    const escreve = (n) => {
      if (n >= tws.length) return;
      const el = tws[n], txt = textos[n];
      el.classList.add("digitando");
      i = 0;
      const passo = () => {
        if (!vivo()) return;
        el.textContent = txt.slice(0, ++i);
        if (i < txt.length) setTimeout(passo, 38 + Math.random() * 70 + (",.…".includes(txt[i - 1]) ? 260 : 0));
        else { el.classList.remove("digitando"); setTimeout(() => escreve(n + 1), 350); }
      };
      passo();
    };
    setTimeout(() => escreve(0), 1100);
  }

  /* ---------- contagem regressiva ---------- */
  const cont = $(".contagem");
  if (cont) {
    const alvo = new Date(cont.dataset.alvo).getTime();
    const us = { d: $("[data-u=d]", cont), h: $("[data-u=h]", cont), m: $("[data-u=m]", cont), s: $("[data-u=s]", cont) };
    const tic = () => {
      let r = Math.max(0, alvo - Date.now()) / 1000;
      const v = { d: Math.floor(r / 86400), h: Math.floor(r / 3600) % 24, m: Math.floor(r / 60) % 60, s: Math.floor(r) % 60 };
      for (const k in v) {
        const t = String(v[k]).padStart(2, "0");
        if (us[k].textContent !== t) {
          us[k].textContent = t;
          if (!calmo) { us[k].classList.remove("vira"); void us[k].offsetWidth; us[k].classList.add("vira"); }
        }
      }
      if (!vivo()) return;
      if (r <= 0) { cont.querySelector(".contagem-rot").textContent = cont.dataset.fim || "No ar. Comece pelo Diário nº 1."; return; }
      setTimeout(tic, 1000);
    };
    tic();
  }

  /* ---------- revelar ao rolar + polaroid revelando ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("visivel");
    if (e.target.classList.contains("polaroid")) e.target.classList.add("revelando");
    io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  $$(".revela, .polaroid").forEach((el) => io.observe(el));
  sinal.addEventListener("abort", () => io.disconnect());

  /* ---------- barbante vermelho ligando as fotos ---------- */
  const cortica = $(".cortica");
  const svg = cortica && $(".barbante", cortica);
  const desenhaBarbante = () => {
    if (!svg) return;
    const base = cortica.getBoundingClientRect();
    const pts = $$(".polaroid .tacha", cortica).map((t) => {
      const r = t.getBoundingClientRect();
      return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2];
    });
    svg.setAttribute("viewBox", `0 0 ${base.width} ${base.height}`);
    svg.innerHTML = "";
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      const queda = Math.min(80, Math.hypot(x2 - x1, y2 - y1) * 0.18);
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", `M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + queda} ${x2},${y2}`);
      svg.appendChild(p);
      const len = p.getTotalLength();
      p.style.setProperty("--len", len);
      p.style.transitionDelay = (i * 0.12) + "s";
    }
  };
  if (svg) {
    let t;
    const depois = () => { clearTimeout(t); t = setTimeout(desenhaBarbante, 200); };
    if (document.readyState === "complete") depois(); else addEventListener("load", desenhaBarbante, S);
    $$("img", cortica).forEach((im) => { if (!im.complete) im.addEventListener("load", depois, S); });
    addEventListener("resize", depois, S);
    new IntersectionObserver(([e]) => { if (e.isIntersecting) cortica.classList.add("visivel"); }, { threshold: .2 }).observe(cortica);
  }

  /* ---------- lupa (ampliar polaroid) ---------- */
  const fotos = $$(".polaroid");
  if (fotos.length) {
    const lupa = document.createElement("div");
    lupa.className = "lupa";
    lupa.setAttribute("role", "dialog");
    lupa.setAttribute("aria-modal", "true");
    lupa.setAttribute("aria-label", "Foto ampliada");
    lupa.innerHTML = '<button type="button" aria-label="Fechar">×</button><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lupa);
    let origem = null;
    const fecha = () => { lupa.classList.remove("aberta"); if (origem) origem.focus(); };
    const abre = (f) => {
      origem = f;
      const img = $("img", f);
      $("img", lupa).src = img.src;
      $("img", lupa).alt = img.alt;
      $("figcaption", lupa).textContent = $("figcaption", f).textContent;
      lupa.classList.add("aberta");
      $("button", lupa).focus();
    };
    fotos.forEach((f) => {
      f.addEventListener("click", () => abre(f));
      f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abre(f); } });
    });
    lupa.addEventListener("click", (e) => { if (e.target === lupa || e.target.tagName === "BUTTON") fecha(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && lupa.classList.contains("aberta")) fecha(); }, S);
  }

  /* ---------- YouTube só carrega no clique (privacidade e velocidade) ---------- */
  $$(".yt[data-yt]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.yt;
    if (!/^[\w-]{11}$/.test(id)) return;
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
    f.title = b.getAttribute("aria-label") || "Vídeo";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    b.replaceChildren(f);
  }, { once: true }));

  /* ---------- créditos: filtros e busca ---------- */
  const lista = $(".lista-acervo");
  if (lista) {
    const itens = $$(".cred", lista);
    const total = $("[data-total]");
    const busca = $("[data-procura]");
    let filtro = "todos";
    const sem = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const aplica = () => {
      const q = sem(busca.value.trim());
      let n = 0;
      itens.forEach((li) => {
        const ok = (filtro === "todos" || li.dataset.tipo === filtro) && (!q || sem(li.dataset.busca).includes(q));
        li.classList.toggle("oculto", !ok);
        if (ok) n++;
      });
      total.textContent = `${n} ${n === 1 ? "item" : "itens"}`;
    };
    $$(".chip").forEach((c) => c.addEventListener("click", () => {
      $$(".chip").forEach((x) => { x.classList.remove("ativo"); x.setAttribute("aria-pressed", "false"); });
      c.classList.add("ativo");
      c.setAttribute("aria-pressed", "true");
      filtro = c.dataset.filtro;
      aplica();
    }));
    let t;
    busca.addEventListener("input", () => { clearTimeout(t); t = setTimeout(aplica, 120); });
    aplica();
    // link direto para um episódio (#ep003): abre a pasta dele
    const abreAncora = () => {
      const d = location.hash && document.getElementById(location.hash.slice(1));
      if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView({ block: "start" }); }
    };
    addEventListener("hashchange", abreAncora, S);
    abreAncora();
  }

  /* ---------- compartilhar ---------- */
  $$("[data-compartilhar]").forEach((b) => b.addEventListener("click", async () => {
    const dados = { title: document.title, url: location.href.split("#")[0] };
    try {
      if (navigator.share) await navigator.share(dados);
      else { await navigator.clipboard.writeText(dados.url); b.textContent = "Link copiado ✓"; setTimeout(() => { b.textContent = "Compartilhar"; }, 2200); }
    } catch (_) { /* cancelado */ }
  }));
};
window.R89Controle = new AbortController();
window.R89Montar(window.R89Controle.signal);

/* ---------- SOM e NAVEGAÇÃO ----------
   Efeitos e trilha pela Web Audio. Os navegadores só deixam tocar depois de um clique/toque/tecla do leitor.
   Cada efeito tem várias versões (sons/indice.json): sorteia uma diferente a cada toque e varia tom, volume e lado.
   A trilha (jazz + garoa) roda em laço sem emenda e não para ao trocar de página: os links internos trocam o
   conteúdo sem recarregar (se algo falhar, cai na navegação normal). Preferências no localStorage:
   trilha e efeitos ligados por padrão; a trilha fica mais baixa que os efeitos. */
(() => {
  "use strict";
  const BASE = new URL("../sons/", document.currentScript ? document.currentScript.src : location.href);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const guardado = (k, p) => { try { const v = localStorage.getItem("r89-" + k); return v === null ? p : v === "1"; } catch (_) { return p; } };
  const guardar = (k, v) => { try { localStorage.setItem("r89-" + k, v ? "1" : "0"); } catch (_) { /* privado */ } };
  const sessao = { ler: (k) => { try { return sessionStorage.getItem("r89-" + k); } catch (_) { return null; } },
    gravar: (k, v) => { try { sessionStorage.setItem("r89-" + k, v); } catch (_) { /* */ } } };
  let primeiraVez = (() => { try { return localStorage.getItem("r89-musica") === null; } catch (_) { return false; } })();
  let sfx = guardado("sfx", true), musica = guardado("musica", true);
  const VOL_SFX = 0.85, VOL_MUS = 0.15; // Fellipe, 10/12/2026: efeitos mais altos, música mais baixa
  let ctx = null, busSfx = null, busMus = null, indice = null;
  const buf = {}, ultimo = {}, ultimaVar = {};

  /* ---- carregar ---- */
  // Opus/WebM é bem mais leve; MP3 fica de reserva para navegador que não toca Opus (ou se a decodificação falhar)
  const EXT = (() => { try { return new Audio().canPlayType('audio/webm; codecs="opus"') ? "webm" : "mp3"; } catch (_) { return "mp3"; } })();
  const decodificar = (arq) => fetch(new URL(arq, BASE)).then((r) => { if (!r.ok) throw r.status; return r.arrayBuffer(); })
    .then((a) => new Promise((ok, erro) => ctx.decodeAudioData(a, ok, erro)));
  const baixar = (nome) => decodificar(`${nome}.${EXT}`).catch((e) => { if (EXT === "mp3") throw e; return decodificar(`${nome}.mp3`); });
  // prepara tudo antes do primeiro toque (o contexto nasce "suspenso"; o toque só solta o som): som na hora
  const preparar = () => {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC({ latencyHint: "interactive" }); } catch (_) { ctx = new AC(); }
    busSfx = ctx.createGain(); busSfx.gain.value = sfx ? VOL_SFX : 0; busSfx.connect(ctx.destination);
    busMus = ctx.createGain(); busMus.gain.value = 0; busMus.connect(ctx.destination);
    ctx.onstatechange = () => { if (ctx.state === "running" && musica) trilha.ligar(); };
    fetch(new URL("indice.json", BASE)).then((r) => r.json()).then((ix) => {
      indice = ix;
      Object.entries(ix).forEach(([nome, n]) => { for (let i = 1; i <= n; i++) baixar(`${nome}${i}`).then((b) => { buf[nome + i] = b; }).catch(() => {}); });
    }).catch(() => {});
    const economia = navigator.connection && navigator.connection.saveData;
    if (musica && !economia) trilha.carregar();
  };
  const iniciar = () => {
    preparar();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  };

  /* ---- efeitos ---- */
  const tocar = (nome, vol = 0.4, variar = 0.1, intervalo = 60) => {
    if (!sfx || !ctx || ctx.state !== "running" || !indice || !indice[nome]) return;
    const agora = performance.now();
    if (agora - (ultimo[nome] || 0) < intervalo) return;
    const n = indice[nome];
    let v = 1 + Math.floor(Math.random() * n);
    if (n > 1 && v === ultimaVar[nome]) v = (v % n) + 1;
    const b = buf[nome + v] || buf[nome + 1];
    if (!b) return;
    ultimo[nome] = agora; ultimaVar[nome] = v;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b;
    s.playbackRate.value = 1 + (Math.random() * 2 - 1) * variar;
    g.gain.value = vol * (0.7 + Math.random() * 0.3);
    let fim = g;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = (Math.random() * 2 - 1) * 0.35; g.connect(p); fim = p; }
    s.connect(g); fim.connect(busSfx);
    s.start();
  };
  window.R89Som = { tocar };

  /* ---- trilha: buffer em laço (sem buraco entre o fim e o começo), continua de onde parou ---- */
  const trilha = (() => {
    const camadas = [["trilha", 1], ["garoa", 0.55]];
    const fontes = {};
    let pronta = null, tocando = false, t0 = 0;
    const lacos = {}, ofs = {};
    const pontas = (b) => { // pula o silêncio que o MP3 põe no começo e no fim
      const d = b.getChannelData(0); let i = 0, j = d.length - 1;
      while (i < d.length && Math.abs(d[i]) < 1e-4) i++;
      while (j > i && Math.abs(d[j]) < 1e-4) j--;
      return [i / b.sampleRate, (j + 1) / b.sampleRate];
    };
    const carregar = () => pronta || (pronta = Promise.all(camadas.map(([n]) => baixar(n).then((b) => { buf[n] = b; lacos[n] = pontas(b); }))).catch((e) => { pronta = null; throw e; }));
    const posicao = (n) => {
      const [a, z] = lacos[n] || [0, 1];
      const base = tocando ? ofs[n] : parseFloat(sessao.ler("pos-" + n) || "0") || 0;
      return a + ((tocando ? ctx.currentTime - t0 : 0) + base) % (z - a);
    };
    const ligar = () => {
      if (!ctx || ctx.state !== "running") return;
      carregar().then(() => {
        if (!musica || tocando) return;
        const continua = !!sessao.ler("pos-trilha");
        camadas.forEach(([n, v]) => {
          ofs[n] = parseFloat(sessao.ler("pos-" + n) || "0") || 0;
          const s = ctx.createBufferSource(), g = ctx.createGain();
          const [a, z] = lacos[n];
          s.buffer = buf[n]; s.loop = true; s.loopStart = a; s.loopEnd = z;
          g.gain.value = v; s.connect(g).connect(busMus);
          s.start(0, posicao(n));
          fontes[n] = s;
        });
        tocando = true; t0 = ctx.currentTime;
        busMus.gain.cancelScheduledValues(ctx.currentTime);
        busMus.gain.setValueAtTime(busMus.gain.value, ctx.currentTime);
        busMus.gain.linearRampToValueAtTime(VOL_MUS, ctx.currentTime + (continua ? 1.2 : 4));
        sessao.gravar("tocando", "1");
        if (primeiraVez) { primeiraVez = false; avisar("♪ A trilha está tocando. Para desligar, é aqui.", 7000); }
      }).catch(() => {});
    };
    const guardarPos = () => {
      if (!tocando) return;
      camadas.forEach(([n]) => { const [a, z] = lacos[n]; sessao.gravar("pos-" + n, String((posicao(n) - a) % (z - a))); });
    };
    const desligar = (seg = 1.5) => {
      sessao.gravar("tocando", "0");
      if (!tocando) return;
      guardarPos();
      tocando = false;
      const fim = ctx.currentTime + seg;
      busMus.gain.cancelScheduledValues(ctx.currentTime);
      busMus.gain.setValueAtTime(busMus.gain.value, ctx.currentTime);
      busMus.gain.linearRampToValueAtTime(0, fim);
      Object.values(fontes).forEach((s) => s.stop(fim + 0.05));
    };
    return { carregar, ligar, desligar, guardarPos };
  })();

  /* ---- aviso (bilhete apontando para os botões de som) ---- */
  let bilhete = null;
  const avisar = (texto, ms = 6000) => {
    const alvo = document.querySelector('.som-btn[data-som="musica"]');
    if (!alvo) return;
    if (!bilhete) { bilhete = document.createElement("div"); bilhete.className = "som-aviso"; bilhete.setAttribute("role", "status"); }
    document.body.appendChild(bilhete);
    const r = alvo.getBoundingClientRect();
    bilhete.style.top = Math.round(r.bottom + 12) + "px";
    bilhete.style.right = Math.max(8, Math.round(innerWidth - (r.left + r.width / 2) - 22)) + "px";
    bilhete.textContent = texto;
    alvo.classList.add("chama");
    requestAnimationFrame(() => bilhete.classList.add("ver"));
    clearTimeout(bilhete._t);
    bilhete._t = setTimeout(() => { bilhete.classList.remove("ver"); alvo.classList.remove("chama"); }, ms);
  };

  /* ---- botões do topo (delegação: continuam valendo depois de trocar de página) ---- */
  const pintar = () => document.querySelectorAll(".som-btn").forEach((b) => {
    const on = b.dataset.som === "sfx" ? sfx : musica;
    b.setAttribute("aria-pressed", String(on));
    b.title = (b.dataset.som === "sfx" ? "Efeitos sonoros" : "Trilha sonora") + (on ? ": ligados (clique para desligar)" : ": desligados (clique para ligar)");
  });
  pintar();
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".som-btn");
    if (!b) return;
    iniciar();
    if (b.dataset.som === "sfx") {
      sfx = !sfx; guardar("sfx", sfx);
      if (busSfx) busSfx.gain.setTargetAtTime(sfx ? VOL_SFX : 0, ctx.currentTime, 0.05);
      if (sfx) setTimeout(() => tocar("interruptor", .5, 0, 0), 40);
    } else {
      musica = !musica; guardar("musica", musica); primeiraVez = false;
      tocar("interruptor", .5, 0, 0);
      if (musica) { trilha.carregar(); trilha.ligar(); } else trilha.desligar();
    }
    if (bilhete) { bilhete.classList.remove("ver"); b.classList.remove("chama"); }
    pintar();
  });

  /* ---- acordar o áudio: no primeiro gesto; se a trilha já tocava nesta aba, tenta na hora ---- */
  let acordou = false;
  const acordar = () => {
    if (acordou && ctx && ctx.state === "running") return;
    acordou = true;
    iniciar();
    if (musica) trilha.ligar();
  };
  ["pointerdown", "keydown", "touchend"].forEach((ev) => addEventListener(ev, acordar, { capture: true, passive: true }));
  {
    const cedo = () => preparar();
    if (document.readyState === "complete") setTimeout(cedo, 600);
    else addEventListener("load", () => (window.requestIdleCallback ? requestIdleCallback(cedo, { timeout: 2500 }) : setTimeout(cedo, 800)), { once: true });
  }
  if (sessao.ler("tocando") === "1") iniciar();
  else if (musica && document.getElementById("lanterna") && !sessao.ler("convite")) {
    sessao.gravar("convite", "1");
    setTimeout(() => { if (!ctx || ctx.state !== "running") avisar("♪ Este arquivo tem trilha. Clique em qualquer lugar para ouvir; desligue aqui.", 7000); }, 3500);
  }
  let pausei = false;
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) { trilha.guardarPos(); if (musica && ctx.state === "running") { pausei = true; ctx.suspend().catch(() => {}); } }
    else if (pausei) { pausei = false; ctx.resume().catch(() => {}); }
  });
  addEventListener("pagehide", () => trilha.guardarPos());

  /* ---- efeitos ligados às interações ---- */
  const PAPEL = ".polaroid, .ficha, .nota-blog, .post-card, .rede, .cartao, .fatos li, .cred-ep > summary, .cred";
  const TECLA = "a, button, .chip, summary, input, textarea, select, label, [role=button], [tabindex]:not([tabindex='-1'])";
  let sobre = null;
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const t = e.target;
    let alvo = t.closest(TECLA) || t.closest(PAPEL);
    if (!alvo && t !== document.body && getComputedStyle(t).cursor === "pointer") alvo = t;
    if (!alvo || alvo === sobre) return;
    sobre = alvo;
    if (alvo.matches(PAPEL) && !alvo.matches(TECLA)) tocar("papel", .2, .14, 110);
    else tocar("tecla", .14, .18, 55);
  }, { passive: true });
  document.addEventListener("pointerout", (e) => { if (sobre && !sobre.contains(e.relatedTarget)) sobre = null; }, { passive: true });
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest(".som-btn")) return;
    if (t.closest(".polaroid")) return tocar("camera", .42, .04, 0);
    if (t.closest(".lupa")) return tocar("papel", .3, .1, 0);
    if (t.closest(".yt")) return tocar("fita", .42, .04, 0);
    if (t.closest(".cred-ep > summary, details > summary")) return tocar("gaveta", .36, .07, 0);
    if (t.closest(".ao-topo")) return tocar("vulto", .36, .1, 0);
    if (t.closest(".menu-btn")) return tocar("papel", .32, .1, 0);
    const a = t.closest("a[href]");
    if (a && a.hash && mesmaPagina(a)) return tocar("vulto", .32, .12, 0);
    if (a && navegavel(a)) return; // a troca de página toca a folha virando
    if (t.closest(".btn, .chip, .curtir, [data-curtir], [data-compartilhar], button, input[type=submit]")) return tocar("carimbo", .36, .08, 0);
    if (a) tocar("carimbo", .3, .08, 0);
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.matches && e.target.matches("textarea, input[type=text], input[type=search], input:not([type])") && e.key.length === 1)
      tocar("tecla", .12, .2, 35);
    if (e.key === "Enter" && e.target.matches && e.target.matches("textarea")) tocar("sino", .2, .02, 0);
  });

  /* a máquina de escrever da abertura soa; o sino no fim de cada linha */
  new MutationObserver((ms) => ms.forEach((m) => {
    const el = m.target.nodeType === 3 ? m.target.parentElement : m.target;
    const tw = el && el.closest && el.closest(".tw");
    if (!tw) return;
    if (tw.classList.contains("digitando")) tocar("tecla", .1, .22, 30);
    else if (m.type === "attributes" && !tw._sino && tw.textContent.trim()) { tw._sino = 1; tocar("sino", .14, .02, 400); }
  })).observe(document.body, { subtree: true, characterData: true, childList: true, attributes: true, attributeFilter: ["class"] });

  /* carimbo quando o carimbo grande aparece; papel quando as fichas entram na tela */
  let paginaObs = null;
  const ligarPagina = () => {
    if (paginaObs) paginaObs.disconnect();
    paginaObs = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      paginaObs.unobserve(e.target);
      if (e.target.matches(".carimbo-grande, .carimbo-ok")) setTimeout(() => tocar("carimbo", .32, .05, 300), 350);
      else tocar("papel", .16, .15, 260);
    }), { threshold: .5 });
    document.querySelectorAll(".carimbo-grande, .carimbo-ok, .ficha, .nota-blog").forEach((el) => paginaObs.observe(el));
  };
  ligarPagina();

  /* ---------- rolagem suave com ease in/out (links da mesma página e "voltar ao topo") ---------- */
  const semIndex = (p) => p.replace(/index\.html$/, "");
  function mesmaPagina(a) { return a.origin === location.origin && semIndex(a.pathname) === semIndex(location.pathname); }
  const easeInOut = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  let rolando = 0;
  const rolarPara = (y) => {
    const ini = scrollY, dist = y - ini;
    if (calmo || Math.abs(dist) < 4) { scrollTo(0, y); return; }
    const dur = Math.min(1500, Math.max(650, Math.abs(dist) * .45)), t0 = performance.now(), id = ++rolando;
    const passo = (t) => {
      if (id !== rolando) return;
      const k = Math.min(1, (t - t0) / dur);
      scrollTo(0, ini + dist * easeInOut(k));
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  ["wheel", "touchstart"].forEach((ev) => addEventListener(ev, () => { rolando++; }, { passive: true }));
  addEventListener("keydown", (e) => { if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) rolando++; }, { passive: true });
  const yDe = (alvo) => alvo.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(alvo).scrollMarginTop) || 70);
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || !a.hash || !mesmaPagina(a) || e.ctrlKey || e.metaKey) return;
    const alvo = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!alvo || alvo.tagName === "DETAILS") return;
    e.preventDefault();
    rolarPara(yDe(alvo));
    history.pushState(history.state, "", a.hash);
  });
  const topo = document.createElement("button");
  topo.className = "ao-topo"; topo.type = "button"; topo.setAttribute("aria-label", "Voltar ao topo");
  topo.innerHTML = '<span><b>▲</b>topo</span>';
  topo.addEventListener("click", () => rolarPara(0));
  document.body.appendChild(topo);
  let visto = false;
  const verTopo = () => { const v = scrollY > innerHeight * 1.2; if (v !== visto) { visto = v; topo.classList.toggle("ver", v); } };
  addEventListener("scroll", verTopo, { passive: true });

  /* ---------- trocar de página sem recarregar (a trilha continua) ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  function navegavel(a) {
    if (!a || a.origin !== location.origin || (a.target && a.target !== "_self") || a.hasAttribute("download")) return false;
    if (!/(\/|\.html)$/.test(a.pathname) || /\/404\.html$/.test(a.pathname)) return false;
    return !mesmaPagina(a);
  }
  const chave = (u) => { const x = new URL(u, location.href); return semIndex(x.pathname); };
  let pagina = chave(location.href), navId = 0;
  const guardarRolagem = () => history.replaceState({ ...(history.state || {}), y: scrollY }, "");
  // pré-carrega a página quando o dedo encosta / o mouse para em cima do link: no clique ela já chegou
  const cachePag = new Map();
  const buscar = (url) => {
    const k = url.split("#")[0], c = cachePag.get(k);
    if (c && performance.now() - c.t < 60000) return c.p;
    const p = fetch(k, { credentials: "same-origin" }).then((r) => {
      if (!r.ok || !(r.headers.get("content-type") || "").includes("html")) throw r.status;
      return r.text();
    });
    p.catch(() => cachePag.delete(k));
    cachePag.set(k, { p, t: performance.now() });
    return p;
  };
  let preT = 0;
  const pre = (e, espera) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!navegavel(a) || chave(a.href) === pagina) return;
    clearTimeout(preT);
    preT = setTimeout(() => buscar(a.href).catch(() => {}), espera);
  };
  document.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") pre(e, 70); }, { passive: true });
  document.addEventListener("touchstart", (e) => pre(e, 0), { passive: true });
  document.addEventListener("pointerdown", (e) => pre(e, 0), { passive: true });
  const ir = async (url, empurrar, y) => {
    const id = ++navId;
    tocar("folha", .34, .06, 0);
    document.body.classList.add("saindo");
    let html;
    try {
      [html] = await Promise.all([buscar(url), new Promise((ok) => setTimeout(ok, calmo ? 0 : 140))]);
    } catch (_) { location.href = url; return; }
    if (id !== navId) return;
    const novo = new DOMParser().parseFromString(html, "text/html");
    if (!novo.body || !novo.querySelector(".topo")) { location.href = url; return; }
    if (empurrar) { guardarRolagem(); history.pushState({ y: 0 }, "", url); }
    pagina = chave(location.href);
    document.title = novo.title;
    ["meta[name=description]", "link[rel=canonical]", "meta[property='og:title']", "meta[property='og:url']", "meta[property='og:description']"].forEach((s) => {
      const velho = document.head.querySelector(s), n = novo.head.querySelector(s);
      if (velho && n) velho.replaceWith(document.importNode(n, true));
    });
    // conversa (comentários) da página nova: módulo próprio
    const mod = novo.querySelector('script[type=module][src*="conversa"]');
    const cfg = novo.getElementById("fb-config");
    novo.body.querySelectorAll("script:not([type='application/json'])").forEach((s) => s.remove());
    window.R89Controle.abort();
    document.body.className = novo.body.className;
    document.body.replaceChildren(...[...novo.body.childNodes].map((n) => document.adoptNode(n)));
    document.body.append(topo);
    if (cfg && !document.getElementById("fb-config")) document.body.append(document.importNode(cfg, true));
    window.R89Controle = new AbortController();
    window.R89Montar(window.R89Controle.signal);
    pintar(); ligarPagina(); sobre = null;
    if (window.R89Conversa) window.R89Conversa();
    else if (mod) { const s = document.createElement("script"); s.type = "module"; s.src = new URL(mod.getAttribute("src"), location.href).href; document.body.append(s); }
    const alvo = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    scrollTo(0, y != null ? y : alvo && alvo.tagName !== "DETAILS" ? yDe(alvo) : alvo ? scrollY : 0);
    verTopo();
    document.body.classList.add("entrando");
    setTimeout(() => document.body.classList.remove("entrando"), 600);
    const foco = document.querySelector("main h1, main");
    if (foco) { foco.setAttribute("tabindex", "-1"); foco.focus({ preventScroll: true }); }
  };
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!navegavel(a)) return;
    e.preventDefault();
    document.body.classList.remove("menu-aberto");
    ir(a.href, true);
  });
  addEventListener("popstate", (e) => {
    if (chave(location.href) !== pagina) ir(location.href, false, e.state && e.state.y);
    else {
      const alvo = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      rolarPara(alvo ? yDe(alvo) : (e.state && e.state.y) || 0);
    }
  });
})();
