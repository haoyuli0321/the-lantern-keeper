// Synthesised sound, no audio files: short WebAudio blips for clicks, pickups, pouring,
// a match strike and the lamp catching. The context is created on the first user gesture,
// so the page never tries to play before the browser allows it.
export function createAudio() {
  let context = null;
  let muted = false;

  function unlock() {
    if (context !== null) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) context = new AudioContext();
    } catch {
      context = null;
    }
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = 0) {
    if (context === null || muted) return;
    const start = context.currentTime + when;
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp);
    amp.connect(context.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  const sounds = {
    click() { tone(660, 0.07, 'triangle', 0.12); },
    pickup() { tone(523, 0.1, 'triangle', 0.14); tone(784, 0.16, 'triangle', 0.14, 0.08); },
    talk() { tone(392, 0.09, 'sine', 0.1); tone(330, 0.12, 'sine', 0.1, 0.09); },
    fill() { tone(300, 0.12, 'sine', 0.12, 0, 180); tone(240, 0.12, 'sine', 0.12, 0.14, 150); tone(190, 0.16, 'sine', 0.12, 0.28, 120); },
    strike() { tone(1800, 0.05, 'square', 0.05); tone(1200, 0.08, 'sawtooth', 0.05, 0.05, 700); },
    light() { tone(220, 0.5, 'sine', 0.14, 0, 440); tone(330, 0.7, 'triangle', 0.1, 0.1, 660); tone(523, 0.9, 'sine', 0.08, 0.25); },
  };

  return {
    unlock,
    play(name) {
      unlock();
      if (context !== null && context.state === 'suspended') context.resume().catch(() => {});
      if (sounds[name]) sounds[name]();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
  };
}
