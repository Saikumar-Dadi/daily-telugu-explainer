import json
import subprocess

data = json.load(open("today.json", encoding="utf-8"))
tanglish_words = data.get("caption_tanglish", "").split()

try:
    timings = json.load(open("timings.json", encoding="utf-8"))
except Exception:
    timings = []

def get_audio_duration(path="voice.mp3"):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]).decode().strip()
    return float(out)

if not timings and tanglish_words:
    total_dur = get_audio_duration("voice.mp3")
    per_word = total_dur / len(tanglish_words)
    timings = [
        {"start": i * per_word, "duration": per_word}
        for i in range(len(tanglish_words))
    ]

count = min(len(tanglish_words), len(timings))

def fmt_time(seconds):
    hrs = int(seconds // 3600)
    mins = int((seconds % 3600) // 60)
    secs = seconds % 60
    return f"{hrs}:{mins:02d}:{secs:05.2f}"

header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,78,&H00FFFFFF,&H000095FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,6,3,2,60,60,280,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

events = []
chunk_size = 4

for i in range(0, count, chunk_size):
    chunk_indices = range(i, min(i + chunk_size, count))
    for active in chunk_indices:
        start = fmt_time(timings[active]["start"])
        end = fmt_time(timings[active]["start"] + timings[active]["duration"] + 0.05)
        styled_words = []
        for idx in chunk_indices:
            w = tanglish_words[idx]
            if idx == active:
                styled_words.append(r"{\c&H000095FF&}" + w + r"{\c&H00FFFFFF&}")
            else:
                styled_words.append(w)
        events.append(f"Dialogue: 0,{start},{end},Default,,0,0,0,,{' '.join(styled_words)}")

with open("captions.ass", "w", encoding="utf-8") as f:
    f.write(header + "\n".join(events))

print(f"captions.ass generated with {len(events)} events.")
