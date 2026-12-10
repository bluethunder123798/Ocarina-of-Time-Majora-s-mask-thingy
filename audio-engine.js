class ZeldaSynthEngine {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.breathGain = null;
    this.instrument = "ocarina";
    this.modifiers = { flat: false, sharp: false, octave: false };
    this.pitchBendSemis = 0;
    this.vibratoDepth = 0;
    this.activeVoices = new Map();
  }

  ensureAudio() {
    if (!this.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AC();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0.7;
      this.breathGain = this.audioCtx.createGain();
      this.breathGain.gain.value = 1.0;
      this.breathGain.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  }

  computeFrequency(baseFreq) {
    let semiOffset = this.pitchBendSemis;
    if (this.modifiers.flat) semiOffset -= 1;
    if (this.modifiers.sharp) semiOffset += 1;
    if (this.modifiers.octave) semiOffset += 12;
    return baseFreq * Math.pow(2, semiOffset / 12);
  }

  startNote(keyId) {
    this.ensureAudio();
    if (this.activeVoices.has(keyId)) return false;
    const noteDef = BASE_NOTES[keyId];
    if (!noteDef) return false;

    const now = this.audioCtx.currentTime;
    const freq = this.computeFrequency(noteDef.freq);

    const osc1 = this.audioCtx.createOscillator();
    const osc2 = this.audioCtx.createOscillator();
    const voiceGain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();

    const lfo = this.audioCtx.createOscillator();
    const lfoGain = this.audioCtx.createGain();
    lfo.frequency.value = 5.5 + this.vibratoDepth * 4;
    lfoGain.gain.value = 2 + this.vibratoDepth * 14;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);
    lfo.start(now);

    if (this.instrument === "ocarina") {
      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      const subGain = this.audioCtx.createGain();
      subGain.gain.value = 0.08;
      filter.type = "lowpass";
      filter.frequency.value = 1800;
      osc1.connect(filter);
      osc2.connect(subGain);
      subGain.connect(filter);
      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.38, now + 0.04);
      voiceGain.gain.exponentialRampToValueAtTime(0.0008, now + 10.0);
    } else if (this.instrument === "deku") {
      osc1.type = "sawtooth";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 1.004, now);
      filter.type = "bandpass";
      filter.frequency.value = freq * 2.2;
      filter.Q.value = 2.4;
      osc1.connect(filter);
      osc2.connect(filter);
      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.28, now + 0.03);
      voiceGain.gain.exponentialRampToValueAtTime(0.0008, now + 10.0);
    } else if (this.instrument === "goron") {
      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq * 1.45, now);
      osc1.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.14);
      osc2.frequency.setValueAtTime(freq * 0.75, now);
      filter.type = "lowpass";
      filter.frequency.value = 650;
      osc1.connect(filter);
      osc2.connect(filter);
      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.55, now + 0.01);
      voiceGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
    } else if (this.instrument === "zora") {
      osc1.type = "sawtooth";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 0.998, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.exponentialRampToValueAtTime(750, now + 1.8);
      osc1.connect(filter);
      osc2.connect(filter);
      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.34, now + 0.015);
      voiceGain.gain.exponentialRampToValueAtTime(0.0008, now + 10.0);
    }

    filter.connect(voiceGain);
    voiceGain.connect(this.breathGain);

    osc1.start(now);
    osc2.start(now);

    this.activeVoices.set(keyId, { osc1, osc2, lfo, lfoGain, voiceGain, baseFreq: noteDef.freq });
    return true;
  }

  stopNote(keyId) {
    const v = this.activeVoices.get(keyId);
    if (!v || !this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    v.voiceGain.gain.cancelScheduledValues(now);
    v.voiceGain.gain.setValueAtTime(Math.max(v.voiceGain.gain.value, 0.001), now);
    v.voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    setTimeout(() => {
      try { v.osc1.stop(); v.osc2.stop(); v.lfo.stop(); } catch (_) {}
    }, 200);
    this.activeVoices.delete(keyId);
  }

  updateActivePitches() {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    this.activeVoices.forEach((v) => {
      const target = this.computeFrequency(v.baseFreq);
      v.osc1.frequency.setTargetAtTime(target, now, 0.02);
      if (this.instrument === "ocarina") {
        v.osc2.frequency.setTargetAtTime(target * 2, now, 0.02);
      } else {
        v.osc2.frequency.setTargetAtTime(target, now, 0.02);
      }
      v.lfo.frequency.setTargetAtTime(5.5 + this.vibratoDepth * 4, now, 0.03);
      v.lfoGain.gain.setTargetAtTime(2 + this.vibratoDepth * 14, now, 0.03);
    });
  }
}
