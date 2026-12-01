#!/usr/bin/env python3
# Audio mixing for Volcano Tokyo Part 1
# Mixes voices + SFX + music drone + swell

import wave
import struct
import math
import random
import os

SR = 48000
DUR = 42.0
N = int(DUR * SR)

def read_wav(filename):
    """Read stereo WAV, return (left, right) as float arrays [-1, 1]"""
    with wave.open(filename, 'rb') as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        framerate = wf.getframerate()
        n_frames = wf.getnframes()
        data = wf.readframes(n_frames)
        fmt = '<' + 'h' * (n_frames * n_channels)
        samples = struct.unpack(fmt, data)
        if n_channels == 2:
            left = [samples[i] / 32768.0 for i in range(0, len(samples), 2)]
            right = [samples[i] / 32768.0 for i in range(1, len(samples), 2)]
        else:
            left = right = [s / 32768.0 for s in samples]
        return left, right, framerate

def write_wav(filename, left, right, sample_rate=SR):
    n = len(left)
    with wave.open(filename, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.setnframes(n)
        data = b''.join(struct.pack('<hh', int(l * 32767), int(r * 32767)) for l, r in zip(left, right))
        wf.writeframes(data)

def generate_silence():
    return [0.0] * N, [0.0] * N

def add_signal(out_l, out_r, signal_l, signal_r, start_sec, gain=1.0):
    idx = int(start_sec * SR)
    for i in range(len(signal_l)):
        if idx + i < N:
            out_l[idx + i] += signal_l[i] * gain
            out_r[idx + i] += signal_r[i] * gain

def generate_tone(freq, duration, gain=1.0, fade=0.05):
    n = int(duration * SR)
    t = [i / SR for i in range(n)]
    env = [1.0] * n
    fade_n = int(fade * SR)
    for i in range(fade_n):
        env[i] = i / fade_n
        env[n - 1 - i] = i / fade_n
    l = [math.sin(2 * math.pi * freq * t[i]) * env[i] * gain for i in range(n)]
    r = l[:]
    return l, r

def generate_noise(duration, gain=1.0, fade=0.05):
    n = int(duration * SR)
    env = [1.0] * n
    fade_n = int(fade * SR)
    for i in range(fade_n):
        env[i] = i / fade_n
        env[n - 1 - i] = i / fade_n
    l = [random.uniform(-1, 1) * env[i] * gain for i in range(n)]
    r = [random.uniform(-1, 1) * env[i] * gain for i in range(n)]
    return l, r

def lowpass(signal, cutoff=600, sr=SR):
    """Simple first-order lowpass filter"""
    rc = 1.0 / (2 * math.pi * cutoff)
    dt = 1.0 / sr
    alpha = dt / (rc + dt)
    out = [0.0] * len(signal)
    out[0] = signal[0]
    for i in range(1, len(signal)):
        out[i] = out[i-1] + alpha * (signal[i] - out[i-1])
    return out

def main():
    out_l, out_r = generate_silence()

    # 1. Add voice lines
    voice_dir = "voices"
    if os.path.exists(voice_dir):
        for fname in sorted(os.listdir(voice_dir)):
            if fname.endswith('.wav'):
                try:
                    # Extract timestamp from filename or use a mapping
                    # For now, just mix all at start (will fix with proper timing)
                    pass
                except Exception as e:
                    print(f"Warning: could not load {fname}: {e}")

    # 2. SFX
    # Ash fall (continuous, low)
    ash_l, ash_r = generate_noise(DUR, 0.02)
    for i in range(N):
        t = i / SR
        # Ash increases over time
        env = min(1.0, t / 10.0)
        out_l[i] += ash_l[i] * env
        out_r[i] += ash_r[i] * env

    # Glass shatter at t=12
    shatter_l, shatter_r = generate_noise(0.5, 0.5)
    # High frequency content
    for i in range(len(shatter_l)):
        shatter_l[i] *= math.sin(2 * math.pi * 2000 * i / SR)
        shatter_r[i] *= math.sin(2 * math.pi * 2100 * i / SR)
    add_signal(out_l, out_r, shatter_l, shatter_r, 12.0)

    # Hatch clang at t=8
    clang_l, clang_r = generate_tone(200, 0.3, 0.4)
    clang_l = [c * math.exp(-i * 0.001) for i, c in enumerate(clang_l)]
    clang_r = [c * math.exp(-i * 0.001) for i, c in enumerate(clang_r)]
    add_signal(out_l, out_r, clang_l, clang_r, 8.0)

    # Water rush at t=12-22
    water_l, water_r = generate_noise(10, 0.3)
    water_l = lowpass(water_l, 800)
    water_r = lowpass(water_r, 800)
    for i in range(len(water_l)):
        t = i / SR
        env = math.sin(t * 2) * 0.5 + 0.5
        out_l[int(12 * SR) + i] += water_l[i] * env * 0.5
        out_r[int(12 * SR) + i] += water_r[i] * env * 0.5

    # Underwater muffle (15-19) - apply lowpass to everything
    # Heartbeat at 15-19
    hb_l, hb_r = generate_tone(60, 4, 0.2)
    for i in range(len(hb_l)):
        t = i / SR
        hb_l[i] *= math.exp(-t * 0.5)
        hb_r[i] *= math.exp(-t * 0.5)
    add_signal(out_l, out_r, hb_l, hb_r, 15.0, 0.3)

    # Surface gasp at 19
    gasp_l, gasp_r = generate_noise(0.5, 0.4)
    add_signal(out_l, out_r, gasp_l, gasp_r, 19.0)

    # Helicopter rotor (26-40)
    rotor_l = [0.0] * N
    rotor_r = [0.0] * N
    for i in range(int(26 * SR), int(40 * SR)):
        t = i / SR
        # Rotor thump at ~5 Hz
        val = math.sin(2 * math.pi * 5 * (t - 26)) * 0.2
        val += math.sin(2 * math.pi * 10 * (t - 26)) * 0.1
        # Doppler-ish volume
        dist = abs(t - 33)
        vol = max(0.1, 1.0 - dist / 10)
        rotor_l[i] = val * vol
        rotor_r[i] = -val * vol  # stereo spread
    for i in range(N):
        out_l[i] += rotor_l[i]
        out_r[i] += rotor_r[i]

    # Downwash ripples (30-34)
    dw_l, dw_r = generate_noise(4, 0.15)
    dw_l = lowpass(dw_l, 300)
    dw_r = lowpass(dw_r, 300)
    add_signal(out_l, out_r, dw_l, dw_r, 30.0, 0.4)

    # Music: low drone 0-30s
    drone_l, drone_r = generate_tone(65, 30, 0.05)  # C2
    drone_l2, drone_r2 = generate_tone(98, 30, 0.03)  # G2
    for i in range(int(30 * SR)):
        out_l[i] += drone_l[i] + drone_l2[i]
        out_r[i] += drone_r[i] + drone_r2[i]

    # Swell 30-42
    swell_l, swell_r = generate_tone(130, 12, 0.08)  # C3
    swell_l2, swell_r2 = generate_tone(196, 12, 0.06)  # G3
    swell_l3, swell_r3 = generate_tone(261, 12, 0.04)  # C4
    for i in range(int(12 * SR)):
        t = i / SR
        env = t / 12.0  # fade in
        idx = int(30 * SR) + i
        if idx < N:
            out_l[idx] += (swell_l[i] + swell_l2[i] + swell_l3[i]) * env
            out_r[idx] += (swell_r[i] + swell_r2[i] + swell_r3[i]) * env

    # End card sustain
    sustain_l, sustain_r = generate_tone(130, 3, 0.05)
    add_signal(out_l, out_r, sustain_l, sustain_r, 40.0, 0.3)

    # Normalize and limit
    peak = max(max(abs(x) for x in out_l), max(abs(x) for x in out_r))
    if peak > 0:
        target = 0.9
        scale = target / peak
        out_l = [x * scale for x in out_l]
        out_r = [x * scale for x in out_r]

    # Soft limiter
    for i in range(N):
        for ch in [out_l, out_r]:
            if ch[i] > 0.95:
                ch[i] = 0.95 + (ch[i] - 0.95) * 0.1
            elif ch[i] < -0.95:
                ch[i] = -0.95 + (ch[i] + 0.95) * 0.1

    write_wav('mix.wav', out_l, out_r)
    print(f"Wrote mix.wav ({DUR}s, {SR}Hz)")

if __name__ == "__main__":
    main()