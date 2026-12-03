// Tiny synthesised sounds (WebAudio, no audio files): a tick per letter, a bright two-note
// chime for a fused word, a low buzz for a miss, a short fanfare for the lab report. Everything
// is guarded: no AudioContext, no sound, no crash.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    } catch {
      return null;
    }
    return context;
  }

  function tone(frequency, seconds, type, gainValue, delay = 0) {
    if (muted) return;
    const audio = ensure();
    if (audio === null) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(gainValue, audio.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + delay + seconds);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(audio.currentTime + delay);
      oscillator.stop(audio.currentTime + delay + seconds);
    } catch {
      // Sound is garnish: a failure here must never stop the game.
    }
  }

  return {
    tick() {
      tone(660, 0.05, 'square', 0.03);
    },
    fused() {
      tone(523, 0.12, 'sine', 0.08);
      tone(784, 0.18, 'sine', 0.08, 0.09);
    },
    miss() {
      tone(160, 0.18, 'sawtooth', 0.05);
    },
    fanfare() {
      tone(523, 0.14, 'sine', 0.08);
      tone(659, 0.14, 'sine', 0.08, 0.12);
      tone(784, 0.22, 'sine', 0.08, 0.24);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
