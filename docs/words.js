// Woorden: [prentje, woord]. Elke letter staat apart en heeft zijn eigen klank.
// Kies dus enkel woorden die klinken zoals je ze schrijft: wel "kat", niet "maan" (aa), "schaap" (sch) of "bed" (klinkt als "bet").
// Nieuw woord? Draai daarna tools/.venv/bin/python tools/make-nathalie.py en verhoog ?v= in index.html en app.js.
const GROEPEN = [
  { naam: "Dieren", icoon: "🐶", kleur: "#ff8a5c", woorden: [
    ["🐱", "kat"], ["🐟", "vis"], ["🐔", "kip"], ["🦊", "vos"], ["🐀", "rat"], ["🦟", "mug"]] },
  { naam: "Thuis", icoon: "🏠", kleur: "#4a8df0", woorden: [
    ["🍳", "pan"], ["🥣", "kom"], ["🔪", "mes"], ["🖊️", "pen"], ["🔔", "bel"], ["🧶", "wol"]] },
  { naam: "Kleren", icoon: "🧦", kleur: "#f2577d", woorden: [
    ["🧦", "sok"], ["🧥", "jas"], ["🧢", "pet"], ["🎒", "tas"]] },
  { naam: "Buiten", icoon: "🌳", kleur: "#35b56a", woorden: [
    ["☀️", "zon"], ["🚌", "bus"], ["🛖", "hut"], ["🕳️", "gat"], ["🦴", "bot"]] },
  { naam: "Spelen", icoon: "⚽", kleur: "#9a62e0", woorden: [
    ["⚽", "bal"], ["🪆", "pop"], ["👨", "man"], ["👨‍🍳", "kok"]] }
];
// Het hele alfabet, elke letter met een eigen geluid (uitspraak: tools/make-nathalie.py).
const KLANKEN = [..."abcdefghijklmnopqrstuvwxyz"];
const ZINNEN = {
  goed: "Goed zo!", super: "Super!", knap: "Heel knap!", joepie: "Joepie!", nogeens: "Probeer nog eens!",
  zoek: "Welk prentje hoort bij het woord?", bouw: "Maak het woord!", sticker: "Hoera! Je krijgt een sticker!"
};
for (const g of GROEPEN) g.woorden = g.woorden.map(([prent, woord]) => ({ prent, woord, letters: [...woord], groep: g }));
if (typeof module !== "undefined") module.exports = { GROEPEN, KLANKEN, ZINNEN };
