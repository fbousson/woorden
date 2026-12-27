"use strict";
const $ = s => document.querySelector(s);
const scherm = $("#scherm");
// Oudere toestellen kennen niet elk prentje en tonen dan een leeg vakje: laat die woorden daar weg.
// Een echt prentje trekt zich niets aan van de tekstkleur, een leeg vakje wel.
function kentPrent(prent) {
  const c = document.createElement("canvas"); c.width = c.height = 40;
  const x = c.getContext("2d", { willReadFrequently: true }); x.font = "28px sans-serif"; x.textBaseline = "top";
  const teken = kleur => { x.clearRect(0, 0, 40, 40); x.fillStyle = kleur; x.fillText(prent, 2, 4); return x.getImageData(0, 0, 40, 40).data.join(); };
  return teken("#f00") === teken("#00f");
}
const onbekend = new Set(GROEPEN.flatMap(g => g.woorden).filter(w => !kentPrent(w.prent)));
if (onbekend.size < 15) for (const g of GROEPEN) g.woorden = g.woorden.filter(w => !onbekend.has(w)); // meer? dan klopt de test zelf niet
const LIJKT_OP = { ram: "lam", lam: "ram", lip: "kus", kus: "lip" }; // nooit samen als keuze
const ALLE = GROEPEN.flatMap(g => g.woorden);
const KLINKERS = new Set("aeiouy");
const STICKERS = ["🦄", "🌈", "🦋", "🐬", "🍭", "🎠", "🦖", "🧚", "🚀", "🐼", "🏰", "🎡", "🦜", "🍩", "🐙", "🎨", "🦔", "🪁", "🐳", "🏆"];
const PER_STICKER = 5;

// ---------- bewaren ----------
const bewaar = (k, v) => { try { localStorage.setItem("woorden-" + k, v); } catch {} };
const haal = k => { try { return localStorage.getItem("woorden-" + k); } catch { return null; } };
let sterren = Number(haal("sterren")) || 0;
let groep = null;       // null = alles
let niveau = haal("niveau") === "4" ? 4 : 3;   // aantal letters
const woorden = () => ALLE.filter(w => w.letters.length === niveau);
let huidige = woorden()[0];

// ---------- geluid: elke nieuwe actie stopt de vorige ----------
const speler = new Audio();
let beurt = 0;
const wacht = ms => new Promise(r => setTimeout(r, ms));
function speelBestand(naam) {
  return new Promise(klaar => {
    speler.onended = speler.onerror = klaar;
    speler.src = "audio/" + encodeURIComponent(naam) + ".m4a?v=11";
    speler.play().catch(klaar);
    setTimeout(klaar, 6000);
  });
}
function stop() { beurt++; speler.pause(); document.querySelectorAll(".aan").forEach(e => e.classList.remove("aan")); }
async function speel(...namen) {
  stop(); const b = beurt;
  for (const n of namen) { await speelBestand(n); if (b !== beurt) return false; }
  return true;
}
const zeg = w => speel("w-" + w.woord);
// hakken en plakken: k - a - t ... kat (zonder plakken: enkel de letters)
async function hak(w, tegels, plakken = true) {
  stop(); const b = beurt;
  for (let i = 0; i < w.letters.length; i++) {
    tegels[i].classList.add("aan");
    await speelBestand("k-" + w.letters[i]); if (b !== beurt) return;
    await wacht(280); if (b !== beurt) return;
    tegels[i].classList.remove("aan");
  }
  if (!plakken) return;
  tegels.forEach(t => t.classList.add("aan"));
  await speelBestand("w-" + w.woord); if (b !== beurt) return;
  tegels.forEach(t => t.classList.remove("aan"));
}

