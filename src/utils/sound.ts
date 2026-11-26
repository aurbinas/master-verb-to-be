// Subtle synthesized sound effects via Web Audio API (no external audio files)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    startTimeOffset = 0,
    type: OscillatorType = 'sine',
    peakGain = 0.1
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSuccess() {
    // Crisp ascending two-note chime (C5 -> E5)
    this.playTone(523.25, 0.12, 0, 'triangle', 0.09);
    this.playTone(659.25, 0.2, 0.08, 'triangle', 0.1);
  }

  public playError() {
    // Gentle low two-step soft tone (E4 -> C4)
    this.playTone(329.63, 0.12, 0, 'sine', 0.07);
    this.playTone(261.63, 0.2, 0.09, 'sine', 0.08);
  }

  public playLevelUp() {
    // Celebratory 4-note major arpeggio (C5 - E5 - G5 - C6)
    this.playTone(523.25, 0.12, 0, 'triangle', 0.09);
    this.playTone(659.25, 0.12, 0.09, 'triangle', 0.09);
    this.playTone(783.99, 0.14, 0.18, 'triangle', 0.1);
    this.playTone(1046.5, 0.34, 0.27, 'triangle', 0.11);
  }

  public playTileTap() {
    this.playTone(440, 0.05, 0, 'sine', 0.04);
  }

  public playTick() {
    this.playTone(880, 0.04, 0, 'sine', 0.035);
  }

  public playLaserHit(combo = 1) {
    const semitoneBoost = Math.min(combo - 1, 8) * 35;
    this.playTone(480 + semitoneBoost, 0.08, 0, 'triangle', 0.085);
    this.playTone(720 + semitoneBoost, 0.14, 0.04, 'triangle', 0.095);
  }

  public playWaveUp() {
    this.playTone(587.33, 0.1, 0, 'triangle', 0.08);
    this.playTone(739.99, 0.1, 0.08, 'triangle', 0.08);
    this.playTone(880, 0.22, 0.16, 'triangle', 0.1);
  }
}

export const soundEngine = new SoundEngine();
