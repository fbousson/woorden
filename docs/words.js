// Woorden: [prentje, woord]. Elke letter staat apart en heeft zijn eigen klank.
// Kies dus enkel woorden die klinken zoals je ze schrijft: wel "kat", niet "maan" (aa), "schaap" (sch) of "bed" (klinkt als "bet").
// Woorden van 3 en van 4 letters zijn in het spel twee aparte niveaus.
// Nieuw woord? Draai daarna tools/.venv/bin/python tools/make-nathalie.py en verhoog ?v= in index.html en app.js.
const GROEPEN = [
  { naam: "Dieren", icoon: "🐶", kleur: "#ff8a5c", woorden: [
    ["🐱", "kat"], ["🐟", "vis"], ["🐔", "kip"], ["🦊", "vos"], ["🐀", "rat"], ["🦟", "mug"],
    ["🐏", "ram"], ["🐑", "lam"], ["🐦", "mus"], ["🪲", "tor"], ["🦡", "das"],
    ["🕷️", "spin"], ["🐌", "slak"], ["🐺", "wolf"], ["🐛", "rups"], ["🪱", "worm"], ["🦌", "hert"]] },
  { naam: "Thuis", icoon: "🏠", kleur: "#4a8df0", woorden: [
    ["🍳", "pan"], ["🥣", "kom"], ["🔪", "mes"], ["🖊️", "pen"], ["🔔", "bel"], ["🧶", "wol"],
    ["🪮", "kam"], ["🪴", "pot"], ["☕", "mok"], ["💊", "pil"], ["📌", "pin"],
    ["💡", "lamp"], ["👓", "bril"], ["⏰", "klok"], ["🥛", "melk"]] },
  { naam: "Kleren", icoon: "🧦", kleur: "#f2577d", woorden: [
    ["🧦", "sok"], ["🧥", "jas"], ["🧢", "pet"], ["🎒", "tas"]] },
  { naam: "Buiten", icoon: "🌳", kleur: "#35b56a", woorden: [
    ["☀️", "zon"], ["🚌", "bus"], ["🛖", "hut"], ["🕳️", "gat"], ["🦴", "bot"], ["🌲", "den"], ["🔥", "fik"],
    ["⭐", "ster"], ["⛺", "tent"], ["🍒", "kers"], ["🪺", "nest"], ["⛪", "kerk"]] },
  { naam: "Spelen", icoon: "⚽", kleur: "#9a62e0", woorden: [
    ["⚽", "bal"], ["🪆", "pop"], ["🥅", "net"], ["💣", "bom"],
    ["🥁", "trom"], ["⛑️", "helm"], ["🧙‍♀️", "heks"]] },
  { naam: "Mensen", icoon: "👧", kleur: "#f0a020", woorden: [
    ["👨", "man"], ["👨‍🍳", "kok"], ["👧", "zus"], ["👄", "lip"], ["💋", "kus"]] },
  { naam: "Tellen", icoon: "🔢", kleur: "#17a2a2", woorden: [
    ["0️⃣", "nul"], ["6️⃣", "zes"]] }
];
// Het hele alfabet, elke letter met een eigen geluid (uitspraak: tools/make-nathalie.py).
const KLANKEN = [..."abcdefghijklmnopqrstuvwxyz"];
// Cijfers 0 tot 10: [uitgesproken, prentje om te tellen]. Enkel om te horen: "acht" of "vijf" lezen is nog te moeilijk.
const CIJFERS = [["nul", ""], ["één", "🐘"], ["twee", "🐱"], ["drie", "🐟"], ["vier", "🚗"], ["vijf", "🍎"],
  ["zes", "🐞"], ["zeven", "⭐"], ["acht", "🎈"], ["negen", "🍓"], ["tien", "🌸"]];
const ZINNEN = {
  goed: "Goed zo!", super: "Super!", knap: "Heel knap!", joepie: "Joepie!", nogeens: "Probeer nog eens!",
  zoek: "Welk prentje hoort bij het woord?", bouw: "Maak het woord!", sticker: "Hoera! Je mag een sticker omdraaien!"
};
for (const g of GROEPEN) g.woorden = g.woorden.map(([prent, woord]) => ({ prent, woord, letters: [...woord], groep: g }));
if (typeof module !== "undefined") module.exports = { GROEPEN, KLANKEN, CIJFERS, ZINNEN };