// ---------- hulpjes ----------
function el(tag, klas, tekst, klik) {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  if (tekst != null) e.textContent = tekst;
  if (klik) e.addEventListener("click", klik);
  return e;
}
const schud = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kies = a => a[Math.floor(Math.random() * a.length)];
function letter(d, klik) {
  const b = el("button", "letter" + (KLINKERS.has(d) ? " klinker" : ""), d, klik);
  b.setAttribute("aria-label", "Klank " + d);
  return b;
}
// grote knop met een prentje boven of naast de tekst
function knop(icoon, tekst, klik, klas) {
  const b = el("button", "knop" + (klas ? " " + klas : ""), null, klik), i = el("i", "", icoon);
  i.setAttribute("aria-hidden", "true"); b.append(i, el("span", "", tekst));
  return b;
}
// prentje dat zo groot wordt als er plaats is, met eventueel iets links en rechts
function prentVak(prent, links, rechts) {
  const v = el("div", "prentvak"), m = el("div", "midden"); m.append(prent);
  v.append(...[links, m, rechts].filter(Boolean));
  return v;
}
function letterRij(w) {
  const rij = el("div", "letters");
  for (const d of w.letters) {
    const b = letter(d, async () => { const p = speel("k-" + d); b.classList.add("aan"); if (await p) b.classList.remove("aan"); });
    rij.append(b);
  }
  return rij;
}
function melding(t) {
  const m = $("#melding"); m.textContent = t; m.classList.add("toon");
  clearTimeout(melding.t); melding.t = setTimeout(() => m.classList.remove("toon"), 1800);
}
function confetti(extra) {
  const f = $("#feest");
  for (let i = 0; i < 22; i++) {
    const s = el("span", "", kies(extra ? [extra, "⭐"] : ["⭐", "🎉", "💛", "🌸", "🎈"]));
    s.style.left = Math.random() * 95 + "%"; s.style.animationDelay = Math.random() * .6 + "s";
    f.append(s); setTimeout(() => s.remove(), 2800);
  }
}
function toonSterren() { $("#aantal").textContent = sterren; $("#sterren").classList.toggle("klaar", teDraaien() > 0); }
// geeft de geluiden terug die bij de beloning horen
function ster() {
  sterren++; bewaar("sterren", sterren); toonSterren();
  const n = sterren / PER_STICKER;
  if (Number.isInteger(n) && n <= STICKERS.length) { confetti("🎁"); melding("Tik op de ⭐ en kies een sticker!"); return "z-sticker"; }
  confetti(); return "z-" + kies(["goed", "super", "knap", "joepie"]);
}
function niveauKeuze(opnieuw) {
  const f = el("div", "filter niveau");
  for (const [n, t] of [[3, "🐣 3 letters"], [4, "🦁 4 letters"]]) {
    const b = el("button", "", t, () => { niveau = n; bewaar("niveau", n); opnieuw(); }); b.setAttribute("aria-pressed", niveau === n); f.append(b);
  }
  return f;
}
function filter() {
  const f = el("div", "filter");
  const knop = (icoon, naam, g) => {
    const b = el("button", "", icoon, () => { groep = g; kaart(); });
    b.append(el("span", "naam", " " + naam)); b.setAttribute("aria-label", naam); b.setAttribute("aria-pressed", groep === g); f.append(b);
  };
  knop("🌈", "Alles", null);
  for (const g of GROEPEN) if (g.woorden.some(w => w.letters.length === niveau)) knop(g.icoon, g.naam, g);
  return f;
}
function nieuwScherm(klas) { stop(); scherm.replaceChildren(); scherm.className = klas || ""; window.scrollTo(0, 0); }

// ---------- schermen ----------
function begin() {
  nieuwScherm();
  const m = el("div", "menu");
  for (const [icoon, naam, kleur, doe] of [
    ["🃏", "Kaarten", "#e8542f", () => { groep = null; huidige = kies(woorden()); ga("kaart"); }],
    ["🔍", "Zoek het prentje", "#7c45cf", () => ga("zoek")],
    ["🧩", "Maak het woord", "#1d8a49", () => ga("bouw")],
    ["🗂️", "Alle woordjes", "#2a6cd0", () => ga("alles")],
    ["🔤", "Letters", "#c92f5c", () => ga("letters")],
    ["🔢", "Cijfers", "#0f7c7c", () => ga("cijfers")],
    ["🏅", "Stickers", "#a86300", () => ga("stickers")]
  ]) {
    const b = el("button", "", null, doe); b.style.setProperty("--kleur", kleur);
    const i = el("i", "", icoon); i.setAttribute("aria-hidden", "true");
    b.append(i, naam); m.append(b);
  }
  scherm.append(m);
}

