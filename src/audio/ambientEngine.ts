/**
 * Real-file ambient audio engine.
 *
 * Expected files:
 *   public/audio/teashop-ambience.mp3
 *   public/audio/highway-sound.mp3
 *   public/audio/night-sound.mp3
 *
 * These are loaded by URL, so they must NOT be imported from src/.
 */

class ChaiTapriAmbienceEngine {
  private audio: HTMLAudioElement | null = null;
  private volume = 0.35;
  private theme: 'night_tapri' | 'monsoon_chai' | 'busy_roadside' = 'night_tapri';
  private isRunning = false;

  private sourceForTheme(theme: typeof this.theme): string {
    switch (theme) {
      case 'monsoon_chai':
        return '/audio/teashop-ambience.mp3';
      case 'busy_roadside':
        return '/audio/highway-sound.mp3';
      case 'night_tapri':
      default:
        return '/audio/teashop-ambience.mp3';
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audio) this.audio.volume = this.volume;
  }

  public setTheme(newTheme: typeof this.theme) {
    const changed = this.theme !== newTheme;
    this.theme = newTheme;
    if (this.isRunning && changed) {
      this.loadAndPlay();
    }
  }

  private loadAndPlay() {
    this.stop(false);
    const src = this.sourceForTheme(this.theme);
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = this.volume;
    audio.addEventListener('error', () => {
      if (src !== '/audio/teashop-ambience.mp3') {
        // Fallback to existing teashop-ambience.mp3
        audio.src = '/audio/teashop-ambience.mp3';
        audio.load();
        void audio.play().catch(() => {});
      }
    });
    this.audio = audio;
    this.isRunning = true;
    void audio.play().catch((err) => {
      // Browser autoplay policy: playback must be started from a user gesture.
      console.warn('Ambient audio playback was blocked until user interaction.', err);
    });
  }

  public start(
    volume = 0.45,
    theme: typeof this.theme = 'night_tapri'
  ) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.theme = theme;
    this.isRunning = true;

    if (this.audio) {
      this.audio.volume = this.volume;
      if (!this.audio.paused) return;
      void this.audio.play().catch(() => {});
      return;
    }

    this.loadAndPlay();
  }

  public playDistantHorn() {
    // Real highway/road ambience already contains environmental traffic.
    // Kept as a no-op for compatibility with existing callers.
  }

  public playGlassClink() {
    // Real teashop ambience already contains kettle/glass sounds.
  }

  public playRadioTuningStatic() {
    // Intentionally no synthetic sound: radio UI can remain silent while
    // the selected real ambience track continues playing.
  }

  public stop(closeContext = true) {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio.src = '';
      this.audio.load();
      this.audio = null;
    }
    this.isRunning = false;
  }
}

export const ambientEngine = new ChaiTapriAmbienceEngine();
