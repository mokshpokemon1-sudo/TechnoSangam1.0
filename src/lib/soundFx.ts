class SoundSystem {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.isMuted) return null;
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch (e) {
      console.warn("Web Audio not supported", e);
      return null;
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Futuristic sci-fi boot-up sound sequence:
   * 1. Sub-bass powerup filter sweep
   * 2. Rapid digital telemetry scan chirps
   * 3. Resonant harmonic crystalline confirmation chord
   */
  public playBootSequence() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Sub-bass power-up sweep
    try {
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const filter1 = ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(80, now);
      osc1.frequency.exponentialRampToValueAtTime(340, now + 0.6);

      filter1.type = 'lowpass';
      filter1.frequency.setValueAtTime(200, now);
      filter1.frequency.exponentialRampToValueAtTime(1400, now + 0.6);

      gain1.gain.setValueAtTime(0.001, now);
      gain1.gain.linearRampToValueAtTime(0.18, now + 0.15);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      osc1.connect(filter1);
      filter1.connect(gain1);
      gain1.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.75);
    } catch (e) {
      console.warn("Boot audio stage 1 error:", e);
    }

    // 2. High-tech telemetry data scan beeps
    const chirpPitches = [980, 1310, 1750, 2200];
    chirpPitches.forEach((freq, idx) => {
      try {
        const chirpTime = now + 0.22 + idx * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, chirpTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.3, chirpTime + 0.05);

        gain.gain.setValueAtTime(0.001, chirpTime);
        gain.gain.linearRampToValueAtTime(0.08, chirpTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, chirpTime + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(chirpTime);
        osc.stop(chirpTime + 0.06);
      } catch (e) {}
    });

    // 3. Final resonant harmonic confirmation chime
    const confirmTime = now + 0.82;
    const chimePitches = [587.33, 880, 1174.66]; // D5, A5, D6 harmonic chord
    chimePitches.forEach((freq, idx) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, confirmTime);

        gain.gain.setValueAtTime(0.001, confirmTime);
        gain.gain.linearRampToValueAtTime(0.11 / (idx + 1), confirmTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, confirmTime + 0.85);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(confirmTime);
        osc.stop(confirmTime + 0.9);
      } catch (e) {}
    });
  }

  // Futuristic mode change chirp
  public playModeBlip() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(1450, now + 0.07);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) {}
  }

  // Tactile button click / toggle sound
  public playClick(highPitch: boolean = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      const freq = highPitch ? 1100 : 750;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + 0.04);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }

  // Camera start / hardware activation sound
  public playCameraStart() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [523.25, 659.25, 783.99, 1046.50]; // Ascending C Major chord
    freqs.forEach((f, i) => {
      try {
        const t = now + i * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.07, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.13);
      } catch (e) {}
    });
  }
}

export const soundFx = new SoundSystem();
