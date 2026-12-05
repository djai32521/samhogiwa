import asyncio
import json
import os
import sys
import edge_tts

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_PATH = os.path.join(BASE_DIR, "shorts_config.json")
TTS_DIR = os.path.join(BASE_DIR, "tts")


async def synth_one(text: str, out_mp3: str, voice: str, rate: str, pitch: str):
    os.makedirs(os.path.dirname(out_mp3), exist_ok=True)
    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    boundaries = []
    with open(out_mp3, "wb") as f:
        async for chunk in comm.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                f.write(chunk["data"])
            elif ctype in ("WordBoundary", "SentenceBoundary"):
                boundaries.append({
                    "type": ctype,
                    "offset_ms": chunk["offset"] / 10000.0,
                    "duration_ms": chunk["duration"] / 10000.0,
                    "text": chunk["text"],
                })
    meta_path = out_mp3.replace(".mp3", ".json")
    with open(meta_path, "w", encoding="utf-8") as mf:
        json.dump(boundaries, mf, ensure_ascii=False, indent=2)


async def main():
    with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    # Verify available Korean voices
    voices = await edge_tts.list_voices()
    ko_voices = [v["ShortName"] for v in voices if v["Locale"] == "ko-KR"]
    print("Available ko-KR voices:", ko_voices)

    voice = cfg["voice"]["primary"]
    if voice not in ko_voices:
        voice = cfg["voice"]["fallback"] if cfg["voice"]["fallback"] in ko_voices else ko_voices[0]
    rate = cfg["voice"]["rate"]
    pitch = cfg["voice"]["pitch"]
    print(f"Using voice: {voice} (rate={rate}, pitch={pitch})")

    tasks = []
    for ep in cfg["episodes"]:
        ep_dir = os.path.join(TTS_DIR, f"ep{ep['id']}")
        for idx, sc in enumerate(ep["scenes"], start=1):
            out_mp3 = os.path.join(ep_dir, f"scene_{idx:02d}.mp3")
            tasks.append((ep["id"], f"scene_{idx:02d}", sc["narration"], out_mp3))
        outro_mp3 = os.path.join(ep_dir, "outro.mp3")
        tasks.append((ep["id"], "outro", ep["outro_narration"], outro_mp3))

    # Run with mild concurrency to avoid throttling
    sem = asyncio.Semaphore(4)

    async def run_item(ep_id, label, text, out_mp3):
        async with sem:
            await synth_one(text, out_mp3, voice, rate, pitch)
            size = os.path.getsize(out_mp3)
            print(f"[OK] EP.{ep_id} {label} ({size:,} bytes)")

    await asyncio.gather(*(run_item(*t) for t in tasks))
    print(f"All {len(tasks)} TTS clips generated successfully.")


if __name__ == "__main__":
    asyncio.run(main())
