"""Reads the script aloud with ElevenLabs and lays every line on the film's timeline.

    ELEVENLABS_API_KEY=... python3 voice.py ../out/voice.wav [--narrator NAME_OR_ID] [--other NAME_OR_ID] [--model ID] [--levels] [--list]

Lines are kept in out/voice/, so only new or changed lines use up credits (the whole script is about 1,000 characters).
--levels also writes src/voice.json: the 91 then hops with the real voice, but the talking scenes have to be rendered again.
"""
import hashlib, json, os, subprocess, sys, urllib.error, urllib.request
from pathlib import Path
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent; C = json.loads((HERE / "cues.json").read_text()); LINES, END, SR = C["SCRIPT"], C["T"]["end"], 48000
flag = lambda n, d=None: sys.argv[sys.argv.index(f"--{n}") + 1] if f"--{n}" in sys.argv else d
HOST = os.environ.get("ELEVENLABS_HOST", "https://api.elevenlabs.io"); MODEL = flag("model", "eleven_multilingual_v2"); KEEP = HERE.parent / "out" / "voice"; KEEP.mkdir(parents=True, exist_ok=True)

def ask(path, body=None):
    # In a Claude Code cloud environment the key is saved on the environment and the proxy fills in the header.
    q = urllib.request.Request(HOST + path, None if body is None else json.dumps(body).encode(), {"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "set-by-proxy"), "Content-Type": "application/json", "User-Agent": "film-voice/1.0"})
    try:
        with urllib.request.urlopen(q, timeout=90) as r: return r.read()
    except urllib.error.HTTPError as e: sys.exit(f"ElevenLabs answered {e.code} for {path.split('?')[0]}: {e.read().decode(errors='replace')[:400]}")

VOICES = json.loads(ask("/v1/voices"))["voices"]
def pick(wanted, prefer, but=None):
    for v in VOICES:
        if wanted and wanted.lower() in (v["voice_id"].lower(), v["name"].lower(), v["name"].split(" - ")[0].lower()): return v
    if wanted: sys.exit(f"No voice called {wanted}. There are: " + ", ".join(v["name"] for v in VOICES))
    score = lambda v: sum(w in json.dumps([v.get("name"), v.get("labels"), v.get("description")]).lower().replace("female", "woman") for w in prefer); return max([v for v in VOICES if v is not but] or VOICES, key=score)
if "--list" in sys.argv:
    for v in VOICES: print(v["voice_id"], v["name"], json.dumps(v.get("labels") or {}))
    sys.exit()
NARRATOR = pick(flag("narrator"), ("young", "warm", "bright", "playful", "conversational", "woman", "narrat")); OTHER = pick(flag("other"), ("young", "male", "cute", "childish", "conversational"), NARRATOR)
print("narrator:", NARRATOR["name"], "| the 88:", OTHER["name"], "| model:", MODEL)

def decode(f, tempo=1.0):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), *(["-af", f"atempo={tempo:.4f}"] if abs(tempo - 1) > 0.004 else []), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def trim(x):
    """Cuts the silence before the first and after the last sound."""
    k = SR // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, "same")); on = np.flatnonzero(e > max(1e-3, e.max() * 0.03)) if len(x) else []
    if len(on) == 0: sys.exit("ElevenLabs sent an empty recording")
    a, b = max(0, on[0] - SR // 50), min(len(x), on[-1] + SR // 12); y = x[a:b].copy(); n = min(240, len(y) // 2); y[:n] *= np.linspace(0, 1, n); m = min(2400, len(y) // 2); y[-m:] *= np.linspace(1, 0, m) ** 1.5; return y
def record(i, speed):
    l = LINES[i]; v = OTHER if l.get("who") == "other" else NARRATOR; near = [LINES[j].get("say", LINES[j]["text"]) for j in (i - 1, i + 1) if 0 <= j < len(LINES)]
    body = {"text": l.get("say") or l["text"], "model_id": MODEL, "seed": 91, "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.3, "use_speaker_boost": True, "speed": round(speed, 2)}}
    if "v3" not in MODEL and l.get("who") != "other": body |= ({"previous_text": near[0]} if i else {}) | ({"next_text": near[-1]} if i + 1 < len(LINES) else {})
    f = KEEP / f"{i:02d}-{hashlib.sha1(json.dumps([v['voice_id'], body], sort_keys=True).encode()).hexdigest()[:12]}.mp3"
    if not f.exists(): f.write_bytes(ask(f"/v1/text-to-speech/{v['voice_id']}?output_format=mp3_44100_128", body))
    return f

track = np.zeros(int((END + 0.5) * SR)); worst = 0
for i, l in enumerate(LINES):
    room = (LINES[i + 1]["at"] if i + 1 < len(LINES) else END) - l["at"] - 0.12; most = min(room, l["dur"] * 1.12 + 0.1); f = record(i, 1.0); x = trim(decode(f)); natural = len(x) / SR
    if natural > most * 1.04: f = record(i, min(1.2, natural / most)); x = trim(decode(f))
    if len(x) / SR > most: x = trim(decode(f, min(1.15, len(x) / SR / (most - 0.02))))
    x *= 10 ** (-20 / 20) / (np.sqrt((x ** 2).mean()) + 1e-9); a = int(l["at"] * SR); k = min(len(x), len(track) - a); track[a:a + k] += x[:k]; over = len(x) / SR - room; worst = max(worst, over)
    print(f"{l['at']:6.1f}  {natural:4.2f} s read, {len(x) / SR:4.2f} s used of {l['dur']:4.2f} typed / {room:5.2f} free{'  RUNS INTO THE NEXT LINE' if over > 0.06 else ''}  {l['text']}")
out = Path(next((a for a in sys.argv[1:] if a.endswith(".wav")), HERE.parent / "out" / "voice.wav")); track *= min(1, 0.89 / np.abs(track).max()); sf.write(out, track[: int(END * SR)], SR, subtype="PCM_24"); print(out, "ok" if worst <= 0.06 else f"one line is {worst:.2f} s too long: use a faster voice or a shorter line")
if "--levels" in sys.argv:
    k = SR // 60; e = np.sqrt((track[: len(track) // k * k].reshape(-1, k) ** 2).mean(1)); e = np.convolve(e, np.hanning(9) / np.hanning(9).sum(), "same"); (HERE.parent / "src" / "voice.json").write_text(json.dumps({"rate": 60, "level": [round(float(v), 3) for v in np.clip(e / np.percentile(e[e > 1e-4], 95), 0, 1)]}))
