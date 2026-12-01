export function createAudio() {
  let context = null;

  function ensure() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, duration, type = 'sine', gain = 0.045, slide = 0) {
    const audio = ensure();
    if (!audio) return;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);
    if (slide) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), audio.currentTime + duration);
    }
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + duration);
  }

  return {
    unlock() {
      ensure();
    },
    collect(chain) {
      tone(520 + chain * 34, 0.09, 'triangle', 0.04, 180);
    },
    shatter() {
      tone(190, 0.16, 'sawtooth', 0.045, -120);
    },
    hit() {
      tone(110, 0.28, 'square', 0.055, -60);
    },
    wave() {
      tone(392, 0.12, 'triangle', 0.045, 0);
      window.setTimeout(() => tone(587, 0.16, 'triangle', 0.045, 0), 90);
    },
  };
}
