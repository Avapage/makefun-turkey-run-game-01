// All sound is synthesised with WebAudio: no audio files, no network.
// A gobble is two quick descending blips; a pickup is a bright chirp;
// a hit is a low thud; escape is a little fanfare, being caught a sad slide.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    gobble() {
      tone(520, 0.09, 'square', 0.12, 0, 300);
      tone(420, 0.09, 'square', 0.12, 0.1, 240);
    },
    pickup() {
      tone(880, 0.08, 'sine', 0.14, 0, 1320);
    },
    jump() {
      tone(300, 0.12, 'sine', 0.08, 0, 620);
    },
    hit() {
      tone(160, 0.22, 'sawtooth', 0.16, 0, 55);
      tone(90, 0.25, 'triangle', 0.14, 0.02, 45);
    },
    caught() {
      tone(392, 0.22, 'sawtooth', 0.12, 0, 370);
      tone(330, 0.22, 'sawtooth', 0.12, 0.22, 310);
      tone(262, 0.45, 'sawtooth', 0.12, 0.44, 180);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.11));
    },
  };
}
