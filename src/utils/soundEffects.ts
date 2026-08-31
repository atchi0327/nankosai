/**
 * SoundManager - Audio completely disabled / safe noop as requested.
 */
class SoundManager {
  playStampSuccess() {}
  playCongestionUpdate() {}
  playEmergencyAlert() {}
  playPop() {}
  playClick() {}
  playHeart() {}
  playLoginSuccess() {}
  playToggle() {}
  playCelebration() {}
}

export const soundManager = new SoundManager();


