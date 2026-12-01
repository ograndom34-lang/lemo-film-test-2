# Treatment: Family Dinner (5s, cel-anime-80s)

## Topic
A 5-second slice-of-life cel anime short: a family dinner where a young boy eats rice with chopsticks. Warm 80s OVA atmosphere, city-pop score.

## Structure: Three-Shot Slice of Life

**Shot 1 — Establish (0.0–1.5s, 1.5s)**
- Multiplane crane down: night city windows → warm dining room
- Table set with three bowls, side dishes, steam rising
- Family at table (father left, mother center, boy right) — held drawing, only steam cycles

**Shot 2 — Close-up: Boy Eating (1.5–4.0s, 2.5s) ★ KEY SHOT**
- Extreme close-up on boy's face (3/4 view, head80 'q' view)
- Chopsticks pick up rice from bowl → travel to mouth → chew → swallow
- Timing on twos (12fps): 
  - 1.5–2.0s: chopsticks enter frame, pick rice (held drawing + 2 key frames)
  - 2.0–2.8s: rice travels to mouth, mouth opens (lip flap 3 shapes at 8fps), chews
  - 2.8–3.5s: swallow, satisfied expression (smileopen), blink (one 8fps closed frame)
  - 3.5–4.0s: hold peak — slow pan across painted still, only steam cycles
- Voice: "It looks delicious!" at ~2.0s (boy)

**Shot 3 — Family Wide (4.0–5.0s, 1.0s)**
- Locked two-shot with lip flaps (conversation grammar)
- Mother: "Eat up, everyone." at ~3.5s (overlap from shot 2)
- Father neutral, mother smiling, boy happy
- Lantern light sweep across frame (light-band move)
- Freeze on laugh → "ご馳走様でした" end card

## Timing Summary (5s @ 24fps = 120 frames)
| Shot | Time | Frames | Notes |
|------|------|--------|-------|
| 1 Establish | 0.0–1.5 | 36 | Crane down, steam cycles |
| 2 Close-up Boy | 1.5–4.0 | 60 | Eating animation (12fps character), voice at 2.0s |
| 3 Family Wide | 4.0–5.0 | 24 | Dialogue, light sweep, freeze |

## Characters (all using head80, same model sheet)

**Boy (protagonist, accent: cyan)**
- Hair: dark purple, bowl cut with uneven locks
- Skin: night set (cool neutral)
- Eyes: cyan accent, almond, thick upper lash flick
- Expression cycle: neutral → focused (pick) → open mouth (chew) → smileopen (satisfied)
- Blink: one 8fps closed frame at ~3.3s

**Mother**
- Hair: brown, long tied back
- Eyes: green
- Expression: gentle smile throughout

**Father**
- Hair: black, short neat
- Eyes: blue
- Expression: neutral, slight nod

## Camera & Motion
- Shot 1: Crane down (camera on ones, 24fps), steam on twos
- Shot 2: Held bust with light bands (light-band sweep native move); character on twos (12fps); chopsticks & rice on ones (24fps) for precise action
- Shot 3: Locked two-shot, light-band sweep on held cels

## Colour Models
- Night dining room (indigo/violet base, window gold bokeh, amber lantern glow)
- Warm interior (amber/orange, saturated cel colours)
- Boy's accent: cyan (eyes, highlight) — pops in every lighting set

## Sound
- **Music**: City-pop groove (120 BPM) — FM e.piano, slap bass, chorus guitar, gated drums, FM bell sparkle
- **Foley**: Chopstick clicks (3), bowl clinks (3), slurp (1), more chopsticks (2), ambient room tone
- **Voice**: Kokoro TTS (am_michael for narrator, af_bella for boy/mother)
  - N (0.5s): "Dinner is ready."
  - B (2.0s): "It looks delicious!"
  - M (3.5s): "Eat up, everyone."
- **Mix**: Voices ~10dB over ducked music, two-pass loudnorm to −14 LUFS

## Titles / Subtitles
- Subtitles inside CRT pass: Barlow Semi Condensed 600, cream-yellow, dark outline, 96px from bottom
- End card: "Family Dinner" (chrome gradient), "ご馳走様でした" (Dela Gothic One)

## Post-Processing (post.js)
- Bloom (threshold 0.9, red-orange halation)
- Chroma bleed (sharp luma, blurred chroma shifted 2px right)
- Scanlines (3px, gap shrinks on brights)
- RGB grille, phosphor glow, corner vignette
- Power-on (0.02s), tracking noise (optional)
- Noise in shader only, CRF 23, two-pass loudnorm linear

## Self-Check List
- [ ] Model sheet renders correctly (head80, 3 views × expressions)
- [ ] Character on twos, camera on ones
- [ ] Chopsticks + rice visible in close-up, travel to mouth
- [ ] Lip flaps 3–4 shapes at 8fps ending on held expression
- [ ] Blink = one 8fps closed frame
- [ ] Steam cycles throughout
- [ ] Light-band sweep on shot 3
- [ ] Subtitles hold ≥ max(1.8s, speech+0.6s)
- [ ] CRT pass applied, no digital dissolves
- [ ] Final MP4: 5.00s, 1920×1080, 24fps, H.264/AAC