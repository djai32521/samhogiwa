"""
Synthesizes copyright-free, warm Korean traditional-inspired acoustic ambient BGM
using silk-string Karplus-Strong physical modeling (gayageum/harp timbre),
warm low-pass breathing harmonic pads, gentle muted wood-drum pulse, and stereo hall reverb.
"""
import os
import wave
import numpy as np

SR = 48000
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BGM_DIR = os.path.join(BASE_DIR, "bgm")


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def karplus_silk_string(freq: float, duration: float, velocity: float = 0.7, brightness: float = 0.45, seed: int = 0) -> np.ndarray:
    """Warm silk-string pluck (gayageum / nylon acoustic harp) with soft attack and natural damping."""
    rng = np.random.default_rng(seed)
    n_samples = int(duration * SR)
    period = max(8, int(round(SR / freq)))

    # Smooth low-passed excitation burst (silk finger pluck, not harsh metallic pick)
    noise = rng.uniform(-1.0, 1.0, period)
    # Multi-pass moving average to warm up excitation
    kernel_len = max(3, int(period * (0.18 - 0.10 * brightness)))
    kernel = np.hanning(kernel_len + 2)[1:-1]
    kernel /= np.sum(kernel)
    buf = np.convolve(np.pad(noise, kernel_len, mode="wrap"), kernel, mode="same")[kernel_len:-kernel_len]
    # Add gentle fundamental sine body so pitch locks cleanly
    t_init = np.arange(period) / SR
    buf = 0.65 * buf + 0.35 * np.sin(2 * np.pi * freq * t_init)
    buf -= np.mean(buf)
    peak = np.max(np.abs(buf)) + 1e-9
    buf = (buf / peak) * velocity

    # Frequency-dependent damping (higher notes decay naturally faster)
    decay = 0.9968 - 0.0022 * min(1.0, max(0.0, (freq - 220.0) / 900.0))
    lp = 0.50 + 0.22 * brightness  # weighting between current and previous sample

    out = np.zeros(n_samples, dtype=np.float64)
    ring = buf.copy()
    idx = 0
    prev = ring[-1]
    for i in range(n_samples):
        cur = ring[idx]
        out[i] = cur
        nxt = decay * (lp * cur + (1.0 - lp) * prev)
        ring[idx] = nxt
        prev = cur
        idx += 1
        if idx == period:
            idx = 0

    # Gentle finger-release attack envelope (8ms) & clean end fade
    atk = min(int(0.008 * SR), n_samples)
    if atk > 0:
        out[:atk] *= np.linspace(0.0, 1.0, atk) ** 1.5
    rel = min(int(0.15 * SR), n_samples)
    if rel > 0:
        out[-rel:] *= np.linspace(1.0, 0.0, rel)
    return out


def soft_frame_drum(duration: float = 0.25, velocity: float = 0.35) -> np.ndarray:
    """Subtle deep muted janggu-gungchae / wooden frame drum thump."""
    n = int(duration * SR)
    t = np.arange(n) / SR
    freq_env = 56.0 + 48.0 * np.exp(-t / 0.025)
    phase = 2.0 * np.pi * np.cumsum(freq_env) / SR
    env = np.exp(-t / 0.065) * (1.0 - np.exp(-t / 0.004))
    return velocity * np.sin(phase) * env


def add_stereo_reverb(stereo: np.ndarray, mix: float = 0.28) -> np.ndarray:
    """Warm wooden-hall multi-tap stereo reverb using pure numpy."""
    out = stereo.copy()
    taps_l = [(0.029, 0.34), (0.047, 0.26), (0.079, 0.21), (0.123, 0.16), (0.181, 0.11), (0.257, 0.07), (0.349, 0.04)]
    taps_r = [(0.033, 0.32), (0.053, 0.25), (0.089, 0.19), (0.137, 0.15), (0.197, 0.10), (0.271, 0.06), (0.373, 0.035)]

    wet_l = np.zeros_like(stereo[:, 0])
    wet_r = np.zeros_like(stereo[:, 1])
    mono = 0.5 * (stereo[:, 0] + stereo[:, 1])

    for delay_s, gain in taps_l:
        d = int(delay_s * SR)
        if d < len(mono):
            wet_l[d:] += gain * mono[:-d]
    for delay_s, gain in taps_r:
        d = int(delay_s * SR)
        if d < len(mono):
            wet_r[d:] += gain * mono[:-d]

    # Soft low-pass on reverb tail for warm wood ambience
    k = np.hanning(17)
    k /= np.sum(k)
    wet_l = np.convolve(wet_l, k, mode="same")
    wet_r = np.convolve(wet_r, k, mode="same")

    out[:, 0] = (1.0 - mix * 0.35) * stereo[:, 0] + mix * wet_l
    out[:, 1] = (1.0 - mix * 0.35) * stereo[:, 1] + mix * wet_r
    return out