let verstop = false;
function kaart() {
  nieuwScherm();
  let rij = woorden().filter(w => !groep || w.groep === groep);
  if (!rij.length) { groep = null; rij = woorden(); }
  if (!rij.includes(huidige)) huidige = rij[0];
  const w = huidige, plek = rij.indexOf(w);
  const k = el("section", "kaart"); k.style.setProperty("--kleur", w.groep.kleur);
  const prent = el("button", "prent pop", verstop ? "🎁" : w.prent, () => {
    prent.textContent = w.prent; prent.classList.remove("pop"); void prent.offsetWidth; prent.classList.add("pop"); zeg(w);
  });
  prent.setAttribute("aria-label", verstop ? "Toon het prentje" : w.woord);
  const letters = letterRij(w);
  const knoppen = el("div", "knoppen");
  knoppen.append(
    knop("🔊", "Lees voor", () => zeg(w)),
    knop("🐢", "Klank per klank", () => hak(w, [...letters.children])),
    verstop ? knop("🖼️", "Prentje tonen", () => { verstop = false; kaart(); }, "wit") : knop("🎁", "Prentje verstoppen", () => { verstop = true; kaart(); }, "wit")
  );
  const stap = n => () => { huidige = rij[(plek + n + rij.length) % rij.length]; kaart(); };
  const terug = el("button", "rond", "◀", stap(-1)), verder = el("button", "rond", "▶", stap(1));
  terug.setAttribute("aria-label", "Vorige kaart"); verder.setAttribute("aria-label", "Volgende kaart");
  k.append(prentVak(prent, terug, verder), letters, knoppen, el("span", "teller", `${plek + 1} / ${rij.length}`));
  const balk = el("div", "balk"); balk.append(niveauKeuze(kaart), filter());
  scherm.append(balk, k);
}

function alles() {
  nieuwScherm();
  for (const g of GROEPEN) {
    const s = el("section", "groep"); s.style.setProperty("--kleur", g.kleur);
    const r = el("div", "raster");
    for (const w of g.woorden) {
      const b = el("button", "klein", null, () => { groep = null; huidige = w; niveau = w.letters.length; bewaar("niveau", niveau); ga("kaart"); zeg(w); });
      const p = el("span", "", w.prent); p.setAttribute("aria-hidden", "true");
      b.append(p, el("b", "", w.woord)); r.append(b);
    }
    s.append(el("h2", "", g.icoon + " " + g.naam), r); scherm.append(s);
  }
}

function letters() {
  nieuwScherm();
  scherm.append(el("p", "uitleg", "Duw op een letter en luister!"));
  const r = el("div", "raster");
  const kortst = [...ALLE].sort((a, b) => a.letters.length - b.letters.length);
  for (const l of KLANKEN) {
    // voorbeeldwoord: liefst een dat met de letter begint
    const w = kortst.find(w => w.letters[0] === l) || kortst.find(w => w.letters.includes(l));
    const b = el("button", "klein klank" + (KLINKERS.has(l) ? " klinker" : ""), l, () => speel("k-" + l, ...(w ? ["w-" + w.woord] : [])));
    if (w) b.append(el("small", "", w.prent + " " + w.woord));
    r.append(b);
  }
  scherm.append(r);
}

