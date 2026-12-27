import asyncio
import json
import edge_tts

data = json.load(open("today.json", encoding="utf-8"))
VOICE = "te-IN-MohanNeural"  # Female voice kavali ante: te-IN-ShrutiNeural

async def main():
    comm = edge_tts.Communicate(data["script_te"], VOICE, rate="+8%")
    timings = []
    with open("voice.mp3", "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                timings.append({
                    "word": chunk["text"],
                    "start": chunk["offset"] / 10_000_000,
                    "duration": chunk["duration"] / 10_000_000
                })
    with open("timings.json", "w", encoding="utf-8") as f:
        json.dump(timings, f, ensure_ascii=False, indent=2)

asyncio.run(main())
