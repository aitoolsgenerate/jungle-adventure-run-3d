import { GameSettings } from './types';

export class JungleAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private musicPlaying = false;
  private coinStreak = 0;
  private lastCoinTime = 0;

  private soundEnabled = true;
  private musicVolume = 0.45;
  private sfxVolume = 0.75;

  public applySettings(settings: GameSettings) {
    this.soundEnabled = settings.soundEnabled;
    this.musicVolume = settings.musicVolume;
    this.sfxVolume = settings.sfxVolume;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.soundEnabled ? this.musicVolume * 0.32 : 0,
        this.ctx.currentTime,
        0.04,
      );
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(
        this.soundEnabled ? this.sfxVolume : 0,
        this.ctx.currentTime,
        0.04,
      );
    }
  }

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.soundEnabled ? this.musicVolume * 0.32 : 0;
      this.sfxGain.gain.value = this.soundEnabled ? this.sfxVolume : 0;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public startMusic() {
    this.unlock();
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.step = 0;

    const tempoMs = 155; // ~193 eighth-notes/min energetic jungle adventure pulse
    const bassPattern = [110, 0, 110, 130.81, 146.83, 0, 164.81, 130.81];
    const marimbaNotes = [440, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25];

    const tick = () => {
      if (!this.musicPlaying || !this.ctx || !this.musicGain) return;
      if (!this.soundEnabled || this.musicVolume <= 0.01) {
        this.musicTimer = window.setTimeout(tick, tempoMs);
        return;
      }
      const now = this.ctx.currentTime;
      const idx = this.step % 16;

      // Tribal drum kick on beats 0, 4, 8, 10, 12
      if (idx === 0 || idx === 4 || idx === 8 || idx === 10 || idx === 12) {
        this.playDrum(now, idx === 0 || idx === 8 ? 115 : 88, 0.16, idx === 0 ? 0.5 : 0.35);
      }
      // Shaker percussion on off-beats
      if (idx % 2 === 1) {
        this.playShaker(now, 0.04, 0.08);
      }
      // Warm bass pulse
      const bassFreq = bassPattern[idx % bassPattern.length];
      if (bassFreq > 0 && idx % 2 === 0) {
        this.playTone(now, bassFreq, 'triangle', 0.14, 0.22, this.musicGain);
      }
      // Jungle marimba melody
      if (idx % 2 === 0 || idx === 7 || idx === 15) {
        const note = marimbaNotes[(idx + Math.floor(this.step / 16) * 2) % marimbaNotes.length];
        this.playTone(now, note, 'sine', 0.12, 0.18, this.musicGain);
      }

      this.step++;
      this.musicTimer = window.setTimeout(tick, tempoMs);
    };

    tick();
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playCoin() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    if (now - this.lastCoinTime < 0.45) {
      this.coinStreak = Math.min(this.coinStreak + 1, 8);
    } else {
      this.coinStreak = 0;
    }
    this.lastCoinTime = now;

    const base = 880 * Math.pow(1.06, this.coinStreak);
    this.playTone(now, base, 'sine', 0.07, 0.25, this.sfxGain);
    this.playTone(now + 0.045, base * 1.5, 'triangle', 0.1, 0.2, this.sfxGain);
  }

  public playLaneSwitch() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.07);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playJump() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.16);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playSlide() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playShaker(now, 0.22, 0.25, this.sfxGain);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.2);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playPowerUp() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      if (this.sfxGain) {
        this.playTone(now + i * 0.055, freq, 'triangle', 0.14, 0.24, this.sfxGain);
      }
    });
  }

  public playShieldBreak() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playTone(now, 660, 'sawtooth', 0.12, 0.2, this.sfxGain);
    this.playTone(now + 0.06, 330, 'triangle', 0.18, 0.22, this.sfxGain);
  }

  public playMonsterRoar() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.45);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playCollision() {
    if (!this.soundEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playDrum(now, 140, 0.35, 0.65, this.sfxGain);
    this.playShaker(now, 0.24, 0.38, this.sfxGain);
  }

  private playTone(
    startTime: number,
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    dest: AudioNode,
  ) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(volume, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playDrum(
    startTime: number,
    startFreq: number,
    duration: number,
    volume: number,
    dest?: AudioNode,
  ) {
    if (!this.ctx || (!dest && !this.musicGain)) return;
    const target = dest ?? this.musicGain!;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(38, startTime + duration);
    g.gain.setValueAtTime(volume, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(g);
    g.connect(target);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playShaker(
    startTime: number,
    duration: number,
    volume: number,
    dest?: AudioNode,
  ) {
    if (!this.ctx || (!dest && !this.musicGain)) return;
    const target = dest ?? this.musicGain!;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    noise.connect(filter);
    filter.connect(g);
    g.connect(target);
    noise.start(startTime);
  }

  public dispose() {
    this.stopMusic();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
