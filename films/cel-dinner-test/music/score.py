#!/usr/bin/env python3
# Simple synthesized music for 5s test film - no external sampler needed
# Generates basic city pop style groove with numpy

import sys
import os
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'core', 'audio'))
from sfx import click, whoosh, thump, ding, compress, limit, add

SR = 48000
DUR = 5.0

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)

def osc(freq, length, wave='sine', fm=None):
    """Simple oscillator"""
    t = np.arange(int(length * SR)) / SR
    if wave == 'sine':
        y = np.sin(2 * np.pi * freq * t)
    elif wave == 'square':
        y = np.sign(np.sin(2 * np.pi * freq * t))
    elif wave == 'saw':
        y = 2 * (freq * t - np.floor(0.5 + freq * t))
    else:
        y = np.sin(2 * np.pi * freq * t)
    if fm:
        y = np.sin(2 * np.pi * freq * t + fm * np.sin(2 * np.pi * fm[1] * t))
    return y

def adsr(length, attack=0.01, decay=0.1, sustain=0.7, release=0.2):
    """ADSR envelope"""
    n = int(length * SR)
    a = int(attack * SR)
    d = int(decay * SR)
    r = int(release * SR)
    s = n - a - d - r
    if s < 0: s = 0
    env = np.zeros(n)
    if a > 0: env[:a] = np.linspace(0, 1, a)
    if d > 0: env[a:a+d] = np.linspace(1, sustain, d)
    if s > 0: env[a+d:a+d+s] = sustain
    if r > 0: env[-r:] = np.linspace(sustain, 0, r)
    return env

def fm_epiano(freq, length, velocity=0.7):
    """FM electric piano-ish sound"""
    carrier = osc(freq, length, 'sine')
    modulator = osc(freq * 2, length, 'sine')
    fm_index = 3 * velocity
    y = np.sin(2 * np.pi * freq * np.arange(int(length * SR)) / SR + fm_index * np.sin(2 * np.pi * freq * 2 * np.arange(int(length * SR)) / SR))
    env = adsr(length, attack=0.005, decay=0.3, sustain=0.3, release=0.5)
    return y * env * velocity

def fm_bass(freq, length, velocity=0.9):
    """FM bass sound"""
    t = np.arange(int(length * SR)) / SR
    y = np.sin(2 * np.pi * freq * t)
    # Add some harmonics for richness
    y += 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    y += 0.1 * np.sin(2 * np.pi * freq * 3 * t)
    env = adsr(length, attack=0.001, decay=0.1, sustain=0.6, release=0.3)
    return y * env * velocity

def synth_guitar(freq, length, velocity=0.5):
    """Chorus guitar sound"""
    t = np.arange(int(length * SR)) / SR
    y = 0.5 * np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t) + 0.1 * np.sin(2 * np.pi * freq * 3 * t)
    # Add chorus effect
    chorus = 0.1 * np.sin(2 * np.pi * 2 * t)  # 2Hz chorus
    y = y * (1 + chorus)
    env = adsr(length, attack=0.005, decay=0.05, sustain=0.1, release=0.2)
    return y * env * velocity

def drum_kick(length, velocity=0.6):
    """Kick drum"""
    t = np.arange(int(length * SR)) / SR
    freq = 60 * np.exp(-t * 30)  # Pitch drop
    y = np.sin(2 * np.pi * freq * t)
    env = np.exp(-t * 20)
    return y * env * velocity

def drum_snare(length, velocity=0.5):
    """Snare drum"""
    t = np.arange(int(length * SR)) / SR
    y = np.sin(2 * np.pi * 180 * t) + 0.5 * np.random.randn(len(t))
    env = np.exp(-t * 50)
    return y * env * velocity

def drum_hihat(length, velocity=0.25):
    """Hi-hat"""
    t = np.arange(int(length * SR)) / SR
    y = np.random.randn(len(t))
    y = y * np.exp(-t * 200)
    return y * velocity