function cijfers() {
  nieuwScherm();
  scherm.append(el("p", "uitleg", "Duw op een cijfer en tel mee!"));
  const r = el("div", "cijfers");
  CIJFERS.forEach(([naam, prent], n) => {
    const b = el("button", "cijfer", null, async () => { const p = speel("c-" + n); b.classList.add("aan"); if (await p) b.classList.remove("aan"); });
    b.setAttribute("aria-label", naam);
    const tel = el("span", "tel");   // rijtjes van vijf, zodat het makkelijk telt
    for (let i = 0; i < n; i += 5) tel.append(el("span", "", prent.repeat(Math.min(5, n - i))));
    b.append(el("b", "", n), tel); r.append(b);
  });
  scherm.append(r);
}

let vorig = null;
const nieuwWoord = () => vorig = kies(woorden().filter(w => w !== vorig));
function volgende(w, spel) {
  const naam = ster();
  speel("w-" + w.woord, naam).then(ok => ok && wacht(500).then(() => { if (nu === spel) schermen[spel](true); }));
}

function zoek(stil) {
  nieuwScherm("spel"); groep = null;
  const w = nieuwWoord();
  const keuzes = schud([w, ...schud(woorden().filter(x => x !== w && LIJKT_OP[w.woord] !== x.woord)).slice(0, 2)]);
  let klaar = false;
  const k = el("section", "kaart"); k.style.setProperty("--kleur", "#9a62e0");
  const rij = letterRij(w), knoppen = el("div", "knoppen");
  knoppen.append(
    knop("🔤", "Enkel letters lezen", () => { if (!klaar) hak(w, [...rij.children], false); }),
    knop("🔊", "Hele woord lezen", () => { if (!klaar) zeg(w); }));
  k.append(rij, knoppen);
  const v = el("div", "keuzes");
  for (const x of keuzes) {
    const b = el("button", "keuze", null, () => {
      if (klaar) return;
      if (x === w) { klaar = true; b.classList.add("goed", "pop"); volgende(w, "zoek"); }
      else { b.classList.add("fout"); b.disabled = true; speel("z-nogeens"); }
    });
    b.append(el("span", "", x.prent)); b.setAttribute("aria-label", x.woord); v.append(b);
  }
  scherm.append(niveauKeuze(() => zoek(true)), el("p", "uitleg", "Welk prentje hoort bij het woord?"), k, v);
  if (stil !== true) speel("z-zoek");
}

function bouw(stil) {
  nieuwScherm("spel"); groep = null;
  const w = nieuwWoord(), n = w.letters.length;
  let plek = 0;
  const k = el("section", "kaart"); k.style.setProperty("--kleur", "#35b56a");
  const prent = el("button", "prent", w.prent, () => { if (plek < n) zeg(w); }); prent.setAttribute("aria-label", w.woord);
  const vakken = el("div", "letters"), bak = el("div", "letters bak");
  for (const d of w.letters) { const v = el("span", "letter vak", "\u00a0"); vakken.append(v); }
  let mix; do mix = schud(w.letters); while (mix.every((d, i) => d === w.letters[i]));
  for (const d of mix) {
    const b = letter(d, () => {
      if (plek >= n) return;
      const juist = w.letters[plek];
      if (d === juist) {
        const v = vakken.children[plek++];
        v.textContent = d; v.classList.add("vol", "pop"); if (KLINKERS.has(juist)) v.classList.add("klinker");
        b.classList.add("weg");
        if (plek < n) speel("k-" + juist);
        else { stop(); vakken.querySelectorAll(".letter").forEach(x => x.classList.add("goed")); volgende(w, "bouw"); }
      } else { speel("k-" + d); b.classList.remove("schud"); void b.offsetWidth; b.classList.add("schud"); }
    });
    bak.append(b);
  }
  const knoppen = el("div", "knoppen"); knoppen.append(knop("🔊", "Lees voor", () => { if (plek < n) zeg(w); }));
  k.append(prentVak(prent), vakken, knoppen);
  scherm.append(niveauKeuze(() => bouw(true)), k, bak);
  if (stil === true) zeg(w); else speel("z-bouw", "w-" + w.woord);
}

