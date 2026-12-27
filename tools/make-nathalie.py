#!/usr/bin/env python3
"""Maakt alle geluiden uit docs/words.js met de Vlaamse Piper-stem Nathalie.

  tools/.venv/bin/python tools/make-nathalie.py [doelmap, standaard docs/audio]

Eenmalig nodig: python3 -m venv tools/.venv && tools/.venv/bin/pip install -r tools/requirements.txt
en nl_BE-nathalie-medium.onnx(.json) in tools/stemmen (huggingface.co/rhasspy/piper-voices).
"""
import json, os, subprocess, sys, tempfile, warnings, wave
from concurrent.futures import ThreadPoolExecutor
warnings.simplefilter("ignore")
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOEL = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/docs/audio"
stem = PiperVoice.load(ROOT + "/tools/stemmen/nl_BE-nathalie-medium.onnx")

# Klinkers en plofklanken eindigen op een punt; lange medeklinkers net niet, anders zegt ze "muh" i.p.v. "mmm".
KLANKEN = {
    "a": "ˈɑ.", "e": "ˈɛ.", "i": "ˈɪ.", "o": "ˈɔ.", "u": "ˈɵ.", "b": "bˈə.", "d": "dˈə.", "h": "hˈə.", "j": "jˈə.",
    "k": "ˈɑk.", "p": "pˈə.", "t": "tˈə.", "w": "ʋˈə.", "f": "ffff", "g": "ɣɣɣɣ", "l": "llll", "m": "mmmm",
    "n": "nnnn", "r": "rrrr", "s": "ssss", "v": "vvvv", "z": "zzzz",
    "c": "ˈɑk.", "q": "kʋˈə.", "x": "kssss", "y": "ˈiː.",
}
# Droge plofklank zonder "uh" erachter: laat haar "ak" zeggen en houd enkel wat na de stilte vóór de k komt.
ENKEL_SLOT = {"k", "c"}
js = "const {GROEPEN,KLANKEN,CIJFERS,ZINNEN}=require(process.argv[1]);console.log(JSON.stringify([GROEPEN.flatMap(g=>g.woorden.map(w=>w.woord)),KLANKEN,CIJFERS.map(c=>c[0]),ZINNEN]))"
woorden, klanken, cijfers, zinnen = json.loads(subprocess.check_output(["node", "-e", js, ROOT + "/docs/words.js"]))
ontbreekt = [k for k in klanken if k not in KLANKEN]
if ontbreekt:
    sys.exit("Geen uitspraak voor: " + ", ".join(ontbreekt))


def tekst(t, tempo):
    return np.concatenate([c.audio_float_array for c in stem.synthesize(t, SynthesisConfig(length_scale=tempo))])


def klank(p):
    r = stem.phoneme_ids_to_audio(stem.phonemes_to_ids(list(p)), SynthesisConfig(length_scale=1.6, noise_scale=0.3, noise_w_scale=0.1))
    return r[0] if isinstance(r, tuple) else r


def slot(a):
    a = np.asarray(a, dtype=np.float32).ravel()
    luid = np.flatnonzero(np.abs(a) > 0.012 * np.abs(a).max())
    i = np.argmax(np.diff(luid))  # langste stilte tussen klinker en plof
    return a[luid[i + 1] - 60:]


def schoon(a):
    """Stilte weg, zachte randen, gelijke piek."""
    a = np.asarray(a, dtype=np.float32) / max(np.abs(a).max(), 1e-6)
    luid = np.flatnonzero(np.abs(a) > 0.012)
    a = a[max(luid[0] - 200, 0):luid[-1] + 600].copy()
    n = 300
    a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    return np.concatenate([np.zeros(800), a * 0.8, np.zeros(1800)])


taken = {"w-" + w: tekst(w + ".", 1.25) for w in woorden}
taken.update({"k-" + k: slot(klank(KLANKEN[k])) if k in ENKEL_SLOT else klank(KLANKEN[k]) for k in klanken})
taken.update({f"c-{n}": tekst(c + ".", 1.25) for n, c in enumerate(cijfers)})
taken.update({"z-" + k: tekst(z, 1.1) for k, z in zinnen.items()})
os.makedirs(DOEL, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    def bewaar(item):
        naam, a = item
        with wave.open(f"{tmp}/{naam}.wav", "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(22050)
            f.writeframes((schoon(a) * 32767).astype("<i2").tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", f"{tmp}/{naam}.wav", "-ar", "44100", "-c:a", "aac",
                        "-b:a", "80k", "-movflags", "+faststart", f"{DOEL}/{naam}.m4a"], check=True)
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(bewaar, taken.items()))
print(len(taken), "geluiden in", DOEL)