def main():
    bpm = 120
    beat = 60 / bpm
    bar = beat * 4
    total_samples = int(DUR * SR)
    out = np.zeros((total_samples, 2))  # stereo

    # Chord progression: Fmaj7 - Gm7 - Em7 - Am7
    chords = [
        ['F3', 'A3', 'C4', 'E4'],  # Fmaj7
        ['G3', 'Bb3', 'D4', 'F4'], # Gm7
        ['E3', 'G3', 'B3', 'D4'],  # Em7
        ['A3', 'C4', 'E4', 'G4'],  # Am7
    ]

    def note_to_freq(note):
        """Convert note name like 'C4' to frequency"""
        note_map = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
        note_name = note[:-1]
        octave = int(note[-1])
        return 440.0 * 2 ** ((note_map[note_name] + (octave - 4) * 12 - 9) / 12)

    # FM Electric Piano
    for bar_idx, chord in enumerate(chords):
        t0 = bar_idx * bar
        for i, note in enumerate(chord):
            note_t = t0 + i * 0.03
            if note_t >= DUR: break
            freq = note_to_freq(note)
            add(out[:, 0], fm_epiano(note_to_freq(note), bar * 0.9, velocity=0.7), note_t, gain=0.35, pan=(i - 1.5) * 0.15)
            add(out[:, 1], fm_epiano(note_to_freq(note), bar * 0.9, velocity=0.7), note_t, gain=0.35, pan=(i - 1.5) * 0.15)

    # Slap bass - on beats 1 and 3
    bass_notes = ['F2', 'F2', 'G2', 'G2', 'E2', 'E2', 'A2', 'A2']
    for bar_idx in range(4):
        for beat_idx in [0, 2]:
            t = bar_idx * bar + beat_idx * beat
            if t >= DUR: break
            note = bass_notes[bar_idx * 2 + beat_idx // 2]
            add(out[:, 0], fm_bass(note_to_freq(note), beat * 0.8, velocity=0.9), t, gain=0.45, pan=-0.1)
            add(out[:, 1], fm_bass(note_to_freq(note), beat * 0.8, velocity=0.9), t, gain=0.45, pan=-0.1)

    # Chorus guitar - 16th note chanks on beats 2 and 4
    for bar_idx in range(4):
        for beat_idx in [1, 3]:
            t = bar_idx * bar + beat_idx * beat
            if t >= DUR: break
            for note in chords[bar_idx][:3]:
                add(out[:, 0], synth_guitar(note_to_freq(note), beat * 0.5, velocity=0.5), t, gain=0.15, pan=0.3)
                add(out[:, 1], synth_guitar(note_to_freq(note), beat * 0.5, velocity=0.5), t, gain=0.15, pan=0.3)

    # Drums
    for bar_idx in range(4):
        for beat_idx in range(4):
            t = bar_idx * bar + beat_idx * beat
            if t >= DUR: break
            if beat_idx == 0:
                add(out[:, 0], drum_kick(beat * 0.5, velocity=0.6), t, gain=0.6, pan=0)
                add(out[:, 1], drum_kick(beat * 0.5, velocity=0.6), t, gain=0.6, pan=0)
            elif beat_idx == 2:
                add(out[:, 0], drum_kick(beat * 0.5, velocity=0.4), t, gain=0.4, pan=0)
                add(out[:, 1], drum_kick(beat * 0.5, velocity=0.4), t, gain=0.4, pan=0)
                add(out[:, 0], drum_snare(beat * 0.3, velocity=0.5), t, gain=0.5, pan=0)
                add(out[:, 1], drum_snare(beat * 0.3, velocity=0.5), t, gain=0.5, pan=0)
            # Hi-hat 8th notes
            for eighth in [0, 0.5]:
                et = t + eighth * beat
                if et >= DUR: break
                add(out[:, 0], drum_hihat(beat * 0.2, velocity=0.25), et, gain=0.25, pan=0.2)
                add(out[:, 1], drum_hihat(beat * 0.2, velocity=0.25), et, gain=0.25, pan=0.2)

    # FM bell sparkle on bar transitions
    for bar_idx in [1, 2, 3]:
        t = bar_idx * bar
        if t >= DUR: break
        add(out[:, 0], fm_epiano(1046.5, beat * 0.5, velocity=0.6), t, gain=0.2, pan=0.4)
        add(out[:, 1], fm_epiano(1318.5, beat * 0.5, velocity=0.5), t, gain=0.18, pan=-0.4)
        add(out[:, 0], fm_epiano(1046.5, beat * 0.5, velocity=0.6), t + 0.1, gain=0.2, pan=0.4)
        add(out[:, 1], fm_epiano(1318.5, beat * 0.5, velocity=0.5), t + 0.1, gain=0.18, pan=-0.4)

    # Foley layer
    # Chopstick clicks
    add(out[:, 0], click(0.02, 2000), 1.2, gain=0.5, pan=-0.3)
    add(out[:, 1], click(0.02, 2000), 1.2, gain=0.5, pan=-0.3)
    add(out[:, 0], click(0.015, 2200), 1.8, gain=0.4, pan=0.2)
    add(out[:, 1], click(0.015, 2200), 1.8, gain=0.4, pan=0.2)
    add(out[:, 0], click(0.02, 1800), 2.4, gain=0.5, pan=-0.2)
    add(out[:, 1], click(0.02, 1800), 2.4, gain=0.5, pan=-0.2)

    # Bowl clinks
    add(out[:, 0], ding(0.15, 800), 1.25, gain=0.3, pan=-0.4)
    add(out[:, 1], ding(0.15, 800), 1.25, gain=0.3, pan=-0.4)
    add(out[:, 0], ding(0.12, 900), 1.85, gain=0.25, pan=0.3)
    add(out[:, 1], ding(0.12, 900), 1.85, gain=0.25, pan=0.3)
    add(out[:, 0], ding(0.1, 850), 2.45, gain=0.3, pan=-0.3)
    add(out[:, 1], ding(0.1, 850), 2.45, gain=0.3, pan=-0.3)

    # Slurp
    slurp_noise = np.random.randn(int(0.3 * SR)) * np.exp(-np.linspace(0, 5, int(0.3 * SR)))
    slurp_noise = np.convolve(slurp_noise, np.ones(50)/50, mode='same')
    add(out[:, 0], slurp_noise * 0.1, 2.8, gain=0.4, pan=0)
    add(out[:, 1], slurp_noise * 0.1, 2.8, gain=0.4, pan=0)

    # More chopsticks
    add(out[:, 0], click(0.01, 2500), 3.2, gain=0.35, pan=0.1)
    add(out[:, 1], click(0.01, 2500), 3.2, gain=0.35, pan=0.1)
    add(out[:, 0], click(0.015, 2100), 3.6, gain=0.3, pan=-0.1)
    add(out[:, 1], click(0.015, 2100), 3.6, gain=0.3, pan=-0.1)

    # Ambient room tone
    room = np.random.randn(total_samples, 2) * 0.002
    room = np.apply_along_axis(lambda x: np.convolve(x, np.ones(1000)/1000, mode='same'), 0, room)
    out += room

    # Mix
    out = compress(out, SR, threshold=-12, ratio=3, attack=0.01, release=0.1)
    out = limit(out, SR, ceiling=-1.0)
    out = out * 0.9

    sf.write('mix.wav', out, SR)
    print(f"Wrote mix.wav ({DUR}s, {SR}Hz)")

if __name__ == '__main__':
    main()