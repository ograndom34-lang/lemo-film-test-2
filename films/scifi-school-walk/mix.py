#!/usr/bin/env python3
# Simple mix.wav generator for scifi-school-walk (5s) - no external deps
# Generates silence + simple portal hum + Foley clicks

import wave
import struct
import math
import random

SR = 48000
DUR = 5.0
N_SAMPLES = int(DUR * SR)

def write_wav(filename, samples_l, samples_r, sample_rate=SR):
    """Write stereo WAV file."""
    n_frames = len(samples_l)
    with wave.open(filename, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)  # 16-bit
        wf.setframerate(sample_rate)
        wf.setnframes(n_frames)
        data = b''.join(struct.pack('<hh', int(l * 32767), int(r * 32767)) for l, r in zip(samples_l, samples_r))
        wf.writeframes(data)

def main():
    t = [i / SR for i in range(N_SAMPLES)]
    left = [0.0] * N_SAMPLES
    right = [0.0] * N_SAMPLES

    # Portal hum (3-4s)
    hum_start, hum_end = 3.0, 4.0
    hum_freq = 60
    for i in range(N_SAMPLES):
        ti = t[i]
        if hum_start <= ti < hum_end:
            # Fade in/out
            fade = 0.2
            if ti < hum_start + 0.2:
                env = (ti - hum_start) / 0.2
            elif ti > hum_end - 0.2:
                env = (hum_end - ti) / 0.2
            else:
                env = 1.0
            h = math.sin(2 * math.pi * hum_freq * ti) * 0.1
            h += math.sin(2 * math.pi * hum_freq * 2 * ti) * 0.05
            h += math.sin(2 * math.pi * hum_freq * 3 * ti) * 0.02
            left[i] += h * env * 0.5
            right[i] += h * env * 0.5

    # Step sounds (0-3s, every 0.25s)
    for step_t in [i * 0.25 for i in range(12)]:
        idx = int(step_t * SR)
        if idx < N_SAMPLES:
            click_len = int(0.05 * SR)
            for j in range(click_len):
                if idx + j < N_SAMPLES:
                    env = math.exp(-j / (0.01 * SR))
                    click = random.uniform(-1, 1) * env * 0.1
                    left[idx + j] += click
                    right[idx + j] += click

    # Portal open (3.0s)
    portal_idx = int(3.0 * SR)
    sweep_len = int(0.3 * SR)
    for j in range(sweep_len):
        if portal_idx + j < N_SAMPLES:
            ti = j / SR
            freq = 200 + (80 - 200) * (j / sweep_len)
            s = math.sin(2 * math.pi * freq * ti) * 0.3
            env = math.exp(-j / (0.1 * SR))
            left[portal_idx + j] += s * env * 0.5
            right[portal_idx + j] += s * env * 0.5

    # Portal close (3.8s)
    close_idx = int(3.8 * SR)
    thump_len = int(0.2 * SR)
    for j in range(thump_len):
        if close_idx + j < N_SAMPLES:
            ti = j / SR
            t = math.sin(2 * math.pi * 40 * ti) * math.exp(-j / (0.05 * SR)) * 0.4
            left[close_idx + j] += t * 0.4
            right[close_idx + j] += t * 0.4

    # Blink blip (4.5s)
    blink_idx = int(4.5 * SR)
    blip_len = int(0.05 * SR)
    for j in range(blip_len):
        if blink_idx + j < N_SAMPLES:
            ti = j / SR
            b = math.sin(2 * math.pi * 1200 * ti) * math.exp(-j / (0.02 * SR)) * 0.1
            left[blink_idx + j] += b * 0.2
            right[blink_idx + j] += b * 0.2

    # Normalize
    peak = max(max(abs(x) for x in left), max(abs(x) for x in right))
    if peak > 0:
        scale = 0.9 / peak
        left = [x * scale for x in left]
        right = [x * scale for x in right]

    write_wav('mix.wav', left, right)
    print(f"Wrote mix.wav ({DUR}s, {SR}Hz)")

if __name__ == '__main__':
    main()