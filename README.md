# Mijn eerste woordjes lezen

Leesspel voor kinderen die leren lezen: 62 woordjes van drie en vier letters met prentjes, voorgelezen in het Nederlands.
Tik op een letter om de klank te horen, leer de cijfers van 0 tot 10, zoek het juiste prentje, maak zelf het woord en verdien stickers.

Het spel bestaat uit gewone bestanden in `docs/`. Er is geen server of database nodig. Sterren en stickers
worden enkel in de browser op het toestel bewaard.

## Hosten

**GitHub Pages:** push naar GitHub, ga naar *Settings → Pages*, kies *Deploy from a branch*, branch `main`,
map `/docs`, en klik *Save*. Het spel staat dan op `https://<gebruiker>.github.io/<repository>/`.

**Eigen server:** `docker compose up -d` en open http://127.0.0.1:8097.

## Woorden toevoegen

1. Voeg het woord toe in `docs/words.js`. Elke letter staat apart, dus kies woorden die klinken zoals je ze schrijft
   (wel *kat*, niet *maan* of *schaap*).
2. Maak de geluiden opnieuw: `tools/.venv/bin/python tools/make-nathalie.py` (vraagt ook `node` en `ffmpeg`).
3. Verhoog de `?v=`-nummers in `docs/index.html` en `docs/app.js`, zodat browsers de nieuwe versie ophalen.

Eerste keer: maak de Python-omgeving en download de stem.

```bash
python3 -m venv tools/.venv && tools/.venv/bin/pip install -r tools/requirements.txt
```

```bash
mkdir -p tools/stemmen && cd tools/stemmen && curl -fLO https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_BE/nathalie/medium/nl_BE-nathalie-medium.onnx -fLO https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_BE/nathalie/medium/nl_BE-nathalie-medium.onnx.json
```

## Stem

De geluiden zijn gemaakt met [Piper](https://github.com/OHF-Voice/piper1-gpl) en de Vlaamse stem *Nathalie*
(dataset onder CC0).
