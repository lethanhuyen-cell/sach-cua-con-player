#!/usr/bin/env python3
"""
Bộ tổng hợp vật lý & hoà âm Nhạc hiệu Thư viện Đồi Mơ (Dream Hill Signature Jingle — v2 Physical Modelling)
Tinh thần: Bedtime-First & Botanical Paper Edition
Nhạc cụ:
  1. Intimate Felt Upright Piano (Dương cầm búa nỉ phòng đọc: búa nỉ đồng pha, cộng hưởng thùng đàn 2 tầng, pedal ngân theo hoà âm)
  2. Gut-String Concert Harp (Đàn hạc dây ruột Karplus-Strong ấm mượt)
  3. Oak Wooden Music Box (Hộp nhạc gỗ sồi điểm chuông khẽ ở quãng cao)
Chuẩn đầu ra: 48,000 Hz Stereo — WAV 24-bit (Master), MP3 48kHz (Web/Studio), M4A AAC 48kHz (Apple/Mobile)
"""

from __future__ import annotations

import math
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
DURATION_SEC = 7.50

NOTE_SEMITONES = {
    "C": -9,
    "C#": -8,
    "Db": -8,
    "D": -7,
    "D#": -6,
    "Eb": -6,
    "E": -5,
    "F": -4,
    "F#": -3,
    "Gb": -3,
    "G": -2,
    "G#": -1,
    "Ab": -1,
    "A": 0,
    "A#": 1,
    "Bb": 1,
    "B": 2,
}


def note_to_freq(note: str, a4: float = 440.0) -> float:
    name = note[:-1]
    octave = int(note[-1])
    semis = NOTE_SEMITONES[name] + (octave - 4) * 12
    # Subtle concert piano octave stretch
    stretch_cents = 0.08 * semis
    return a4 * (2.0 ** ((semis + stretch_cents / 100.0) / 12.0))


def pan_stereo(mono: np.ndarray, pan: float) -> np.ndarray:
    """Constant-power stereo panning (-1.0 left .. +1.0 right)."""
    angle = (max(-1.0, min(1.0, pan)) + 1.0) * (math.pi / 4.0)
    return np.stack([mono * math.cos(angle), mono * math.sin(angle)], axis=1)


