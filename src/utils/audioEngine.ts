interface ActiveVoiceNode {
  oscillator: OscillatorNode;
  gainNode: GainNode;
  frequency: number;
  volume: number;
}

export class PureIntonationAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeVoices: Map<string, ActiveVoiceNode> = new Map();
  private isPlaying = false;
  private masterVolume = 0.3; // Default 30%

  public getAudioContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.masterVolume, now, 0.02);
    }
  }

  public syncVoices(
    tonesList: Array<{
      id: string;
      frequency: number;
      volume: number;
      active: boolean;
    }>
  ): void {
    if (!this.isPlaying) return;

    const ctx = this.getAudioContext();
    const now = ctx.currentTime;
    const activeIds = new Set<string>();

    for (const item of tonesList) {
      if (item.active && item.volume > 0.001) {
        activeIds.add(item.id);
        const existing = this.activeVoices.get(item.id);

        if (existing) {
          existing.oscillator.frequency.setTargetAtTime(item.frequency, now, 0.02);
          existing.gainNode.gain.setTargetAtTime(item.volume, now, 0.02);
          existing.frequency = item.frequency;
          existing.volume = item.volume;
        } else {
          // Triangle wave only as specified
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(item.frequency, now);

          // Smooth fade in
          gain.gain.setValueAtTime(0, now);
          gain.gain.setTargetAtTime(item.volume, now, 0.03);

          osc.connect(gain);
          if (this.masterGain) {
            gain.connect(this.masterGain);
          }

          osc.start(now);
          this.activeVoices.set(item.id, {
            oscillator: osc,
            gainNode: gain,
            frequency: item.frequency,
            volume: item.volume,
          });
        }
      } else {
        this.stopVoice(item.id);
      }
    }

    // Stop removed voices
    for (const [id] of this.activeVoices) {
      if (!activeIds.has(id)) {
        this.stopVoice(id);
      }
    }
  }

  private stopVoice(id: string): void {
    const node = this.activeVoices.get(id);
    if (!node || !this.ctx) return;

    const now = this.ctx.currentTime;
    node.gainNode.gain.setTargetAtTime(0.0001, now, 0.02);

    setTimeout(() => {
      try {
        node.oscillator.stop();
        node.oscillator.disconnect();
        node.gainNode.disconnect();
      } catch {
        // Ignored
      }
      this.activeVoices.delete(id);
    }, 60);
  }

  public start(
    tonesList: Array<{
      id: string;
      frequency: number;
      volume: number;
      active: boolean;
    }>
  ): void {
    this.isPlaying = true;
    this.syncVoices(tonesList);
  }

  public stop(): void {
    this.isPlaying = false;
    for (const [id] of this.activeVoices) {
      this.stopVoice(id);
    }
  }

  public playTonePreview(frequency: number, durationMs = 500): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.setTargetAtTime(this.masterVolume * 0.9, now, 0.01);
      gain.gain.setTargetAtTime(0.0001, now + durationMs / 1000 - 0.05, 0.03);

      osc.connect(gain);
      if (this.masterGain) {
        gain.connect(this.masterGain);
      } else {
        gain.connect(ctx.destination);
      }

      osc.start(now);
      setTimeout(() => {
        try {
          osc.stop();
          osc.disconnect();
          gain.disconnect();
        } catch {
          // Ignored
        }
      }, durationMs + 80);
    } catch {
      // Ignored
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const audioEngine = new PureIntonationAudioEngine();

// Cookie Storage Helper for Master Volume
export function saveVolumeCookie(volume: number): void {
  try {
    document.cookie = `harmony_volume=${volume.toFixed(2)}; path=/; max-age=31536000; SameSite=Lax`;
    localStorage.setItem('harmony_volume', volume.toFixed(2));
  } catch {
    // Fallback if blocked
  }
}

export function loadVolumeCookie(): number {
  try {
    // Try cookie first
    const match = document.cookie.match(/(?:^|; )harmony_volume=([^;]*)/);
    if (match && match[1]) {
      const parsed = parseFloat(match[1]);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) return parsed;
    }
    // Fallback to localStorage
    const local = localStorage.getItem('harmony_volume');
    if (local) {
      const parsed = parseFloat(local);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) return parsed;
    }
  } catch {
    // Fallback
  }
  return 0.3; // Default 30%
}
