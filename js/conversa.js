/* Registro1989 — curtidas e comentários do Diário de bordo (Firebase: login Google + Firestore + App Check).
   A segurança de verdade está nas regras do Firestore (_ferramentas/site/firestore.rules): um comentário por
   conta a cada 30 s, até 800 caracteres, uma curtida por conta, só o dono apaga. Aqui é só a interface.
   Escrito à mão. Texto dos leitores entra sempre como textContent (nunca HTML). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { initializeAppCheck, ReCaptchaV3Provider } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, collection, doc, query, orderBy, limit, onSnapshot, writeBatch, serverTimestamp,
  deleteDoc, setDoc, getCountFromServer, getDoc,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// O site troca de página sem recarregar (a trilha continua): site.js chama window.R89Conversa() a cada página nova.
// O Firebase é iniciado uma vez só; as escutas da página anterior são desligadas antes.
let app = null, auth = null, db = null, fim = () => {};
window.R89Conversa = montar;
montar();

function montar() {
  fim(); fim = () => {};
  const sec = document.querySelector(".conversa[data-post]");
  const cfg = JSON.parse(document.getElementById("fb-config")?.textContent || "{}");
  if (sec && cfg.apiKey) iniciar(sec, cfg);
}

function iniciar(sec, cfg) {
  const subs = [];
  fim = () => subs.forEach((u) => u());
  const slug = sec.dataset.post;
  const $ = (s) => sec.querySelector(s);
  const estado = $("[data-estado]"), lista = $("[data-lista]"), form = $("[data-form]"), entrar = $("[data-entrar]");
  const curtir = $("[data-curtir]"), nCurtidas = $("[data-curtidas]"), erro = $("[data-erro]");
  const txt = form.querySelector("textarea"), cont = $("[data-cont]"), quem = $("[data-quem]");

  if (!app) {
    app = initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId });
    if (cfg.recaptcha) initializeAppCheck(app, { provider: new ReCaptchaV3Provider(cfg.recaptcha), isTokenAutoRefreshEnabled: true });
    auth = getAuth(app);
    auth.languageCode = "pt";
    db = getFirestore(app);
  }
  const base = doc(db, "posts", slug);
  let eu = null;

  // ---- comentários ao vivo (os 200 mais recentes)
  const qc = query(collection(base, "comentarios"), orderBy("criado", "desc"), limit(200));
  subs.push(onSnapshot(qc, (snap) => {
    lista.replaceChildren(...snap.docs.reverse().map(desenhar));
    estado.textContent = snap.empty ? "Ninguém anotou nada ainda. Seja o primeiro." : "";
  }, () => { estado.textContent = "Não deu para carregar a conversa agora."; }));

  function desenhar(d) {
    const c = d.data();
    const li = document.createElement("li");
    li.className = "comentario";
    const img = document.createElement("img");
    img.className = "com-foto"; img.alt = ""; img.loading = "lazy"; img.referrerPolicy = "no-referrer";
    img.src = /^https:\/\/lh3\.googleusercontent\.com\//.test(c.foto || "") ? c.foto : "../img/favicon.png";
    const corpo = document.createElement("div");
    const cab = document.createElement("div"); cab.className = "com-cab";
    const nome = document.createElement("strong"); nome.textContent = c.nome || "Leitor";
    const quando = document.createElement("time");
    const t = c.criado?.toDate?.();
    if (t) { quando.dateTime = t.toISOString(); quando.textContent = t.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }); }
    cab.append(nome, quando);
    if (eu && c.uid === eu.uid) {
      const ap = document.createElement("button");
      ap.className = "com-apagar"; ap.type = "button"; ap.textContent = "apagar";
      ap.addEventListener("click", async () => { if (confirm("Apagar seu comentário?")) await deleteDoc(d.ref).catch(falha); });
      cab.append(ap);
    }
    const p = document.createElement("p"); p.className = "com-txt"; p.textContent = c.texto;
    corpo.append(cab, p);
    li.append(img, corpo);
    return li;
  }

  // ---- curtidas: uma por conta (o id do documento é o uid)
  const contar = async () => {
    try { nCurtidas.textContent = (await getCountFromServer(collection(base, "curtidas"))).data().count; } catch (_) { /* offline */ }
  };
  contar();
  curtir.disabled = false;
  curtir.addEventListener("click", async () => {
    if (!eu) { entrarGoogle(); return; }
    const ref = doc(base, "curtidas", eu.uid);
    const ja = curtir.getAttribute("aria-pressed") === "true";
    curtir.disabled = true;
    try {
      if (ja) await deleteDoc(ref); else await setDoc(ref, { criado: serverTimestamp() });
      curtir.setAttribute("aria-pressed", String(!ja));
      if (!ja) { curtir.classList.remove("pulsa"); void curtir.offsetWidth; curtir.classList.add("pulsa"); }
      await contar();
    } catch (e) { falha(e); }
    curtir.disabled = false;
  });

  // ---- login
  const entrarGoogle = () => signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => {
    if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") falha(e);
  });
  $("[data-login]").addEventListener("click", entrarGoogle);
  $("[data-sair]").addEventListener("click", () => signOut(auth));
  subs.push(onAuthStateChanged(auth, async (u) => {
    eu = u;
    entrar.hidden = !!u;
    form.hidden = !u;
    quem.replaceChildren();
    if (u) {
      const img = document.createElement("img"); img.alt = ""; img.referrerPolicy = "no-referrer";
      img.src = u.photoURL || "../img/favicon.png";
      const s = document.createElement("span"); s.textContent = `Anotando como ${u.displayName || "leitor"}`;
      quem.append(img, s);
      const c = await getDoc(doc(base, "curtidas", u.uid)).catch(() => null);
      curtir.setAttribute("aria-pressed", String(!!c?.exists()));
    } else curtir.setAttribute("aria-pressed", "false");
  }));

  // ---- escrever (comentário + carimbo de tempo da conta no mesmo lote: as regras exigem 30 s entre um e outro)
  txt.addEventListener("input", () => { cont.textContent = `${txt.value.length}/800`; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    erro.textContent = "";
    const texto = txt.value.trim();
    if (!eu || texto.length < 2) return;
    const b = writeBatch(db);
    b.set(doc(collection(base, "comentarios")), {
      uid: eu.uid, nome: (eu.displayName || "Leitor").slice(0, 60), foto: (eu.photoURL || "").slice(0, 300),
      texto: texto.slice(0, 800), criado: serverTimestamp(),
    });
    b.set(doc(db, "usuarios", eu.uid), { ultimo: serverTimestamp() });
    const bt = form.querySelector("[type=submit]");
    bt.disabled = true;
    try { await b.commit(); txt.value = ""; cont.textContent = "0/800"; } catch (e2) { falha(e2); }
    setTimeout(() => { bt.disabled = false; }, 1500);
  });

  function falha(e) {
    const c = e?.code || "";
    erro.textContent = c.includes("permission-denied")
      ? "Calma, investigador: espere 30 segundos entre um comentário e outro (e até 800 letras)."
      : c.includes("app-check") || c.includes("unauthenticated") ? "Não conseguimos confirmar que você é humano. Recarregue a página."
      : "Não deu certo agora. Tente de novo em instantes.";
  }
}
