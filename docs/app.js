"use strict";
const $ = s => document.querySelector(s);
const scherm = $("#scherm");
const ALLE = GROEPEN.flatMap(g => g.woorden);
const KLINKERS = new Set("a e i o u aa ee oo uu oe ie eu ui ij ei au aai eeuw ə".split(" "));
const STICKERS = ["🦄", "🌈", "🦋", "🐬", "🍭", "🎠", "🦖", "🧚", "🚀", "🐼", "🏰", "🎡", "🦜", "🍩", "🐙", "🎨", "🦔", "🪁", "🐳", "🏆"];
const PER_STICKER = 5;

// ---------- bewaren ----------
const bewaar = (k, v) => { try { localStorage.setItem("woorden-" + k, v); } catch {} };
const haal = k => { try { return localStorage.getItem("woorden-" + k); } catch { return null; } };
let sterren = Number(haal("sterren")) || 0;
let kort = haal("kort") !== "nee";
let groep = null;       // null = alles
let huidige = ALLE[0];

// ---------- geluid: elke nieuwe actie stopt de vorige ----------
const speler = new Audio();
let beurt = 0;
const wacht = ms => new Promise(r => setTimeout(r, ms));
function speelBestand(naam) {
  return new Promise(klaar => {
    speler.onended = speler.onerror = klaar;
    speler.src = "audio/" + encodeURIComponent(naam) + ".m4a?v=3";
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
const klankNaam = k => "k-" + (k === "ə" ? "stomme-e" : k);
const zeg = w => speel("w-" + w.woord);
// hakken en plakken: k - a - t ... kat
async function hak(w, tegels) {
  stop(); const b = beurt;
  for (let i = 0; i < w.delen.length; i++) {
    tegels[i].classList.add("aan");
    await speelBestand(klankNaam(w.delen[i].k)); if (b !== beurt) return;
    await wacht(280); if (b !== beurt) return;
    tegels[i].classList.remove("aan");
  }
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
const stapel = () => { const w = (groep ? groep.woorden : ALLE).filter(w => !kort || w.delen.length <= 3); return w.length ? w : groep.woorden; };
function letter(d, klik) {
  const b = el("button", "letter" + (KLINKERS.has(d.k) ? " klinker" : ""), d.t, klik);
  b.setAttribute("aria-label", "Klank " + d.t);
  return b;
}
function letterRij(w) {
  const rij = el("div", "letters" + (w.delen.length > 4 ? " lang" : ""));
  for (const d of w.delen) {
    const b = letter(d, async () => { const p = speel(klankNaam(d.k)); b.classList.add("aan"); if (await p) b.classList.remove("aan"); });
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
function toonSterren() { $("#aantal").textContent = sterren; }
// geeft de geluiden terug die bij de beloning horen
function ster() {
  sterren++; bewaar("sterren", sterren); toonSterren();
  const n = sterren / PER_STICKER;
  if (Number.isInteger(n) && n <= STICKERS.length) { confetti(STICKERS[n - 1]); melding("Een sticker! " + STICKERS[n - 1]); return "z-sticker"; }
  confetti(); return "z-" + kies(["goed", "super", "knap", "joepie"]);
}
function filter(opnieuw, metGroepen) {
  const f = el("div", "filter");
  const knop = (t, aan, doe) => { const b = el("button", "", t, () => { doe(); opnieuw(); }); b.setAttribute("aria-pressed", aan); f.append(b); };
  knop("🐣 Kort", kort, () => { kort = true; bewaar("kort", "ja"); });
  knop("🦁 Alles", !kort, () => { kort = false; bewaar("kort", "nee"); });
  if (metGroepen) for (const g of GROEPEN) knop(g.icoon + " " + g.naam, groep === g, () => { groep = groep === g ? null : g; });
  return f;
}
function nieuwScherm(klas) { stop(); scherm.replaceChildren(); scherm.className = klas || ""; window.scrollTo(0, 0); }

// ---------- schermen ----------
function begin() {
  nieuwScherm();
  const m = el("div", "menu");
  for (const [icoon, naam, kleur, doe] of [
    ["🃏", "Kaarten", "#e8542f", () => { groep = null; huidige = kies(stapel()); ga("kaart"); }],
    ["🔍", "Zoek het prentje", "#7c45cf", () => ga("zoek")],
    ["🧩", "Maak het woord", "#1d8a49", () => ga("bouw")],
    ["🗂️", "Alle woordjes", "#2a6cd0", () => ga("alles")],
    ["🔤", "Letters", "#c92f5c", () => ga("letters")],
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
  let rij = stapel();
  if (!rij.includes(huidige)) {
    if (groep && huidige.groep === groep || !groep && kaart.vast === huidige) rij = groep ? groep.woorden : ALLE;
    else huidige = rij[0];
  }
  const w = huidige, plek = rij.indexOf(w);
  const k = el("section", "kaart"); k.style.setProperty("--kleur", w.groep.kleur);
  const prent = el("button", "prent pop", verstop ? "🎁" : w.prent, () => {
    prent.textContent = w.prent; prent.classList.remove("pop"); void prent.offsetWidth; prent.classList.add("pop"); zeg(w);
  });
  prent.setAttribute("aria-label", verstop ? "Toon het prentje" : w.woord);
  const letters = letterRij(w);
  const knoppen = el("div", "knoppen");
  knoppen.append(
    el("button", "knop", "🔊 Lees voor", () => zeg(w)),
    el("button", "knop", "🐢 Klank per klank", () => hak(w, [...letters.children])),
    el("button", "knop wit", verstop ? "🖼️ Prentje tonen" : "🎁 Prentje verstoppen", () => { verstop = !verstop; kaart(); })
  );
  k.append(prent, letters, knoppen);
  const stap = n => () => { huidige = rij[(plek + n + rij.length) % rij.length]; kaart(); };
  const terug = el("button", "rond", "◀", stap(-1)), verder = el("button", "rond", "▶", stap(1));
  terug.setAttribute("aria-label", "Vorige kaart"); verder.setAttribute("aria-label", "Volgende kaart");
  const blader = el("div", "blader"); blader.append(terug, el("span", "", `${plek + 1} / ${rij.length}`), verder);
  scherm.append(filter(() => { kaart.vast = null; kaart(); }, true), k, blader);
}

function alles() {
  nieuwScherm();
  for (const g of GROEPEN) {
    const s = el("section", "groep"); s.style.setProperty("--kleur", g.kleur);
    const r = el("div", "raster");
    for (const w of g.woorden) {
      const b = el("button", "klein", null, () => { groep = null; huidige = w; kaart.vast = w; ga("kaart"); zeg(w); });
      const p = el("span", "", w.prent); p.setAttribute("aria-hidden", "true");
      b.append(p, w.woord); r.append(b);
    }
    s.append(el("h2", "", g.icoon + " " + g.naam), r); scherm.append(s);
  }
}

function letters() {
  nieuwScherm();
  scherm.append(el("p", "uitleg", "Duw op een letter en luister!"));
  const r = el("div", "raster"), gezien = new Set();
  const lijst = [];
  for (const w of schudVast(ALLE)) for (const d of w.delen) if (d.t === d.k && !gezien.has(d.t)) { gezien.add(d.t); lijst.push([d, w]); }
  lijst.sort((a, b) => a[0].t.length - b[0].t.length || a[0].t.localeCompare(b[0].t));
  for (const [d, w] of lijst) {
    const b = el("button", "klein klank" + (KLINKERS.has(d.k) ? " klinker" : ""), d.t, () => speel(klankNaam(d.k), "w-" + w.woord));
    b.append(el("small", "", w.prent + " " + w.woord)); r.append(b);
  }
  scherm.append(r);
}
// voorbeeldwoord: liefst een kort woord
const schudVast = a => [...a].sort((x, y) => x.delen.length - y.delen.length);

let vorig = null;
function nieuwWoord(min) {
  const rij = ALLE.filter(w => w.delen.length >= min && (!kort || w.delen.length <= 3) && w !== vorig);
  return vorig = kies(rij);
}
function volgende(w, spel) {
  const naam = ster();
  speel("w-" + w.woord, naam).then(ok => ok && wacht(500).then(() => { if (nu === spel) schermen[spel](true); }));
}

function zoek(stil) {
  nieuwScherm("spel"); groep = null;
  const w = nieuwWoord(1);
  // geen twee prentjes die op elkaar lijken of hetzelfde klinken
  const keuzes = schud([w, ...schud(ALLE.filter(x => x !== w)).slice(0, 2)]);
  let klaar = false;
  const k = el("section", "kaart"); k.style.setProperty("--kleur", "#9a62e0");
  const rij = letterRij(w), knoppen = el("div", "knoppen");
  knoppen.append(el("button", "knop", "🐢 Klank per klank", () => { if (!klaar) hak(w, [...rij.children]); }));
  k.append(rij, knoppen);
  const v = el("div", "keuzes");
  for (const x of keuzes) {
    const b = el("button", "keuze", x.prent, () => {
      if (klaar) return;
      if (x === w) { klaar = true; b.classList.add("goed", "pop"); volgende(w, "zoek"); }
      else { b.classList.add("fout"); b.disabled = true; speel("z-nogeens"); }
    });
    b.setAttribute("aria-label", x.woord); v.append(b);
  }
  scherm.append(filter(() => zoek(true)), el("p", "uitleg", "Welk prentje hoort bij het woord?"), k, v);
  if (stil !== true) speel("z-zoek");
}

function bouw(stil) {
  nieuwScherm("spel"); groep = null;
  const w = nieuwWoord(2), n = w.delen.length;
  let plek = 0;
  const k = el("section", "kaart"); k.style.setProperty("--kleur", "#35b56a");
  const prent = el("button", "prent", w.prent, () => { if (plek < n) zeg(w); }); prent.setAttribute("aria-label", w.woord);
  const lang = n > 4 ? " lang" : "";
  const vakken = el("div", "letters" + lang), bak = el("div", "letters" + lang);
  for (const d of w.delen) { const v = el("span", "letter vak", "\u00a0"); vakken.append(v); }
  let mix; do mix = schud(w.delen); while (mix.every((d, i) => d.t === w.delen[i].t));
  for (const d of mix) {
    const b = letter(d, () => {
      if (plek >= n) return;
      const juist = w.delen[plek];
      if (d.t === juist.t) {
        const v = vakken.children[plek++];
        v.textContent = d.t; v.classList.add("vol", "pop"); if (KLINKERS.has(juist.k)) v.classList.add("klinker");
        b.classList.add("weg");
        if (plek < n) speel(klankNaam(juist.k));
        else { stop(); vakken.querySelectorAll(".letter").forEach(x => x.classList.add("goed")); volgende(w, "bouw"); }
      } else { speel(klankNaam(d.k)); b.classList.remove("schud"); void b.offsetWidth; b.classList.add("schud"); }
    });
    bak.append(b);
  }
  const knoppen = el("div", "knoppen"); knoppen.append(el("button", "knop", "🔊 Lees voor", () => { if (plek < n) zeg(w); }));
  k.append(prent, vakken, knoppen);
  scherm.append(filter(() => bouw(true)), k, bak);
  if (stil === true) zeg(w); else speel("z-bouw", "w-" + w.woord);
}

function stickers() {
  nieuwScherm();
  const heb = Math.floor(sterren / PER_STICKER);
  scherm.append(el("p", "uitleg", heb >= STICKERS.length ? "Je hebt alle stickers! 🏆" : `Nog ${PER_STICKER - sterren % PER_STICKER} ⭐ tot je volgende sticker!`));
  const b = el("div", "boek");
  STICKERS.forEach((s, i) => b.append(el("div", "sticker" + (i < heb ? "" : " leeg"), i < heb ? s : "?")));
  scherm.append(b);
}

// ---------- navigatie (terugknop van de browser werkt ook) ----------
const schermen = { begin, kaart, zoek, bouw, alles, letters, stickers };
let nu = "begin";
function toon() { const h = location.hash.slice(1); nu = schermen[h] ? h : "begin"; schermen[nu](); }
function ga(naam) { if (location.hash.slice(1) === naam) return toon(); history.pushState(null, "", "#" + naam); toon(); }
addEventListener("popstate", toon);
$("#thuis").addEventListener("click", () => ga("begin"));
$("#sterren").addEventListener("click", () => ga("stickers"));
toonSterren(); toon();
