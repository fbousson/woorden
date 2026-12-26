// Woorden: [prentje, klanken]. Klanken gescheiden door spaties; "d:t" = je ziet d, je hoort t.
// Nieuw woord of nieuwe klank? Voeg toe en draai: tools/.venv/bin/python tools/make-nathalie.py
// (Een nieuwe klank ook toevoegen aan KLANKEN in dat script.) Verhoog daarna ?v= in index.html en app.js.
const GROEPEN = [
  { naam: "Dieren", icoon: "🐶", kleur: "#ff8a5c", woorden: [
    ["🐱", "k a t"], ["🐶", "h o n d:t"], ["🐟", "v i s"], ["🐔", "k i p"], ["🐮", "k oe"], ["🐭", "m ui s"],
    ["🐻", "b ee r"], ["🐵", "aa p"], ["🦉", "ui l"], ["🐝", "b ij"], ["🦊", "v o s"], ["🐓", "h aa n"],
    ["🐜", "m ie r"], ["🦈", "h aai"], ["🦁", "l eeuw"], ["🐐", "g ei t"], ["🐑", "sch aa p"], ["🐴", "p aa r d:t"],
    ["🦆", "ee n d:t"], ["🐌", "s l a k"], ["🐍", "s l a ng"], ["🕷️", "s p i n"], ["🐺", "w o l f"], ["🦢", "z w aa n"],
    ["🐷", "v a r k e:ə n"], ["🐯", "t ij g e:ə r"] ] },
  { naam: "Eten", icoon: "🍎", kleur: "#f2577d", woorden: [
    ["🥚", "ei"], ["🧅", "ui"], ["🍦", "ij s"], ["🧀", "k aa s"], ["🍐", "p ee r"], ["🥣", "s oe p"], ["🍪", "k oe k"],
    ["🥜", "n oo t"], ["🍞", "b r oo d:t"], ["🎂", "t aa r t"], ["🥛", "m e l k"], ["🍒", "k e r s"], ["🍚", "r ij s t"],
    ["🍎", "a pp e:ə l"], ["🍌", "b a:aa n aa n"], ["🥕", "w o r t e:ə l"], ["🍓", "aa r d:t b ei"] ] },
  { naam: "Buiten", icoon: "🌳", kleur: "#35b56a", woorden: [
    ["🌙", "m aa n"], ["☀️", "z o n"], ["🌳", "b oo m"], ["🌹", "r oo s"], ["🔥", "v uu r"], ["🧱", "m uu r"],
    ["⭐", "s t e r"], ["☁️", "w o l k"], ["❄️", "s n eeuw"], ["🍁", "b l a d:t"], ["⛰️", "b e r g"], ["⛺", "t e n t"],
    ["🌧️", "r e:ee g e:ə n"] ] },
  { naam: "Thuis", icoon: "🏠", kleur: "#4a8df0", woorden: [
    ["🏠", "h ui s"], ["🚪", "d eu r"], ["🛏️", "b e d:t"], ["📖", "b oe k"], ["🧦", "s o k"], ["🧥", "j a s"],
    ["🧢", "p e t"], ["🎒", "t a s"], ["🛁", "b a d:t"], ["🧼", "z ee p"], ["🎩", "h oe d:t"], ["👟", "sch oe n"],
    ["🪑", "s t oe l"], ["👖", "b r oe k"], ["👓", "b r i l"], ["💡", "l a m p"], ["⏰", "k l o k"],
    ["🔑", "s l eu t e:ə l"], ["🥄", "l e:ee p e:ə l"] ] },
  { naam: "Mijn lijf", icoon: "✋", kleur: "#f0a020", woorden: [
    ["👁️", "oo g"], ["👂", "oo r"], ["👃", "n eu s"], ["🦶", "v oe t"], ["🦵", "b ee n"], ["👄", "m o n d:t"],
    ["✋", "h a n d:t"], ["🦷", "t a n d:t"] ] },
  { naam: "Spelen", icoon: "⚽", kleur: "#9a62e0", woorden: [
    ["⚽", "b a l"], ["🚲", "f ie t s"], ["🚌", "b u s"], ["⛵", "b oo t"], ["🚂", "t r ei n"], ["🥁", "t r o m"],
    ["👑", "k r oo n"], ["👻", "s p oo k"], ["🧙‍♀️", "h e k s"], ["🐉", "d r aa k"], ["🚗", "au t o:oo"],
    ["🚀", "r a k e t"], ["🤖", "r o:oo b o t"], ["🎈", "b a ll o n"] ] }
];
// Alle klanken met een eigen geluid (uitspraak: tools/make-nathalie.py).
const KLANKEN = ("a e i o u aa ee oo uu oe ie eu ui ij ei au aai eeuw ə " +
  "b d f g h j k l m n p r s t v w z sch ng").split(" ");
const ZINNEN = {
  goed: "Goed zo!", super: "Super!", knap: "Heel knap!", joepie: "Joepie!", nogeens: "Probeer nog eens!",
  zoek: "Welk prentje hoort bij het woord?", bouw: "Maak het woord!", sticker: "Hoera! Je krijgt een sticker!"
};
for (const g of GROEPEN) g.woorden = g.woorden.map(([prent, s]) => {
  const delen = s.split(" ").map(d => { const [t, k] = d.split(":"); return { t, k: k || (t.length === 2 && t[0] === t[1] && !KLANKEN.includes(t) ? t[0] : t) }; });
  return { prent, delen, woord: delen.map(d => d.t).join(""), groep: g };
});
if (typeof module !== "undefined") module.exports = { GROEPEN, KLANKEN, ZINNEN };