// Alle stickers liggen omgedraaid in een willekeurige volgorde. Per 5 sterren mag het kind er zelf een kiezen.
let volgorde, open;   // volgorde: welke sticker op welke plek ligt; open: plekken die al omgedraaid zijn
function nieuwBoek(gekregen = 0) {
  // wie al stickers had van voor het omdraaien, houdt die
  volgorde = [...STICKERS.slice(0, gekregen), ...schud(STICKERS.slice(gekregen))];
  open = volgorde.slice(0, gekregen).map((_, i) => i);
  bewaarBoek();
}
function bewaarBoek() { bewaar("boek", JSON.stringify({ volgorde, open })); }
function laadBoek() {
  try { ({ volgorde, open } = JSON.parse(haal("boek"))); } catch {}
  if (!Array.isArray(open) || !Array.isArray(volgorde) || volgorde.length !== STICKERS.length) nieuwBoek(verdiend());
}
const verdiend = () => Math.min(STICKERS.length, Math.floor(sterren / PER_STICKER));
const teDraaien = () => Math.max(0, verdiend() - open.length);

function stickers() {
  nieuwScherm();
  const uitleg = el("p", "uitleg"), b = el("div", "boek");
  const zetUitleg = () => {
    const n = teDraaien();
    uitleg.textContent = open.length === STICKERS.length ? "Je hebt alle stickers! 🏆"
      : n ? `Kies een sticker en draai ze om! (nog ${n})` : `Nog ${PER_STICKER - sterren % PER_STICKER} ⭐ tot je volgende sticker!`;
    b.classList.toggle("kiezen", n > 0);
  };
  volgorde.forEach((s, plek) => {
    const k = el("button", "sticker", open.includes(plek) ? s : "?", () => {
      if (open.includes(plek)) { speel("z-" + kies(["super", "knap", "joepie"])); k.classList.remove("pop"); void k.offsetWidth; k.classList.add("pop"); return; }
      if (!teDraaien()) { k.classList.remove("schud"); void k.offsetWidth; k.classList.add("schud"); melding(`Verdien eerst nog ${PER_STICKER - sterren % PER_STICKER} ⭐`); return; }
      open.push(plek); bewaarBoek(); toonSterren(); zetUitleg();
      k.classList.remove("dicht", "schud"); k.classList.add("draai"); k.textContent = s; k.setAttribute("aria-label", "Sticker " + s);
      confetti(s); speel("z-joepie");
    });
    if (!open.includes(plek)) { k.classList.add("dicht"); k.setAttribute("aria-label", "Omgedraaide sticker " + (plek + 1)); }
    k.style.setProperty("--wacht", -(plek * 7 % 20) / 5 + "s");
    b.append(k);
  });
  zetUitleg();
  scherm.append(uitleg, b);
  // terugzetten vraagt een tweede tik, zodat het niet per ongeluk gebeurt
  const onder = el("div", "knoppen terugzetten");
  const vraag = () => onder.replaceChildren(
    el("p", "uitleg", "Alle sterren en stickers wissen?"),
    el("button", "knop rood", "Ja, wissen", () => { sterren = 0; bewaar("sterren", 0); nieuwBoek(); toonSterren(); stickers(); }),
    el("button", "knop wit", "Nee", stickers));
  onder.append(el("button", "knop wit", "🔄 Terug naar nul", vraag));
  if (sterren) b.before(onder);
}

// ---------- navigatie (terugknop van de browser werkt ook) ----------
const schermen = { begin, kaart, zoek, bouw, alles, letters, cijfers, stickers };
let nu = "begin";
function toon() { const h = location.hash.slice(1); nu = schermen[h] ? h : "begin"; document.body.dataset.scherm = nu; schermen[nu](); }
function ga(naam) { if (location.hash.slice(1) === naam) return toon(); history.pushState(null, "", "#" + naam); toon(); }
addEventListener("popstate", toon);
$("#thuis").addEventListener("click", () => ga("begin"));
$("#sterren").addEventListener("click", () => ga("stickers"));
laadBoek(); toonSterren(); toon();
