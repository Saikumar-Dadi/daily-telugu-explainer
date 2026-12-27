import json
import os
from google import genai

client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

used_file = "used_topics.json"
used = json.load(open(used_file, encoding="utf-8")) if os.path.exists(used_file) else []

prompt = f"""
Create a NEW 55-second DIY science explainer Short in Telugu.
Do NOT repeat any of these used topics: {used}

Return ONLY valid JSON with these exact keys:
- "topic": short English title
- "script_te": engaging 110-130 word Telugu narration (no emojis, no hashtags)
- "caption_tanglish": exact same narration written in Romanized Telugu (Tanglish)
- "ray_color": hex color for the glowing light/energy beam (e.g. "#FFD60A")
- "prop_type": one of ["bottle_lens", "balloon_hovercraft", "lemon_battery", "prism_light", "magnet_compass"]
"""

response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=prompt,
)

raw = response.text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
data = json.loads(raw)

with open("today.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

used.append(data["topic"])
with open(used_file, "w", encoding="utf-8") as f:
    json.dump(used, f, ensure_ascii=False, indent=2)

print("Generated today's topic:", data["topic"])
