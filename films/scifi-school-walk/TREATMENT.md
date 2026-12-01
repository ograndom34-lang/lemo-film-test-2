# Treatment: Boy Walking to School (5s, scifi-toon)

## Topic
A 5-second sci-fi sitcom toon short: a boy walks to school with his backpack. Mundane goal (get to class) with absurdly large sci-fi means (portal gun, jetpack, or reality-warping shortcuts). Two-hander: the boy (deadpan) and his sidekick AI companion (nervous).

## Structure: One World + Quick Portal Gag

**Shot 1 — Walk Cycle (0.0–3.0s)**
- Medium two-shot: boy walking left-to-right, AI orb floating beside him
- Boiling outlines, breathing squash (12fps)
- Deadpan expression, AI panicking about "optimal route"
- Background: flat colour bands sky, repeating sidewalk tiles

**Shot 2 — Portal Shortcut (3.0–4.0s)**
- Boy pulls out portal device (lumpy oval, glowing rim)
- Portal opens with overshoot, green wash over scene
- They step through → instant warp

**Shot 3 — School Entrance (4.0–5.0s)**
- Same framing, new world palette (suspiciously normal beige/brown)
- Boy: "We're late." AI: "Technically early in this timeline."
- Freeze on deadpan stare → end card

## Timing (5s @ 24fps = 120 frames)
| Shot | Time | Frames | Notes |
|------|------|--------|-------|
| 1 Walk | 0.0–3.0 | 72 | Walk cycle on twos, boil on 3 drawings |
| 2 Portal | 3.0–4.0 | 24 | Portal open (12% overshoot), step through |
| 3 School | 4.0–5.0 | 24 | Palette swap, dialogue, freeze |

## Characters

**Boy (protagonist, accent: cyan)**
- Silhouette: backpack, messy hair, one absurd costume element (e.g., mismatched socks)
- Deadpan: heavy lids, tiny pupils, flat mouth line
- Voice: low, flat, slow (Kokoro `am_onyx`)

**AI Orb (sidekick, accent: magenta)**
- Floating sphere with face (big eyes, no mouth, expressive via eye squash)
- Nervous, fast, interruptions
- Voice: higher, faster (Kokoro `am_eric`)

## World Palettes

**World 1 (Street):**
- Sky: sage green `#a7c3b1`
- Ground: olive `#7a8b5c`
- Accent: orange `#ff8a3c` (traffic light, signs)

**World 2 (School - "Suspiciously Normal"):**
- Sky: beige `#f1e3c6`
- Ground: brown `#c4a882`
- Accent: muted brown `#8b7355`
- Joke: looks normal but AI detects "temporal anomaly"

## Portal Device
- Vertical oval, x-scale 0.74
- Lumpy goo rim: `#3fd93a` with 7px outline
- 5 spiral arms alternating `#b8ff5a`/`#21b33c` rotating on ones
- Pale core `#ffffff`, orbiting sparks, drips off bottom
- Opens with ~12% overshoot, back-ease 0.32s
- Flat green wash `#3fd93a33` over scene while open

## Sound
- **Music**: 120 BPM, theremin lead (sine + harmonics, portamento 70ms, spring reverb), analog bass, square-wave arpeggio, retro drum machine. D minor chromatic descent.
- **World 1 cue**: Surf guitar (boy's theme)
- **Portal**: Sub boom + down-swept noise + rising swirl
- **World 2 cue**: Elevator bossa (Karplus-Strong nylon guitar)
- **Foley**: Portal hum/close, swirl whoosh, pop/boing on step-through, blink "blip"
- **Voices**: Boy = `am_onyx` (speed 0.85, saturation + 180Hz bump), AI = `am_eric` (speed 1.15, presence boost)
- **Dialogue**:
  - AI (0.5s): "Recalculating. Optimal route: 4.2 light-years."
  - Boy (2.0s): "Just walk."
  - AI (3.2s): "Portal engaged. Timeline shift: 99.7%."
  - Boy (4.5s): "We're late."
  - AI (4.7s): "Technically early in this timeline."
- **Silence**: Hard-cut music on portal reveal insert, 0.5s cold pause after "late"

## Visual Style (per STYLE.md)
- **Lines**: `#1b1422`, 7px constant screen-space weight, boiling (3 drawings at 12fps, ~1.7px amplitude)
- **Fills**: Flat, hard-edged shadows clipped inside, 1-2 flat glow rings
- **Faces**: Big white eyes touching in 3/4, 4-5px pupils, heavy lids, parametric mouths (open, width, curl, skew)
- **Boil**: Everything boils - characters, backgrounds, held poses
- **Squash**: ±1% breathing, 22% decaying cosine on landings

## Camera Grammar
- Shot 1: Medium two-shot (relationship)
- Shot 2: Rush zoom into portal → swirl wipe (leaving world)
- Shot 3: Same framing repeated (only world changes)

## Subtitles
- Baloo 2 ExtraBold ~50px, white with 11px black outline
- Speaker pill in character colour (boiling outline) on left
- Hold ≥ max(1.8s, speech+0.6s) for narration; rapid dialogue: max(audio+0.35s, 0.9s+chars/17)

## Title/End Card
- Title: "Walk to School" - chunky block letters (Bungee), cream with magenta offset shadow, cyan orbit ring with backpack flying around
- End card: Dark purple, slow dimmed portal, title, "Sci-Fi Sitcom Toon"