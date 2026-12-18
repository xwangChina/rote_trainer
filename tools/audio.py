# /// script
# requires-python = ">=3.11"
# dependencies = ["piper-tts==1.9.2", "lameenc==1.9.0", "numpy>=2,<3"]
# ///
"""Render the course into a byte-indexed MP3 pack with normal and slow takes.

Run from the repo root with 'uv run tools/audio.py'. The model is downloaded
once into the build cache. No model or speech service is needed by the app.
"""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
from urllib.request import urlopen

import lameenc
import numpy as np
import onnxruntime
from piper_tts import PiperVoice, SynthesisConfig

MODEL = "es_ES-davefx-medium.onnx"
REVISION = "614fc090ceb399b07c52e6c9e4c8cc6523a44b9f"
SOURCE = f"https://huggingface.co/rhasspy/piper-voices/resolve/{REVISION}/es/es_ES/davefx/medium"
FILES = {
    MODEL: "d2c9224e122321aac3c33343957fff4d0f465226cb74c66b0f520ca3f8c0dd07",
    MODEL + ".json": "7d82d069eccca0f87963bd23c33166fe1ef6d24a6b231543931bfe692397f256",
}


def load_voice(cache: Path) -> PiperVoice:
    cache.mkdir(parents=True, exist_ok=True)
    for name, digest in FILES.items():
        path = cache / name
        if path.exists():
            data = path.read_bytes()
        else:
            with urlopen(f"{SOURCE}/{name}", timeout=90) as response:
                data = response.read()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Unexpected model checksum for {name}")
        if not path.exists():
            path.write_bytes(data)
    onnxruntime.set_seed(42)
    return PiperVoice.load(cache / MODEL)


def course_phrases() -> list[str]:
    source = """
    import {course, tutorial, deckExamples, treeExamples} from './src/course/spanish.ts'
    import {vocabulary, termSpeech} from './src/course/vocabulary.ts'
    import {training} from './src/course/training.ts'
    import {phrase} from './src/course/schema.ts'
    const lines = Object.values(course).flatMap(t => [
      ...t.lessons.flatMap(l => [l.model, ...l.scene, l.build, l.check]),
      ...t.checkpoints.flat(2), ...t.reviews.flat(), ...t.trials.flat()
    ])
    const trainingLines = Object.values(training).flatMap(t => [
      ...t.patterns.flatMap(p => p.examples), ...t.practice.flat()
    ])
    const phrases = [...lines,...deckExamples,...tutorial.map(t=>t.line),...trainingLines].map(phrase)
    phrases.push(...Object.values(vocabulary).flat().flatMap(c=>c.forms.map(termSpeech)))
    for (const speaker of ['Me', 'Nos']) {
      phrases.push(...treeExamples.flat().map(s=>speaker+' '+s))
    }
    console.log(JSON.stringify(phrases))
    """
    raw = subprocess.check_output(
        ["node", "--experimental-strip-types", "--input-type=module", "-e", source]
    )
    return sorted(set(json.loads(raw)))


def render(voice: PiperVoice, phrase: str, length: float) -> bytes:
    config = SynthesisConfig(length_scale=length, volume=0.82)
    chunks = [chunk.audio_int16_bytes for chunk in voice.synthesize(phrase, syn_config=config)]
    rate = voice.config.sample_rate
    pcm = bytes(2 * round(rate * 0.18)).join(chunks)
    samples = np.frombuffer(pcm, dtype=np.int16)
    if len(samples) < 0.3 * rate or np.max(np.abs(samples)) < 1000:
        raise ValueError(f"Missing speech for {phrase!r}")
    return pcm


def encode(pcm: bytes, rate: int) -> bytes:
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_in_sample_rate(rate)
    encoder.set_bit_rate(80)
    encoder.set_quality(2)
    return bytes(encoder.encode(pcm) + encoder.flush())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model-dir", type=Path, default=Path.home() / ".cache/la-ruta/piper")
    parser.add_argument("--reuse", action="store_true", help="Keep existing takes when adding phrases")
    args = parser.parse_args()
    voice = load_voice(args.model_dir)
    phrases = course_phrases()
    pack = bytearray()
    clips = {}
    if args.reuse:
        old = Path("public/spanish.pack").read_bytes()
        index = json.loads(Path("src/course/clips.json").read_text(encoding="utf-8"))
        if hashlib.sha256(old).hexdigest()[:16] != index["version"]:
            raise ValueError("Existing pack and clip index do not match")
        for phrase, (start, middle, end) in index["clips"].items():
            if phrase in phrases:
                offset = len(pack) - start
                clips[phrase] = [start + offset, middle + offset, end + offset]
                pack.extend(old[start:end])
        print(f"Reused {len(clips)} phrases", flush=True)
    for i, phrase in enumerate(phrases, start=1):
        if phrase in clips:
            continue
        normal = render(voice, phrase, 1.06)
        # Render the whole phrase again with longer phonemes. The browser
        # plays both takes at their native speed, avoiding time-stretch artifacts.
        for scale in (1.45, 1.52, 1.6, 1.7, 1.8):
            slow = render(voice, phrase, scale)
            if len(slow) >= 1.15 * len(normal):
                break
        else:
            raise ValueError(f"Slow take too fast for {phrase!r}")
        start = len(pack)
        pack.extend(encode(normal, voice.config.sample_rate))
        middle = len(pack)
        pack.extend(encode(slow, voice.config.sample_rate))
        clips[phrase] = [start, middle, len(pack)]
        if i % 25 == 0:
            print(f"Rendered {i}/{len(phrases)} phrases", flush=True)

    index = {"version": hashlib.sha256(pack).hexdigest()[:16], "clips": clips}
    Path("public/spanish.pack").write_bytes(pack)
    Path("src/course/clips.json").write_text(
        json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    print(f"Encoded {len(clips)} phrases at two speeds ({len(pack):,} bytes)")


if __name__ == "__main__":
    main()
