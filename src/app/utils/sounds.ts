// Simple sound effect system using Web Audio API

class SoundEffects {
  private audioContext: AudioContext | null = null;
  private enabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3) {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  win() {
    if (!this.audioContext) return;
    // Upward arpeggio
    this.playTone(523.25, 0.1, 'sine', 0.2); // C5
    setTimeout(() => this.playTone(659.25, 0.1, 'sine', 0.2), 80); // E5
    setTimeout(() => this.playTone(783.99, 0.15, 'sine', 0.25), 160); // G5
  }

  blackjack() {
    if (!this.audioContext) return;
    // Triumphant fanfare
    this.playTone(523.25, 0.1, 'square', 0.15); // C5
    setTimeout(() => this.playTone(659.25, 0.1, 'square', 0.15), 60); // E5
    setTimeout(() => this.playTone(783.99, 0.1, 'square', 0.15), 120); // G5
    setTimeout(() => this.playTone(1046.5, 0.2, 'square', 0.2), 180); // C6
  }

  loss() {
    if (!this.audioContext) return;
    // Downward slide
    this.playTone(392, 0.08, 'sine', 0.15); // G4
    setTimeout(() => this.playTone(329.63, 0.08, 'sine', 0.15), 70); // E4
    setTimeout(() => this.playTone(261.63, 0.15, 'sine', 0.2), 140); // C4
  }

  push() {
    if (!this.audioContext) return;
    // Neutral beep
    this.playTone(440, 0.15, 'triangle', 0.2); // A4
  }

  chips() {
    if (!this.audioContext) return;
    // Quick clicking sounds
    this.playTone(800, 0.03, 'square', 0.1);
    setTimeout(() => this.playTone(900, 0.03, 'square', 0.1), 40);
    setTimeout(() => this.playTone(850, 0.03, 'square', 0.1), 80);
  }

  bet() {
    if (!this.audioContext) return;
    // Chip sound
    this.playTone(600, 0.05, 'triangle', 0.15);
    setTimeout(() => this.playTone(700, 0.05, 'triangle', 0.12), 40);
  }

  fold() {
    if (!this.audioContext) return;
    // Soft whoosh
    this.playTone(200, 0.1, 'sawtooth', 0.1);
  }

  call() {
    if (!this.audioContext) return;
    // Confident beep
    this.playTone(550, 0.08, 'sine', 0.15);
    setTimeout(() => this.playTone(650, 0.08, 'sine', 0.15), 60);
  }
}

export const sounds = new SoundEffects();
