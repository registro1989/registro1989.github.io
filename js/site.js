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
