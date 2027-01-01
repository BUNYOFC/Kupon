// Placeholder sounds, made in code. Browsers only allow sound after the first touch.
export class GameAudio {
  constructor() { this.volumes = { music: 0, sfx: 0 }; }

  unlock() {
    if (this.context) { if (this.context.state === 'suspended') this.context.resume(); return; }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    this.context = new Context();
    this.music = this.bus();
    this.sfx = this.bus();
    this.setVolumes(this.volumes);
    const loop = this.context.createBufferSource();
    loop.buffer = this.pad();
    loop.loop = true;
    loop.connect(this.music);
    loop.start();
  }

  setVolumes(volumes) {
    this.volumes = volumes;
    if (!this.context) return;
    this.music.gain.value = (volumes.music / 10) ** 2;
    this.sfx.gain.value = (volumes.sfx / 10) ** 2;
  }

  pause(hidden) { if (this.context) hidden ? this.context.suspend() : this.context.resume(); }

  play(name) {
    if (!this.context) return;
    const t = this.context.currentTime;
    if (name === 'click') this.tone(880, 1320, 0.09, 0.4, t);
    if (name === 'back') this.tone(520, 390, 0.11, 0.35, t);
    if (name === 'denied') { this.tone(185, 180, 0.2, 0.25, t); this.tone(196, 190, 0.2, 0.25, t); }
    if (name === 'reward') [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.5, 0.2, t + i * 0.09));
    if (name === 'swing') this.noise(t);
  }

  bus() { const g = this.context.createGain(); g.connect(this.context.destination); return g; }

  tone(from, to, seconds, gain, at) {
    const o = this.context.createOscillator(), g = this.context.createGain();
    o.frequency.setValueAtTime(from, at);
    o.frequency.linearRampToValueAtTime(to, at + seconds);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, at + seconds);
    o.connect(g).connect(this.sfx);
    o.start(at);
    o.stop(at + seconds);
  }

  noise(at) {
    const rate = this.context.sampleRate, buffer = this.context.createBuffer(1, rate * 0.28, rate), d = buffer.getChannelData(0);
    for (let i = 0, smooth = 0; i < d.length; i++) {
      const t = i / d.length;
      smooth += (Math.random() * 2 - 1 - smooth) * (0.05 + 0.2 * t);
      d[i] = smooth * Math.sin(Math.PI * t);
    }
    const s = this.context.createBufferSource();
    s.buffer = buffer;
    s.connect(this.sfx);
    s.start(at);
  }

  /** Four slow chords; the tails wrap around so the loop has no click. */
  pad() {
    const rate = 11025, length = 4 * rate, tail = 1.5;
    const buffer = this.context.createBuffer(1, length * 4, rate), d = buffer.getChannelData(0);
    [[110, 220, 261.6, 329.6], [87.3, 174.6, 220, 261.6], [130.8, 196, 261.6, 329.6], [98, 196, 246.9, 293.7]].forEach((chord, c) => {
      for (let i = 0; i < length + tail * rate; i++) {
        const t = i / rate, envelope = Math.min(1, t / tail, (4 + tail - t) / tail);
        let v = 0;
        for (const f of chord) v += Math.sin(2 * Math.PI * f * t);
        d[(c * length + i) % d.length] += v * envelope * 0.08;
      }
    });
    return buffer;
  }
}
