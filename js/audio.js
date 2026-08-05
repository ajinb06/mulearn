/* ==========================================================================
   μLearn SBC Audio Engine (Web Audio API Synthesizer)
   ========================================================================== */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.sfxVolume = 0.8;
    this.musicVolume = 0.5;
    this.bgmTimer = null;
    this.isPlayingBgm = false;
    this.unlocked = false;

    this.setupUnlockListeners();
  }

  setupUnlockListeners() {
    const unlock = () => {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          this.unlocked = true;
        });
      } else {
        this.unlocked = true;
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  toggleMute() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopBGM();
    return !this.enabled;
  }

  playTone(freq, type = 'square', duration = 0.1, startDelay = 0, volMultiplier = 1) {
    if (!this.enabled || !this.ctx) return;
    this.init();

    try {
      const now = this.ctx.currentTime + startDelay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      const finalVol = Math.max(0.0001, this.sfxVolume * volMultiplier * 0.12);
      gain.gain.setValueAtTime(finalVol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      // Audio error fallback
    }
  }

  playJump() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);

      gain.gain.setValueAtTime(this.sfxVolume * 0.15, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch(e) {}
  }

  playPickup() {
    this.playTone(523.25, 'triangle', 0.08, 0);
    this.playTone(659.25, 'triangle', 0.08, 0.06);
    this.playTone(783.99, 'triangle', 0.14, 0.12);
  }

  playHit() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(50, now + 0.2);

      gain.gain.setValueAtTime(this.sfxVolume * 0.2, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch(e) {}
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((note, idx) => {
      this.playTone(note, 'square', 0.18, idx * 0.12, 1.2);
    });
  }

  playClick() {
    this.playTone(750, 'square', 0.04);
  }

  startBGM() {
    if (this.isPlayingBgm) return;
    this.init();
    this.isPlayingBgm = true;

    const melody = [
      261.63, 329.63, 392.00, 523.25,
      349.23, 440.00, 523.25, 698.46,
      392.00, 493.88, 587.33, 783.99,
      261.63, 392.00, 523.25, 329.63
    ];
    let noteIdx = 0;

    this.bgmTimer = setInterval(() => {
      if (!this.enabled || !this.isPlayingBgm) return;
      const freq = melody[noteIdx % melody.length];
      this.playTone(freq, 'triangle', 0.14, 0, this.musicVolume * 0.4);
      noteIdx++;
    }, 240);
  }

  stopBGM() {
    this.isPlayingBgm = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  toggleSound(enable) {
    this.enabled = enable;
    if (!enable) this.stopBGM();
  }
}

window.soundEngine = new SoundEngine();
