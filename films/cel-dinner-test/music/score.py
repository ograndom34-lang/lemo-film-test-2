#!/usr/bin/env python3
# Music & foley for 5s family dinner - 80s Cel Anime style
# City pop / synth funk instrumental

import sys
sys.path.insert(0, '../../core/audio')
import numpy as np
import soundfile as sf
from sampler import Inst as Sampler, credits
from sfx import click, whoosh, thump, ding, compress, limit, add

SR = 48000
DUR = 5.0

def city_pop_groove(sampler, length):
    """80s city pop groove: FM electric piano, slap bass, chorus guitar, gated drums"""
    bpm = 120
    beat = 60 / bpm
    bar = beat * 4
    total_samples = int(length * SR)
    out = np.zeros(total_samples)

    # Chord progression: Fmaj7 - Gm7 - Em7 - Am7 (city pop classic)
    chords = [
        ['F3', 'A3', 'C4', 'E4'],  # Fmaj7
        ['G3', 'Bb3', 'D4', 'F4'], # Gm7
        ['E3', 'G3', 'B3', 'D4'],  # Em7
        ['A3', 'C4', 'E4', 'G4'],  # Am7
    ]

    # FM Electric Piano (bell transient + sustain)
    ep = sampler.get('epiano_fm')
    for bar_idx, chord in enumerate(chords):
        t0 = bar_idx * bar
        for i, note in enumerate(chord):
            # Stagger chord notes slightly
            note_t = t0 + i * 0.03
            if note_t >= length: break
            add(out, ep(note, velocity=0.7), note_t, gain=0.35, pan=(i - 1.5) * 0.15)

    # Slap bass - on beats 1 and 3
    bass = sampler.get('bass_slap')
    bass_notes = ['F2', 'F2', 'G2', 'G2', 'E2', 'E2', 'A2', 'A2']
    for bar_idx in range(4):
        for beat_idx in [0, 2]:  # beats 1 and 3
            t = bar_idx * bar + beat_idx * beat
            if t >= length: break
            note = bass_notes[bar_idx * 2 + beat_idx // 2]
            add(out, bass(note, velocity=0.9), t, gain=0.45, pan=-0.1)

    # Chorus guitar - 16th note chanks on beats 2 and 4
    guitar = sampler.get('guitar_chorus')
    for bar_idx in range(4):
        for beat_idx in [1, 3]:  # beats 2 and 4
            t = bar_idx * bar + beat_idx * beat
            if t >= length: break
            # Quick chord stab
            for note in chords[bar_idx][:3]:
                add(out, guitar(note, velocity=0.5), t, gain=0.15, pan=0.3)

    # Gated reverb drums
    kick = sampler.get('kick_gated')
    snare = sampler.get('snare_gated')
    hihat = sampler.get('hihat_closed')

    for bar_idx in range(4):
        for beat_idx in range(4):
            t = bar_idx * bar + beat_idx * beat
            if t >= length: break
            if beat_idx == 0:
                add(out, kick(), t, gain=0.6, pan=0)
            elif beat_idx == 2:
                add(out, kick(), t, gain=0.4, pan=0)
                add(out, snare(), t, gain=0.5, pan=0)
            # Hi-hat 8th notes
            for eighth in [0, 0.5]:
                et = t + eighth * beat
                if et >= length: break
                add(out, hihat(), et, gain=0.25, pan=0.2)

    # FM bell sparkle on bar transitions
    bell = sampler.get('bell_fm')
    for bar_idx in [1, 2, 3]:
        t = bar_idx * bar
        if t >= length: break
        add(out, bell('C6', velocity=0.6), t, gain=0.2, pan=0.4)
        add(out, bell('E6', velocity=0.5), t + 0.1, gain=0.18, pan=-0.4)

    return out

def foley_layer(length):
    """Kitchen/dining foley: clinks, slurps, chopsticks"""
    total = int(length * SR)
    out = np.zeros(total)

    def add_sfx(sound, t, gain=1.0, pan=0):
        if t >= length: return
        add(out, sound, t, gain=gain, pan=pan)

    # Chopstick clicks
    add_sfx(click(0.02, 2000), 1.2, gain=0.5, pan=-0.3)
    add_sfx(click(0.015, 2200), 1.8, gain=0.4, pan=0.2)
    add_sfx(click(0.02, 1800), 2.4, gain=0.5, pan=-0.2)

    # Bowl clinks
    add_sfx(ding(0.15, 800), 1.25, gain=0.3, pan=-0.4)
    add_sfx(ding(0.12, 900), 1.85, gain=0.25, pan=0.3)
    add_sfx(ding(0.1, 850), 2.45, gain=0.3, pan=-0.3)

    # Slurp
    slurp_noise = np.random.randn(int(0.3 * SR)) * np.exp(-np.linspace(0, 5, int(0.3 * SR)))
    slurp_noise = np.convolve(slurp_noise, np.ones(50)/50, mode='same')  # lowpass
    add_sfx(slurp_noise * 0.1, 2.8, gain=0.4, pan=0)

    # More chopsticks
    add_sfx(click(0.01, 2500), 3.2, gain=0.35, pan=0.1)
    add_sfx(click(0.015, 2100), 3.6, gain=0.3, pan=-0.1)

    # Ambient room tone
    room = np.random.randn(total) * 0.002
    room = np.convolve(room, np.ones(1000)/1000, mode='same')[:total]
    out += room

    return out

def main():
    sampler = Sampler()
    # Fetch needed instruments
    needed = ['epiano_fm', 'bass_slap', 'guitar_chorus', 'kick_gated', 'snare_gated', 'hihat_closed', 'bell_fm']
    sampler.fetch(needed)

    print("Generating music...")
    music = city_pop_groove(sampler, DUR)

    print("Generating foley...")
    foley = foley_layer(DUR)

    # Mix: music at -12dB, foley at -6dB
    mix = music * 0.25 + foley * 0.5

    # Compress and limit
    mix = compress(mix, SR, threshold=-12, ratio=3, attack=0.01, release=0.1)
    mix = limit(mix, SR, ceiling=-1.0)

    # Master bus
    mix = mix * 0.9

    sf.write('mix.wav', mix, SR)
    print(f"Wrote mix.wav ({DUR}s, {SR}Hz)")

    # Credits
    credits(needed)

if __name__ == '__main__':
    main()