def synth_felt_piano_note(
    freq: float,
    pedal_hold_sec: float,
    velocity: float = 0.68,
    pan: float = 0.0,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """
    Mô phỏng Dương cầm búa nỉ thật (Phase-coherent Felt Hammer Strike + Soundboard Two-Stage Decay):
    - Các hài âm khởi phát ĐỒNG PHA (sin(2*pi*f*t)) đúng vật lý dây đàn bị búa gõ tại t=0,
      tạo độ nảy tự nhiên của gỗ & dây đàn thay vì tiếng pad/organ trơn.
    - Búa bọc nỉ mềm: thời gian tiếp xúc búa Tc ~ 2.4-4.8ms lọc êm bậc cao, kèm tiếng búa gỗ-nỉ rất khẽ.
    - Cộng hưởng thùng đàn 2 giai đoạn: tiếng nổ gỗ đầu nốt (prompt soundboard bloom ~ 0.16s)
      chuyển mượt sang độ ngân dài (singing sustain) tới khi nhả pedal (damper release 0.22s).
    """
    if rng is None:
        rng = np.random.default_rng(42)

    release_tail = 0.24
    total_dur = pedal_hold_sec + release_tail
    n_samples = int(total_dur * SR)
    t = np.arange(n_samples, dtype=np.float64) / SR

    # Real steel string dispersion (inharmonicity B)
    B = 0.00012 * ((freq / 261.63) ** 0.92)
    B = min(max(B, 0.00004), 0.00075)

    # Singing sustain time constant scales realistically from bass to treble
    tau_sustain = 2.35 * ((261.63 / max(freq, 65.0)) ** 0.44)
    tau_sustain = min(max(tau_sustain, 0.85), 3.80)
    tau_bloom = min(0.135, tau_sustain * 0.085)

    # Fast natural felt-hammer rise (2.4ms–4.2ms: authentic struck piano envelope)
    atk_sec = 0.0042 if freq < 220 else (0.0030 if freq < 520 else 0.0022)
    atk_n = max(1, int(atk_sec * SR))
    attack_env = np.ones(n_samples, dtype=np.float64)
    attack_env[:atk_n] = 0.5 * (1.0 - np.cos(np.pi * np.arange(atk_n) / atk_n))

    # Felt damper lowers onto string at pedal_hold_sec
    damper_env = np.ones(n_samples, dtype=np.float64)
    rel_start = int(pedal_hold_sec * SR)
    if rel_start < n_samples:
        rel_t = np.arange(n_samples - rel_start, dtype=np.float64) / SR
        damper_env[rel_start:] = np.exp(-rel_t / 0.055) * (
            0.5 * (1.0 + np.cos(np.pi * np.minimum(1.0, rel_t / release_tail)))
        )

    # Unison string tuning (bicord in low bass, tricord in mid/high with subtle stereo spread)
    if freq < 145.0:
        detunes = [-0.65, +0.65]
        pans = [pan - 0.05, pan + 0.05]
    else:
        detunes = [-1.15, 0.0, +1.25]
        pans = [pan - 0.08, pan, pan + 0.08]

    # Felt hammer contact duration filters high partials naturally
    contact_sec = (0.0034 / (0.55 + 0.55 * velocity)) * ((261.63 / max(freq, 90.0)) ** 0.25)
    strike_ratio = 0.128  # Hammer strikes ~1/7.8 of string length

    stereo = np.zeros((n_samples, 2), dtype=np.float64)
    max_partials = min(18, int(6200.0 // freq))

    for s_idx, cents in enumerate(detunes):
        f0 = freq * (2.0 ** (cents / 1200.0))
        sig = np.zeros(n_samples, dtype=np.float64)
        # Tiny string-to-string hammer arrival offset (0..0.25ms)
        t_offset = s_idx * 0.00011

        for k in range(1, max_partials + 1):
            fk = k * f0 * math.sqrt(1.0 + B * (k * k))
            if fk > 5800.0:
                break

            # Physical strike position + soft wool-felt hammer spectral envelope
            strike_pos_gain = abs(math.sin(math.pi * k * strike_ratio)) + 0.12
            felt_roll = math.exp(-((fk * contact_sec) ** 1.32) * 0.48)
            amp_k = (strike_pos_gain * felt_roll) / (k ** 1.18)
            if k == 2:
                amp_k *= 1.12  # Warm woody octave
            elif k == 3:
                amp_k *= 0.92

            # Higher partials bloom at hammer impact then settle into true acoustic piano sustain (-11 dB drop after bloom)
            tau_k_slow = tau_sustain / (1.0 + 0.48 * (k ** 1.48))
            tau_k_fast = tau_bloom / (1.0 + 0.35 * k)
            bloom_weight = min(0.88, 0.70 + 0.032 * k)
            env_k = bloom_weight * np.exp(-t / tau_k_fast) + (1.0 - bloom_weight) * np.exp(-t / tau_k_slow)

            # Phase-coherent sine strike (0 phase at t = t_offset!)
            sig += amp_k * env_k * np.sin(2.0 * math.pi * fk * (t + t_offset))

        sig *= (velocity / len(detunes)) * attack_env * damper_env
        stereo += pan_stereo(sig, pans[s_idx])

    # Authentic upright felt-hammer & keybed wooden transient (warm tactile knock, zero harshness)
    knock_n = min(n_samples, int(0.036 * SR))
    kt = np.arange(knock_n, dtype=np.float64) / SR
    raw_noise = rng.normal(0.0, 1.0, knock_n)
    b_w, a_w = signal.butter(2, [110.0 / (SR / 2), 480.0 / (SR / 2)], btype="band")
    wood_thump = signal.lfilter(b_w, a_w, raw_noise) * np.exp(-kt / 0.0065)
    # Soft felt brush transient around 700-1400 Hz
    b_f, a_f = signal.butter(2, [550.0 / (SR / 2), 1350.0 / (SR / 2)], btype="band")
    felt_brush = signal.lfilter(b_f, a_f, raw_noise) * np.exp(-kt / 0.0035)
    transient = (wood_thump * 0.038 + felt_brush * 0.016) * (velocity ** 1.2)
    transient[: int(0.002 * SR)] *= np.linspace(0.0, 1.0, int(0.002 * SR))
    stereo[:knock_n] += pan_stereo(transient, pan)

    return stereo


def synth_karplus_harp_pluck(
    freq: float,
    length_sec: float,
    velocity: float = 0.50,
    pan: float = 0.0,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """
    Đàn hạc dây ruột thật (Extended Karplus-Strong / Digital Waveguide Plucked Gut String):
    - Mô phỏng trực tiếp sóng dừng trên dây đàn hạc được đầu ngón tay gảy mềm,
      cho âm thanh dây gảy thật 100% (tự nhiên, mộc, tròn trịa).
    """
    if rng is None:
        rng = np.random.default_rng(77)

    n_samples = int(length_sec * SR)
    period = SR / freq
    N = max(4, int(math.floor(period - 0.5)))
    frac = period - (N + 0.5)
    # Allpass fractional delay coefficient for exact pitch tuning
    ap_c = (1.0 - frac) / (1.0 + frac)

    # Finger-flesh initial string displacement: warm gut-string pluck without metallic buzz
    burst = rng.normal(0.0, 1.0, N)
    b_init, a_init = signal.butter(2, min(0.32, (freq * 3.1) / (SR / 2)), btype="low")
    burst = signal.lfilter(b_init, a_init, burst)
    x_pos = np.linspace(0.0, 1.0, N)
    # Smooth rounded finger-pad displacement curve (C1 continuous, zero sharp corner buzz)
    pluck_shape = np.sin(np.pi * (x_pos ** 0.78))
    excitation = 0.28 * burst / (np.max(np.abs(burst)) + 1e-9) + 0.72 * (pluck_shape - np.mean(pluck_shape))
    excitation -= np.mean(excitation)

    # Loop loss & brightness damping tuned for warm 2.2s concert gut-harp sustain
    target_t60 = min(3.1, max(1.6, 2.45 * ((261.63 / freq) ** 0.30)))
    rho = 10.0 ** (-3.0 / (target_t60 * freq))
    rho = min(0.9994, max(0.988, rho))
    S = 0.36 if freq < 450 else 0.44

    out = np.zeros(n_samples, dtype=np.float64)
    buf = excitation.copy()
    ap_prev_in = 0.0
    ap_prev_out = 0.0
    prev_lp = 0.0

    for i in range(n_samples):
        idx = i % N
        cur = buf[idx]
        out[i] = cur
        # Two-point weighted lowpass loop filter
        lp = (1.0 - S) * cur + S * prev_lp
        prev_lp = cur
        # Fractional-delay allpass filter
        ap_out = ap_c * lp + ap_prev_in - ap_c * ap_prev_out
        ap_prev_in = lp
        ap_prev_out = ap_out
        buf[idx] = rho * ap_out

    # Soft 3.5ms finger release ramp + smooth tail fade
    atk_n = max(1, int(0.0035 * SR))
    out[:atk_n] *= 0.5 * (1.0 - np.cos(np.pi * np.arange(atk_n) / atk_n))
    rel_n = min(n_samples // 5, int(0.28 * SR))
    if rel_n > 1:
        out[-rel_n:] *= 0.5 * (1.0 + np.cos(np.pi * np.arange(rel_n) / rel_n))

    # Normalize waveguide energy consistently across pitches
    peak = float(np.max(np.abs(out)) + 1e-9)
    out = (out / peak) * velocity * 0.42
    return pan_stereo(out, pan)


def synth_music_box_tine(
    freq: float,
    length_sec: float,
    velocity: float = 0.45,
    pan: float = 0.0,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """
    Hộp nhạc gỗ sồi (Phase-Coherent Oak Music Box Tine):
    - Tiếng bật đầu thanh răng trong trẻo (1.8ms phase-coherent bell pluck) + cộng hưởng hộp gỗ ấm.
    """
    if rng is None:
        rng = np.random.default_rng(108)

    n_samples = int(length_sec * SR)
    t = np.arange(n_samples, dtype=np.float64) / SR

    atk_n = max(1, int(0.0018 * SR))
    atk_env = np.ones(n_samples, dtype=np.float64)
    atk_env[:atk_n] = 0.5 * (1.0 - np.cos(np.pi * np.arange(atk_n) / atk_n))

    rel_n = min(n_samples // 4, int(0.25 * SR))
    rel_env = np.ones(n_samples, dtype=np.float64)
    if rel_n > 1:
        rel_env[-rel_n:] = 0.5 * (1.0 + np.cos(np.pi * np.arange(rel_n) / rel_n))

    # Phase-coherent cantilever tine modes (0 phase = authentic crystalline bell pluck!)
    modes = [
        (1.000, 1.00, 1.55),
        (2.001, 0.18, 0.72),
        (2.756, 0.20, 0.24),
        (5.404, 0.05, 0.075),
    ]
    sig = np.zeros(n_samples, dtype=np.float64)
    for ratio, amp, tau in modes:
        fm = freq * ratio
        if fm > 5400.0:
            continue
        sig += amp * np.exp(-t / tau) * np.sin(2.0 * math.pi * fm * t)

    # Tiny wooden box pin release tick (3ms around 850 Hz)
    tick_n = min(n_samples, int(0.008 * SR))
    tt = np.arange(tick_n, dtype=np.float64) / SR
    b_t, a_t = signal.butter(2, [600.0 / (SR / 2), 1450.0 / (SR / 2)], btype="band")
    tick = signal.lfilter(b_t, a_t, rng.normal(0.0, 1.0, tick_n)) * np.exp(-tt / 0.0018) * 0.045
    sig[:tick_n] += tick

    sig *= velocity * 0.34 * atk_env * rel_env
    return pan_stereo(sig, pan)


def mix_in(canvas: np.ndarray, clip: np.ndarray, start_sec: float) -> None:
    start_idx = max(0, int(round(start_sec * SR)))
    if start_idx >= canvas.shape[0]:
        return
    end_idx = min(canvas.shape[0], start_idx + clip.shape[0])
    canvas[start_idx:end_idx] += clip[: end_idx - start_idx]


def apply_wooden_study_reverb(dry: np.ndarray) -> np.ndarray:
    """Không gian âm học Thư phòng gỗ sồi ấm (Warm Oak Library Room IR)."""
    rng = np.random.default_rng(20261208)
    ir_len = int(2.55 * SR)
    t = np.arange(ir_len, dtype=np.float64) / SR

    ir_l = np.zeros(ir_len, dtype=np.float64)
    ir_r = np.zeros(ir_len, dtype=np.float64)

    early_taps = [
        (0.015, 0.22, 0.14),
        (0.026, 0.13, 0.21),
        (0.039, 0.17, 0.11),
        (0.054, 0.10, 0.16),
        (0.073, 0.11, 0.09),
    ]
    for delay_s, gl, gr in early_taps:
        idx = int(delay_s * SR)
        if idx < ir_len:
            ir_l[idx] += gl
            ir_r[idx] += gr

    tail_env = (1.0 - np.exp(-t / 0.038)) * np.exp(-t / 0.46)
    ir_l += rng.normal(0.0, 1.0, ir_len) * tail_env * 0.015
    ir_r += rng.normal(0.0, 1.0, ir_len) * tail_env * 0.015

    b_lp, a_lp = signal.butter(2, 2200.0 / (SR / 2), btype="low")
    b_hp, a_hp = signal.butter(2, 125.0 / (SR / 2), btype="high")
    ir_l = signal.lfilter(b_hp, a_hp, signal.lfilter(b_lp, a_lp, ir_l))
    ir_r = signal.lfilter(b_hp, a_hp, signal.lfilter(b_lp, a_lp, ir_r))

    wet_l = signal.fftconvolve(dry[:, 0] * 0.84 + dry[:, 1] * 0.16, ir_l, mode="full")[: dry.shape[0]]
    wet_r = signal.fftconvolve(dry[:, 1] * 0.84 + dry[:, 0] * 0.16, ir_r, mode="full")[: dry.shape[0]]
    wet = np.stack([wet_l, wet_r], axis=1)

    return dry * 0.84 + wet * 0.28


def compose_nhac_hieu_doi_mo() -> np.ndarray:
    """
    Khúc Nhạc Hiệu Thư Viện Đồi Mơ (F Major add9 — 7.50 giây):
    Phối khí tinh tế với pedal ngân đúng điểm đổi hợp âm (t = 1.56s, t = 2.98s, t = 3.76s):
      - Mở cổng (0.08s – 1.56s): Đàn hạc gảy mềm hợp âm Fmaj9, Felt Piano hát 2 nốt mở (A4 -> C5)
      - Đỉnh đồi ánh trăng (1.56s – 2.98s): Hợp âm Bbmaj7 ấm, nốt G5 ngân sáng điểm tiếng Hộp nhạc gỗ khẽ, bước nhẹ qua F5
      - Lắng về hiên nhà (2.98s – 7.50s): Qua C9sus4 (nốt D5) rồi đáp êm về Fmaj9 (nốt C5 lúc 3.78s),
        điểm 1 giọt chuông hộp nhạc & đàn hạc A5 ở 4.46s như ngọn đèn nhỏ trên Đồi Mơ trước khi nhường chỗ cho giọng kể.
    """
    rng = np.random.default_rng(2026)
    total_samples = int(DURATION_SEC * SR)
    canvas = np.zeros((total_samples, 2), dtype=np.float64)

    # Pedal Group 1 (0.08s -> pedal changes cleanly at 1.58s): Warm Fmaj9
    pedal_1_end = 1.60
    p1_piano = [
        ("F2", 0.08, 0.54, -0.16),
        ("C3", 0.14, 0.48, -0.07),
        ("A3", 0.21, 0.44, +0.05),
    ]
    for note, st, vel, pan in p1_piano:
        mix_in(canvas, synth_felt_piano_note(note_to_freq(note), pedal_1_end - st, vel, pan, rng), st)

    p1_harp = [
        ("F3", 0.10, 1.85, 0.42, -0.28),
        ("C4", 0.18, 1.80, 0.44, -0.14),
        ("G4", 0.26, 1.75, 0.40, +0.08),
    ]
    for note, st, dur, vel, pan in p1_harp:
        mix_in(canvas, synth_karplus_harp_pluck(note_to_freq(note), dur, vel, pan, rng), st)

    # Melody Notes 1 & 2 (held by sustain pedal 1 until 1.62s)
    mix_in(canvas, synth_felt_piano_note(note_to_freq("A4"), 1.62 - 0.34, 0.66, +0.04, rng), 0.34)
    mix_in(canvas, synth_felt_piano_note(note_to_freq("C5"), 1.64 - 0.94, 0.70, +0.10, rng), 0.94)
    mix_in(canvas, synth_music_box_tine(note_to_freq("C5"), 1.40, 0.22, +0.18, rng), 0.945)

    # Pedal Group 2 (1.56s -> pedal changes at 3.00s): Lush Bbmaj9
    pedal_2_end = 3.02
    p2_piano = [
        ("Bb2", 1.56, 0.50, -0.16),
        ("F3",  1.62, 0.44, -0.05),
        ("D4",  1.68, 0.42, +0.06),
    ]
    for note, st, vel, pan in p2_piano:
        mix_in(canvas, synth_felt_piano_note(note_to_freq(note), pedal_2_end - st, vel, pan, rng), st)

    mix_in(canvas, synth_karplus_harp_pluck(note_to_freq("A4"), 1.75, 0.34, -0.18, rng), 1.64)

    # Melody Note 3 (G5 — crest of the hill) & Note 4 (F5 — gentle step down)
    mix_in(canvas, synth_felt_piano_note(note_to_freq("G5"), pedal_2_end - 1.58, 0.72, +0.16, rng), 1.58)
    mix_in(canvas, synth_music_box_tine(note_to_freq("G5"), 1.95, 0.38, +0.24, rng), 1.586)

    mix_in(canvas, synth_felt_piano_note(note_to_freq("F5"), pedal_2_end - 2.46, 0.64, +0.11, rng), 2.46)
    mix_in(canvas, synth_music_box_tine(note_to_freq("F5"), 1.45, 0.24, +0.18, rng), 2.466)

    # Pedal Group 3 (2.98s -> pedal changes at 3.78s): Gentle C9sus4 cadence breath
    pedal_3_end = 3.80
    p3_piano = [
        ("C3",  2.98, 0.46, -0.12),
        ("G3",  3.04, 0.40, -0.02),
        ("Bb3", 3.10, 0.38, +0.07),
    ]
    for note, st, vel, pan in p3_piano:
        mix_in(canvas, synth_felt_piano_note(note_to_freq(note), pedal_3_end - st, vel, pan, rng), st)

    # Melody Note 5 (D5)
    mix_in(canvas, synth_felt_piano_note(note_to_freq("D5"), pedal_3_end - 3.08, 0.60, +0.06, rng), 3.08)

    # Pedal Group 4 (3.76s -> rings peacefully to the end 7.10s): Final Home Fmaj9
    pedal_4_end = 6.95
    p4_piano = [
        ("F2", 3.74, 0.56, -0.18),
        ("C3", 3.81, 0.50, -0.08),
        ("A3", 3.88, 0.46, +0.03),
        ("F4", 3.95, 0.42, +0.10),
    ]
    for note, st, vel, pan in p4_piano:
        mix_in(canvas, synth_felt_piano_note(note_to_freq(note), pedal_4_end - st, vel, pan, rng), st)

    # Melody Note 6 (C5 warm resolution)
    mix_in(canvas, synth_felt_piano_note(note_to_freq("C5"), pedal_4_end - 3.78, 0.68, +0.04, rng), 3.78)
    mix_in(canvas, synth_music_box_tine(note_to_freq("C5"), 2.40, 0.30, +0.12, rng), 3.786)

    # Delicate Harp arpeggio & single distant Music-Box lantern note (G4 -> A4 -> A5)
    p4_harp = [
        ("C4", 3.86, 2.70, 0.36, -0.24),
        ("G4", 3.98, 2.65, 0.35, -0.08),
        ("A4", 4.10, 2.60, 0.37, +0.12),
    ]
    for note, st, dur, vel, pan in p4_harp:
        mix_in(canvas, synth_karplus_harp_pluck(note_to_freq(note), dur, vel, pan, rng), st)

    # Lantern shimmer answer at t = 4.48s (A5)
    mix_in(canvas, synth_music_box_tine(note_to_freq("A5"), 2.35, 0.28, +0.22, rng), 4.48)
    mix_in(canvas, synth_felt_piano_note(note_to_freq("A5"), pedal_4_end - 4.48, 0.32, +0.15, rng), 4.48)

    # Acoustic Wooden Study Reverb & Bedtime Mastering
    mixed = apply_wooden_study_reverb(canvas)

    # Sub-rumble high-pass (45 Hz) & warm analog tape-style top roll-off (6.2 kHz)
    b_hp, a_hp = signal.butter(2, 45.0 / (SR / 2), btype="high")
    b_lp, a_lp = signal.butter(2, 6200.0 / (SR / 2), btype="low")
    for ch in range(2):
        mixed[:, ch] = signal.filtfilt(b_hp, a_hp, mixed[:, ch])
        mixed[:, ch] = signal.filtfilt(b_lp, a_lp, mixed[:, ch])

    # Clean 30ms zero-crossing fade-in & velvet 1.55s fade-out into 0.40s breath before narrator
    fade_in_n = int(0.030 * SR)
    mixed[:fade_in_n] *= (0.5 * (1.0 - np.cos(np.pi * np.arange(fade_in_n) / fade_in_n)))[:, None]

    breath_silence_n = int(0.40 * SR)
    fade_out_n = int(1.55 * SR)
    fo_end = total_samples - breath_silence_n
    fo_start = max(0, fo_end - fade_out_n)
    fo_curve = 0.5 * (1.0 + np.cos(np.pi * np.arange(fo_end - fo_start) / (fo_end - fo_start)))
    mixed[fo_start:fo_end] *= (fo_curve ** 1.2)[:, None]
    mixed[fo_end:] = 0.0

    # Calibrate Loudness: -22.5 dBFS active RMS (gentle, intimate bedtime entrance before -20.5 dBFS voice)
    active_region = mixed[:fo_end]
    current_rms = math.sqrt(float(np.mean(active_region ** 2)) + 1e-12)
    target_rms = 10.0 ** (-22.5 / 20.0)
    mixed *= target_rms / current_rms

    # Transparent soft ceiling at -3.0 dBFS True Peak
    ceiling = 10.0 ** (-3.0 / 20.0)
    peak = float(np.max(np.abs(mixed)))
    if peak > ceiling:
        mixed = np.tanh(mixed / ceiling) * ceiling

    mixed[fo_end:] = 0.0
    return mixed


def main() -> None:
    repo_root = Path(__file__).resolve().parents[1]
    out_dir = repo_root / "frontend" / "public" / "audio" / "branding"
    archive_dir = repo_root / "data" / "branding_audio"
    out_dir.mkdir(parents=True, exist_ok=True)
    archive_dir.mkdir(parents=True, exist_ok=True)

    audio = compose_nhac_hieu_doi_mo()

    wav_master = archive_dir / "nhac_hieu_doi_mo_48kHz_master.wav"
    mp3_web = out_dir / "nhac_hieu_doi_mo_48kHz.mp3"
    mp3_archive = archive_dir / "nhac_hieu_doi_mo_48kHz.mp3"
    m4a_archive = archive_dir / "nhac_hieu_doi_mo_48kHz.m4a"

    sf.write(str(wav_master), audio, SR, subtype="PCM_24")
    sf.write(str(mp3_web), audio, SR, format="MP3")
    sf.write(str(mp3_archive), audio, SR, format="MP3")

    if Path("/usr/bin/afconvert").exists():
        subprocess.run(
            [
                "/usr/bin/afconvert",
                "-f",
                "m4af",
                "-d",
                "aac",
                "-b",
                "192000",
                str(wav_master),
                str(m4a_archive),
            ],
            check=True,
        )

    active_end = int((DURATION_SEC - 0.40) * SR)
    rms_all = 20.0 * math.log10(math.sqrt(float(np.mean(audio[:active_end] ** 2)) + 1e-12))
    peak_db = 20.0 * math.log10(float(np.max(np.abs(audio))) + 1e-12)
    tail_db = 20.0 * math.log10(float(np.max(np.abs(audio[-int(0.32 * SR):]))) + 1e-12)

    print("=== KIỂM ĐỊNH ÂM HỌC NHẠC HIỆU ĐỒI MƠ (v2 Physical Modelling) ===")
    print(f"Thời lượng      : {audio.shape[0] / SR:.2f} giây ({SR} Hz Stereo)")
    print(f"Active RMS      : {rms_all:.2f} dBFS (chuẩn êm trước giọng đọc -20.5 dBFS)")
    print(f"True Peak       : {peak_db:.2f} dBFS (crest factor tự nhiên của đàn dây thật)")
    print(f"Khoảng thở cuối : {tail_db:.1f} dBFS (0.40s tĩnh lặng trước câu đầu tiên)")
    for p in [wav_master, mp3_web, mp3_archive, m4a_archive]:
        if p.exists():
            print(f"Đã xuất         : {p.relative_to(repo_root)} ({p.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
