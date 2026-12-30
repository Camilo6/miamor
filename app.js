const C = window.CONFIG;
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const azar = (a, b) => a + Math.random() * (b - a);

$$(".su-nombre").forEach((e) => (e.textContent = C.suNombre));
$$(".tu-nombre").forEach((e) => (e.textContent = C.tuNombre));
$("#pregunta").textContent = C.pregunta;
$("#respuesta").textContent = C.respuestaSi;

/* ---------- Fotos: prueba varias extensiones y, si no hay, muestra el nombre ---------- */
const EXTENSIONES = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];

function ponerFoto(el, nombre) {
  el.dataset.actual = nombre;
  const caja = el.closest(".foto-polaroid, .raspa");
  caja.style.removeProperty("--r");
  const usar = (url) => {
    if (el.dataset.actual === nombre) el.style.backgroundImage = `url("${url}")`;
  };
  const hueco = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
    <rect width="400" height="500" fill="#f6c9d8"/>
    <text x="200" y="240" font-size="90" text-anchor="middle">📷</text>
    <text x="200" y="310" font-size="30" font-family="sans-serif" fill="#7a2f5f" text-anchor="middle">${nombre}.jpg</text></svg>`;
  usar("data:image/svg+xml," + encodeURIComponent(hueco));

  const probar = (i) => {
    if (i >= EXTENSIONES.length) return;
    const url = `imagenes/${nombre}.${EXTENSIONES[i]}`;
    const img = new Image();
    img.onload = () => {
      if (el.dataset.actual !== nombre) return;
      const r = img.naturalWidth / img.naturalHeight;
      caja.style.setProperty("--r", r);
      if (caja.classList.contains("raspa")) cubrir(r);
      usar(url);
    };
    img.onerror = () => probar(i + 1);
    img.src = url;
  };
  probar(0);
}
$$("[data-foto]").forEach((el) => ponerFoto(el, el.dataset.foto));

/* ---------- Figuritas ---------- */
$$(".escena").forEach((el) => {
  el.addEventListener("click", (ev) => {
    el.classList.remove("salta", "andando");
    void el.offsetWidth;
    el.classList.add("salta");
    estallido(ev.clientX, ev.clientY, 8);
  });
  el.addEventListener("animationend", () => el.classList.remove("salta"));
});

/* ---------- Cielo: estrellas y corazones ---------- */
const cielo = $("#cielo");
const ctx = cielo.getContext("2d");
let estrellas = [];
let corazones = [];

function ajustarCielo() {
  cielo.width = innerWidth;
  cielo.height = innerHeight;
  estrellas = Array.from({ length: Math.min(110, innerWidth / 8) }, () => ({
    x: azar(0, innerWidth), y: azar(0, innerHeight), r: azar(0.4, 1.5), f: azar(0, 6)
  }));
}
addEventListener("resize", ajustarCielo);
ajustarCielo();

function estallido(x, y, n) {
  for (let i = 0; i < n; i++) {
    corazones.push({ x, y, vx: azar(-3, 3), vy: azar(-5, 1), t: azar(10, 24), vida: 1 });
  }
}

function animar(t) {
  ctx.clearRect(0, 0, cielo.width, cielo.height);
  ctx.fillStyle = "#fff";
  for (const e of estrellas) {
    ctx.globalAlpha = 0.25 + 0.35 * (1 + Math.sin(t / 700 + e.f)) / 2;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = "#c4c4d0";
  for (const c of corazones) {
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.08;
    c.vida -= 0.012;
    ctx.globalAlpha = Math.max(c.vida, 0);
    ctx.font = `${c.t}px serif`;
    ctx.fillText("♥\uFE0E", c.x, c.y);
  }
  corazones = corazones.filter((c) => c.vida > 0);
  ctx.globalAlpha = 1;
  requestAnimationFrame(animar);
}
requestAnimationFrame(animar);
addEventListener("pointerdown", (e) => {
  if (!e.target.closest("button, canvas, dialog, .escena")) estallido(e.clientX, e.clientY, 4);
});

/* ---------- Música: usa musica/cancion.mp3 o una cajita musical propia ---------- */
const cancion = new Audio("musica/cancion.mp3");
cancion.loop = true;
let audio, reloj, sonando = false;

function cajitaMusical() {
  audio ||= new AudioContext();
  audio.resume();
  const notas = [523, 659, 784, 988, 880, 784, 659, 587, 440, 523, 659, 784, 698, 659, 587, 494];
  let i = 0;
  clearInterval(reloj);
  reloj = setInterval(() => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = notas[i++ % notas.length];
    g.gain.setValueAtTime(0.06, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1.4);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 1.5);
  }, 480);
}

function musica(activar) {
  sonando = activar;
  $("#sonido").classList.toggle("mudo", !activar);
  clearInterval(reloj);
  if (!activar) return cancion.pause();
  cancion.play().catch(() => sonando && cajitaMusical());
}
$("#sonido").addEventListener("click", () => musica(!sonando));
document.addEventListener("visibilitychange", () => {
  if (!sonando) return;
  if (document.hidden) {
    cancion.pause();
    clearInterval(reloj);
  } else musica(true);
});

/* ---------- Sobre ---------- */
history.scrollRestoration = "manual";
$("#sobre").addEventListener("click", (e) => {
  $("#intro").classList.add("abriendo");
  musica(true);
  estallido(innerWidth / 2, innerHeight / 2, 40);
  setTimeout(() => {
    $("#intro").classList.add("fuera");
    document.body.classList.remove("cerrado");
    scrollTo(0, 0);
  }, 900);
  e.currentTarget.disabled = true;
});

/* ---------- Contador ---------- */
const [anio, mes, dia] = C.fechaInicio.split("-").map(Number);
const inicio = new Date(anio, mes - 1, dia);
function contar() {
  const s = Math.max(0, Math.floor((Date.now() - inicio) / 1000));
  $("#c-dias").textContent = Math.floor(s / 86400);
  $("#c-horas").textContent = Math.floor(s / 3600) % 24;
  $("#c-min").textContent = Math.floor(s / 60) % 60;
  $("#c-seg").textContent = s % 60;
}
contar();
setInterval(contar, 1000);

/* ---------- Caminata con el scroll ---------- */
const paseo = $("#camino .escena");
const frases = {
  caminando: "sigue bajando para que se encuentren",
  juntos: "…te encontré a ti. (sigue bajando 💋)",
  beso: "Y no pienso soltarte."
};
let parar;
function caminar() {
  const zona = $("#camino").getBoundingClientRect();
  const p = Math.max(0, -zona.top / (zona.height - innerHeight));
  const cerca = Math.min(1, p / 0.55);
  paseo.style.setProperty("--lejos", 1 - cerca);

  const pose = p >= 0.8 ? "beso" : cerca === 1 ? "juntos" : "caminando";
  if (pose !== paseo.dataset.pose) {
    paseo.dataset.pose = pose;
    $("#frase-camino").textContent = frases[pose];
    if (pose !== "caminando") {
      const r = paseo.getBoundingClientRect();
      estallido(r.left + r.width / 2, r.top + 40, 30);
    }
  }
}
addEventListener("scroll", () => {
  caminar();
  if (paseo.dataset.pose !== "caminando" || document.body.classList.contains("cerrado")) return;
  paseo.classList.add("andando");
  clearTimeout(parar);
  parar = setTimeout(() => paseo.classList.remove("andando"), 180);
}, { passive: true });
addEventListener("resize", caminar);

/* ---------- Constelación en forma de corazón ---------- */
const cons = $("#constelacion");
const total = C.recuerdos.length;
const puntos = C.recuerdos.map((_, i) => {
  const t = (i / total) * 2 * Math.PI;
  const x = 16 * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [50 + x * 2.8, 45 - y * 2.8];
});
const encendidas = new Set();

const lineas = puntos.map(([x1, y1], i) => {
  const [x2, y2] = puntos[(i + 1) % total];
  const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => l.setAttribute(k, v));
  cons.querySelector("svg").append(l);
  return l;
});

function progreso() {
  const n = encendidas.size;
  $("#progreso").textContent =
    n === total ? "¡Encendiste nuestro corazón! 🩶" : `${n} de ${total} estrellas encendidas`;
  lineas.forEach((l, i) => l.classList.toggle("visible", encendidas.has(i) && encendidas.has((i + 1) % total)));
  cons.classList.toggle("completa", n === total);
}
progreso();

C.recuerdos.forEach((r, i) => {
  const b = document.createElement("button");
  b.className = "estrella";
  b.textContent = "✦";
  b.ariaLabel = `Recuerdo ${i + 1}: ${r.titulo}`;
  b.style.left = `${puntos[i][0]}%`;
  b.style.top = `${puntos[i][1]}%`;
  b.style.animationDelay = `${i * 0.25}s`;
  b.addEventListener("click", () => {
    b.classList.add("encendida");
    encendidas.add(i);
    progreso();
    const d = $("#recuerdo");
    ponerFoto(d.querySelector(".marco"), r.foto);
    d.querySelector("figcaption").textContent = r.titulo;
    d.querySelector("p").textContent = r.texto;
    d.showModal();
  });
  cons.append(b);
});

/* ---------- Raspadita ---------- */
const rasca = $("#raspadita");
const rctx = rasca.getContext("2d", { willReadFrequently: true });

function cubrir(proporcion = 1) {
  const ancho = (rasca.width = 340);
  const alto = (rasca.height = Math.round(340 / proporcion));
  const g = rctx.createLinearGradient(0, 0, ancho, alto);
  g.addColorStop(0, "#ffd98a");
  g.addColorStop(1, "#ff6f9c");
  rctx.fillStyle = g;
  rctx.fillRect(0, 0, ancho, alto);
  rctx.fillStyle = "#fff";
  rctx.font = "bold 28px sans-serif";
  rctx.textAlign = "center";
  rctx.textBaseline = "middle";
  rctx.fillText("✨ Ráscame ✨", ancho / 2, alto / 2);
}
cubrir();

function revelar() {
  if (rasca.classList.contains("lista")) return;
  rasca.classList.add("lista");
  const r = rasca.getBoundingClientRect();
  estallido(r.left + r.width / 2, r.top + r.height / 2, 30);
}
function raspar(e) {
  if (!rasca.hasPointerCapture(e.pointerId)) return;
  const r = rasca.getBoundingClientRect();
  rctx.globalCompositeOperation = "destination-out";
  rctx.beginPath();
  rctx.arc((e.clientX - r.left) * (rasca.width / r.width), (e.clientY - r.top) * (rasca.height / r.height), 28, 0, 7);
  rctx.fill();
}
rasca.addEventListener("pointerdown", (e) => {
  rasca.setPointerCapture(e.pointerId);
  raspar(e);
});
rasca.addEventListener("pointermove", raspar);
rasca.addEventListener("pointerup", () => {
  const px = rctx.getImageData(0, 0, rasca.width, rasca.height).data;
  let vacios = 0;
  for (let i = 3; i < px.length; i += 64) if (px[i] === 0) vacios++;
  if (vacios / (px.length / 64) > 0.45) revelar();
});
$("#revelar").addEventListener("click", revelar);

/* ---------- Frasco de razones ---------- */
let bolsa = [];
$("#frasco").addEventListener("click", (e) => {
  if (!bolsa.length) bolsa = [...C.razones].sort(() => Math.random() - 0.5);
  const f = e.currentTarget;
  f.classList.remove("agitar");
  void f.offsetWidth;
  f.classList.add("agitar");
  const p = document.createElement("p");
  p.textContent = bolsa.pop();
  $("#razon").replaceChildren(p);
  const r = f.getBoundingClientRect();
  estallido(r.left + r.width / 2, r.top + 20, 10);
});

/* ---------- Carta que se escribe sola ---------- */
$("#abrir-carta").addEventListener("click", (e) => {
  e.currentTarget.hidden = true;
  $("#carta").hidden = false;
  const texto = Array.from(window.CARTA.trim());
  const destino = $("#texto-carta");
  let i = 0;
  const escribir = setInterval(() => {
    destino.textContent = texto.slice(0, ++i).join("");
    if (i >= texto.length) clearInterval(escribir);
  }, 35);
  $("#carta").addEventListener("click", () => {
    clearInterval(escribir);
    destino.textContent = texto.join("");
  }, { once: true });
});

/* ---------- Pregunta final ---------- */
const no = $("#no");
const frasesNo = ["No", "¿Segura?", "¿Seguriiita?", "Piénsalo 🥺", "Casi me atrapas", "Ese botón no sirve 😌", "Mejor el otro →"];
let intentos = 0;
function huir(e) {
  e.preventDefault();
  intentos++;
  no.textContent = frasesNo[intentos % frasesNo.length];
  no.style.translate = `${azar(-60, 60)}px ${azar(-110, 60)}px`;
  $("#si").style.scale = Math.min(1 + intentos * 0.08, 1.7);
}
["pointerenter", "pointerdown", "click"].forEach((ev) => no.addEventListener(ev, huir));

$("#si").addEventListener("click", () => {
  $(".final .escena").dataset.pose = "beso";
  $(".opciones").hidden = true;
  $("#celebracion").hidden = false;
  let olas = 0;
  const fiesta = setInterval(() => {
    estallido(azar(0, innerWidth), azar(innerHeight * 0.2, innerHeight * 0.8), 25);
    if (++olas === 12) clearInterval(fiesta);
  }, 250);
});
