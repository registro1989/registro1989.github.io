/* Registro1989 — interações do site (sem bibliotecas). Escrito à mão. */
(() => {
  "use strict";
  const doc = document.documentElement;
  doc.classList.add("js");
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
    setInterval(tic, 1000);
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
    addEventListener("resize", medir, { passive: true });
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
      if (r <= 0) { cont.querySelector(".contagem-rot").textContent = "No ar. Comece pelo Diário nº 1."; return; }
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
    addEventListener("load", desenhaBarbante);
    let t;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(desenhaBarbante, 200); }, { passive: true });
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
    addEventListener("keydown", (e) => { if (e.key === "Escape" && lupa.classList.contains("aberta")) fecha(); });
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
    addEventListener("hashchange", abreAncora);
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
})();

/* ---------- SOM: trilha + efeitos (Web Audio). Só toca depois de um clique/tecla (regra dos navegadores).
   Preferências no localStorage: efeitos ligados por padrão, trilha desligada até o leitor ligar. ---------- */
(() => {
  "use strict";
  const BASE = new URL("../sons/", document.currentScript ? document.currentScript.src : location.href);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const guardado = (k, p) => { try { const v = localStorage.getItem("r89-" + k); return v === null ? p : v === "1"; } catch (_) { return p; } };
  const guardar = (k, v) => { try { localStorage.setItem("r89-" + k, v ? "1" : "0"); } catch (_) { /* privado */ } };
  let sfx = guardado("sfx", true), musica = guardado("musica", false);
  let ctx = null, mestre = null;
  const buf = {}, ultimo = {};
  const EFEITOS = ["tecla", "papel", "carimbo", "camera", "interruptor", "gaveta", "sino", "fita", "vulto"];

  const iniciar = () => {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    mestre = ctx.createGain(); mestre.gain.value = 0.9; mestre.connect(ctx.destination);
    EFEITOS.forEach((n) => fetch(new URL(n + ".mp3", BASE)).then((r) => r.arrayBuffer())
      .then((a) => ctx.decodeAudioData(a)).then((b) => { buf[n] = b; }).catch(() => {}));
  };
  const tocar = (nome, vol = 0.4, variar = 0.08, intervalo = 70) => {
    if (!sfx || !ctx || ctx.state !== "running" || !buf[nome]) return;
    const agora = performance.now();
    if (agora - (ultimo[nome] || 0) < intervalo) return;
    ultimo[nome] = agora;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[nome];
    s.playbackRate.value = 1 + (Math.random() * 2 - 1) * variar;
    g.gain.value = vol;
    s.connect(g).connect(mestre);
    s.start();
  };
  window.R89Som = { tocar };

  /* trilha: jazz noir + garoa na janela, em laço, entrando e saindo devagar */
  const camadas = [["trilha", 0.32], ["garoa", 0.22]].map(([n, v]) => {
    const a = new Audio(); a.loop = true; a.preload = "none"; a.src = new URL(n + ".mp3", BASE).href; a.volume = 0;
    return { a, alvo: v };
  });
  let fadeId = 0;
  const fade = (ligar, ms = 2200) => {
    const id = ++fadeId, t0 = performance.now(), de = camadas.map((c) => c.a.volume);
    if (ligar) camadas.forEach((c) => c.a.play().catch(() => {}));
    const passo = (t) => {
      if (id !== fadeId) return;
      const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      camadas.forEach((c, i) => { c.a.volume = Math.max(0, Math.min(1, de[i] + ((ligar ? c.alvo : 0) - de[i]) * e)); });
      if (k < 1) requestAnimationFrame(passo); else if (!ligar) camadas.forEach((c) => c.a.pause());
    };
    requestAnimationFrame(passo);
  };

  /* botões do topo */
  const botoes = [...document.querySelectorAll(".som-btn")];
  const pintar = () => botoes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.som === "sfx" ? sfx : musica)));
  pintar();
  botoes.forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    iniciar();
    if (b.dataset.som === "sfx") { sfx = !sfx; guardar("sfx", sfx); if (sfx) setTimeout(() => tocar("interruptor", .5, 0, 0), 30); }
    else { musica = !musica; guardar("musica", musica); fade(musica); tocar("interruptor", .5, 0, 0); }
    pintar();
  }));

  /* primeiro gesto do leitor: liga o áudio (e a trilha, se ele deixou ligada da outra vez) */
  let acordou = false;
  const acordar = () => {
    if (acordou) return; acordou = true;
    iniciar();
    if (musica) fade(true, 3500);
  };
  addEventListener("pointerdown", acordar, { capture: true, passive: true });
  addEventListener("keydown", acordar, { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (!musica || !acordou) return;
    if (document.hidden) camadas.forEach((c) => c.a.pause()); else camadas.forEach((c) => c.a.play().catch(() => {}));
  });

  /* convite discreto para ligar o som (uma vez por visita, só no início) */
  if (!musica && document.getElementById("lanterna") && !sessionStorage.getItem("r89-convite")) {
    setTimeout(() => {
      const n = document.createElement("div");
      n.className = "som-aviso"; n.setAttribute("role", "status");
      n.textContent = "♪ Melhor com som. Ligue a trilha no botão aqui em cima.";
      document.body.appendChild(n);
      requestAnimationFrame(() => n.classList.add("ver"));
      setTimeout(() => { n.classList.remove("ver"); setTimeout(() => n.remove(), 600); }, 6500);
      try { sessionStorage.setItem("r89-convite", "1"); } catch (_) { /* */ }
    }, 4500);
  }

  /* efeitos ligados às interações (delegação: vale para o que for criado depois) */
  const PAPEL = ".polaroid, .ficha-corpo, .nota-blog, .post-card a, .rede, .cartao, .fatos li";
  const TECLA = "a, button, .chip, summary, input, textarea";
  let sobre = null;
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const alvo = e.target.closest(PAPEL) || e.target.closest(TECLA);
    if (!alvo || alvo === sobre) return;
    sobre = alvo;
    if (alvo.matches(PAPEL)) tocar("papel", .32, .12, 90); else tocar("tecla", .22, .15, 45);
  }, { passive: true });
  document.addEventListener("pointerout", (e) => { if (sobre && !sobre.contains(e.relatedTarget)) sobre = null; }, { passive: true });
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest(".som-btn")) return;
    if (t.closest(".polaroid")) return tocar("camera", .5, .03, 0);
    if (t.closest(".lupa")) return tocar("papel", .4, .1, 0);
    if (t.closest(".yt")) return tocar("fita", .5, .03, 0);
    if (t.closest("summary")) return tocar("gaveta", .45, .06, 0);
    if (t.closest(".ao-topo")) return tocar("vulto", .45, .08, 0);
    const a = t.closest("a[href]");
    if (a && a.hash && mesmaPagina(a)) return tocar("vulto", .4, .1, 0);
    if (t.closest(".btn, .chip, .curtir, .compartilhar, button, .ficha-assistir a")) return tocar("carimbo", .45, .06, 0);
    if (a) tocar("tecla", .35, .1, 0);
  });

  /* a máquina de escrever da abertura soa (se o leitor já clicou em algo) */
  new MutationObserver((ms) => ms.forEach((m) => {
    const el = m.target.nodeType === 3 ? m.target.parentElement : m.target;
    if (!el || !el.closest || !el.closest(".tw")) return;
    if (el.closest(".tw").classList.contains("digitando")) tocar("tecla", .16, .2, 30);
  })).observe(document.body, { subtree: true, characterData: true, childList: true });

  const mesmaPagina = (a) => a.origin === location.origin &&
    a.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "");
  /* ---------- rolagem suave com ease in/out para links da mesma página e "voltar ao topo" ---------- */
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
  ["wheel", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, () => { rolando++; }, { passive: true }));
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || !a.hash || !mesmaPagina(a) || e.ctrlKey || e.metaKey) return;
    const alvo = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!alvo || alvo.tagName === "DETAILS") return;
    e.preventDefault();
    const margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 70;
    rolarPara(alvo.getBoundingClientRect().top + scrollY - margem);
    history.pushState(null, "", a.hash);
  });
  const topo = document.createElement("button");
  topo.className = "ao-topo"; topo.type = "button"; topo.setAttribute("aria-label", "Voltar ao topo");
  topo.innerHTML = '<span><b>▲</b>topo</span>';
  topo.addEventListener("click", () => rolarPara(0));
  document.body.appendChild(topo);
  let visto = false;
  addEventListener("scroll", () => {
    const v = scrollY > innerHeight * 1.2;
    if (v !== visto) { visto = v; topo.classList.toggle("ver", v); }
  }, { passive: true });
})();