def render_track(style: str, total_sec: float = 55.0) -> np.ndarray:
    n_total = int(total_sec * SR)
    t = np.arange(n_total) / SR
    stereo = np.zeros((n_total, 2), dtype=np.float64)

    # Korean Pyeongjo (D-E-G-A-B) pentatonic scale MIDI notes
    # D3=50, E3=52, G3=55, A3=57, B3=59, D4=62, E4=64, G4=67, A4=69, B4=71, D5=74, E5=76, G5=79, A5=81
    if style == "serene":
        bpm = 64.0
        chords = [
            [50, 57, 62],  # D5
            [55, 62, 67],  # G5
            [52, 59, 64],  # Em/5
            [57, 64, 69],  # A5
        ]
        melody_bar = [
            # (beat_offset, midi, vel, dur)
            (0.0, 62, 0.55, 2.8),
            (1.0, 69, 0.42, 2.2),
            (2.0, 67, 0.48, 2.4),
            (3.0, 64, 0.40, 2.0),
            (4.0, 67, 0.54, 2.8),
            (5.5, 69, 0.44, 2.2),
            (6.5, 74, 0.50, 2.8),
            (8.0, 71, 0.50, 2.6),
            (9.0, 69, 0.44, 2.2),
            (10.0, 67, 0.48, 2.4),
            (11.0, 64, 0.42, 2.2),
            (12.0, 69, 0.56, 3.0),
            (13.5, 67, 0.42, 2.0),
            (14.5, 64, 0.45, 2.4),
            (15.5, 62, 0.40, 2.2),
        ]
        use_drum = False
        pad_gain = 0.14
        brightness = 0.36
    elif style == "warm":
        bpm = 76.0
        chords = [
            [50, 57, 62],
            [55, 62, 67],
            [57, 64, 69],
            [50, 57, 62],
        ]
        melody_bar = [
            (0.0, 62, 0.54, 2.2),
            (0.75, 64, 0.38, 1.8),
            (1.5, 67, 0.48, 2.0),
            (2.5, 69, 0.52, 2.4),
            (3.5, 74, 0.44, 2.0),
            (4.0, 67, 0.54, 2.2),
            (5.0, 71, 0.46, 2.0),
            (6.0, 69, 0.50, 2.2),
            (7.0, 67, 0.42, 1.8),
            (8.0, 69, 0.55, 2.2),
            (9.0, 74, 0.48, 2.2),
            (10.0, 76, 0.46, 2.0),
            (11.0, 74, 0.42, 1.8),
            (12.0, 69, 0.52, 2.4),
            (13.0, 67, 0.44, 2.0),
            (14.0, 64, 0.46, 2.0),
            (15.0, 62, 0.42, 2.0),
        ]
        use_drum = True
        pad_gain = 0.12
        brightness = 0.48
    else:  # grand (aerial drone majesty)
        bpm = 70.0
        chords = [
            [45, 50, 57],  # deep D/A
            [43, 55, 62],  # deep G
            [47, 59, 64],  # deep B/E
            [45, 57, 64],  # deep A
        ]
        melody_bar = [
            (0.0, 62, 0.55, 2.8),
            (1.0, 69, 0.46, 2.4),
            (2.0, 74, 0.56, 3.0),
            (3.0, 69, 0.40, 2.0),
            (4.0, 67, 0.54, 2.8),
            (5.0, 74, 0.48, 2.4),
            (6.0, 79, 0.52, 3.0),
            (7.0, 74, 0.42, 2.2),
            (8.0, 71, 0.54, 2.8),
            (9.0, 76, 0.48, 2.4),
            (10.0, 74, 0.50, 2.6),
            (11.0, 69, 0.42, 2.0),
            (12.0, 69, 0.56, 3.0),
            (13.5, 74, 0.46, 2.4),
            (15.0, 67, 0.42, 2.2),
        ]
        use_drum = True
        pad_gain = 0.16
        brightness = 0.44

    beat_sec = 60.0 / bpm
    cycle_beats = 16.0
    cycle_sec = cycle_beats * beat_sec

    # 1. Warm breathing harmonic pad across 4-bar chord progression
    pad = np.zeros((n_total, 2), dtype=np.float64)
    n_cycles = int(np.ceil(total_sec / cycle_sec)) + 1
    bar_sec = 4.0 * beat_sec
    for cyc in range(n_cycles):
        for ci, chord in enumerate(chords):
            start_s = cyc * cycle_sec + ci * bar_sec
            if start_s >= total_sec:
                break
            dur_s = min(bar_sec + 1.2, total_sec - start_s)
            i0 = int(start_s * SR)
            n_ch = int(dur_s * SR)
            if n_ch <= 0 or i0 + n_ch > n_total:
                n_ch = min(n_ch, n_total - i0)
            if n_ch <= 10:
                continue
            tc = np.arange(n_ch) / SR
            # Smooth raised-cosine fade in/out for seamless chord overlap
            fade = min(int(0.8 * SR), n_ch // 3)
            env = np.ones(n_ch)
            if fade > 0:
                env[:fade] = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0, 1, fade)))
                env[-fade:] = 0.5 * (1.0 + np.cos(np.pi * np.linspace(0, 1, fade)))
            swell = 0.85 + 0.15 * np.sin(2 * np.pi * 0.16 * tc)
            sig_l = np.zeros(n_ch)
            sig_r = np.zeros(n_ch)
            for idx_n, m in enumerate(chord):
                f = midi_to_hz(m)
                # Gentle detune stereo chorus for warmth
                s_l = np.sin(2 * np.pi * (f * 0.9992) * tc) + 0.18 * np.sin(2 * np.pi * (2 * f * 0.9992) * tc)
                s_r = np.sin(2 * np.pi * (f * 1.0008) * tc) + 0.18 * np.sin(2 * np.pi * (2 * f * 1.0008) * tc)
                w = 1.0 / (1.0 + 0.35 * idx_n)
                sig_l += w * s_l
                sig_r += w * s_r
            pad[i0:i0 + n_ch, 0] += pad_gain * 0.35 * sig_l * env * swell
            pad[i0:i0 + n_ch, 1] += pad_gain * 0.35 * sig_r * env * swell

    stereo += pad

    # 2. Silk-string pentatonic melody + subtle bass pluck on bar downbeats
    note_seed = 100
    for cyc in range(n_cycles):
        # Gentle bass root plucks on each bar start
        for ci, chord in enumerate(chords):
            t_note = cyc * cycle_sec + ci * bar_sec
            if t_note >= total_sec - 0.5:
                break
            freq = midi_to_hz(chord[0])
            pluck = karplus_silk_string(freq, 3.2, velocity=0.34, brightness=0.25, seed=note_seed)
            note_seed += 1
            i0 = int(t_note * SR)
            end = min(n_total, i0 + len(pluck))
            seg = pluck[:end - i0]
            stereo[i0:end, 0] += seg * 0.52
            stereo[i0:end, 1] += seg * 0.48

            # Soft gentle muted drum pulse on beat 0 & beat 2
            if use_drum:
                for b_off, vel in [(0.0, 0.24), (2.0, 0.13)]:
                    td = t_note + b_off * beat_sec
                    if td < total_sec - 0.3:
                        d_sig = soft_frame_drum(0.28, velocity=vel)
                        di = int(td * SR)
                        dend = min(n_total, di + len(d_sig))
                        stereo[di:dend, 0] += d_sig[:dend - di] * 0.5
                        stereo[di:dend, 1] += d_sig[:dend - di] * 0.5

        # Melody notes with alternating subtle stereo placement
        for idx_m, (b_off, midi, vel, dur) in enumerate(melody_bar):
            t_note = cyc * cycle_sec + b_off * beat_sec
            if t_note >= total_sec - 0.5:
                break
            # Slight subtle variation on alternate cycles (octave lift on occasional peak)
            m_use = midi
            if cyc % 2 == 1 and idx_m in (2, 6, 10):
                m_use = midi + 12 if midi < 72 else midi
                vel *= 0.85
            freq = midi_to_hz(m_use)
            pluck = karplus_silk_string(freq, dur, velocity=vel * 0.52, brightness=brightness, seed=note_seed)
            note_seed += 1
            i0 = int(t_note * SR)
            end = min(n_total, i0 + len(pluck))
            seg = pluck[:end - i0]
            # Subtle stereo width (-0.28 to +0.28)
            pan = 0.5 + 0.26 * np.sin(idx_m * 1.15)
            stereo[i0:end, 0] += seg * (1.0 - pan)
            stereo[i0:end, 1] += seg * pan

    # 3. Warm wooden hall reverb
    stereo = add_stereo_reverb(stereo, mix=0.32)

    # 4. Gentle soft limiting and normalization to -12 dBFS peak
    peak = np.max(np.abs(stereo)) + 1e-9
    stereo = stereo / peak * 0.32  # clean headroom before mixing under voice

    # Smooth fade-in (1.2s) and fade-out (2.5s)
    fi = int(1.2 * SR)
    fo = int(2.5 * SR)
    stereo[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    stereo[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
    return stereo


def save_wav(path: str, stereo: np.ndarray):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def main():
    for style in ("serene", "warm", "grand"):
        print(f"Synthesizing BGM track: {style}...")
        audio = render_track(style, total_sec=60.0)
        out_wav = os.path.join(BGM_DIR, f"bgm_{style}.wav")
        save_wav(out_wav, audio)
        print(f"[OK] Saved {out_wav} ({os.path.getsize(out_wav):,} bytes)")


if __name__ == "__main__":
    main()
