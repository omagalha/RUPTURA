// Sons 100% sintetizados via WebAudio — nenhum arquivo de áudio, nenhum custo.
// O contexto só nasce depois de um gesto do jogador (regra dos navegadores).
type Tone = { f: number; f2?: number; t?: OscillatorType; d: number; g?: number; delay?: number };
const KEY = 'ruptura.sound.v1';
class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  enabled = true;
  onMute = () => {};
  constructor() {
    try { this.enabled = localStorage.getItem(KEY) !== 'off'; } catch { /* sem storage */ }
    const unlock = () => this.ensure();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
  }
  private ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }
  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem(KEY, this.enabled ? 'on' : 'off'); } catch { /* ok */ }
    if (this.enabled) { this.ensure(); this.ui(); } else this.onMute();
    return this.enabled;
  }
  private tone({ f, f2, t = 'sine', d, g = 0.2, delay = 0 }: Tone) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = t;
    osc.frequency.setValueAtTime(f, t0);
    if (f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + d);
    gain.gain.setValueAtTime(g, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + d + 0.02);
  }
  private noise(d: number, g = 0.15, freq = 1200, delay = 0) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * d));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(g, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }
  private voices = new Map<string, Promise<AudioBuffer | null>>();
  private speaking: AudioBufferSourceNode | null = null;
  loadVoice(name: string) {
    this.ensure();
    const ctx = this.ctx;
    if (!ctx) return Promise.resolve(null);
    let p = this.voices.get(name);
    if (!p) {
      p = fetch(import.meta.env.BASE_URL + 'voz/' + name + '.mp3')
        .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
        .then(b => ctx.decodeAudioData(b))
        .catch(() => { this.voices.delete(name); return null; });
      this.voices.set(name, p);
    }
    return p;
  }
  // Toca a fala e baixa os efeitos enquanto ela dura. Devolve a duração, ou 0 se não tocou.
  async playVoice(name: string, stillWanted: () => boolean) {
    const buffer = await this.loadVoice(name);
    if (!buffer || !this.ctx || !this.master || !this.enabled || !stillWanted()) return 0;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.ctx.destination);
    this.master.gain.setTargetAtTime(0.2, this.ctx.currentTime, 0.05);
    src.onended = () => { if (this.speaking === src) { this.speaking = null; this.unduck(); } };
    this.speaking = src;
    src.start();
    return buffer.duration;
  }
  stopVoice() { const s = this.speaking; this.speaking = null; if (s) { try { s.stop(); } catch { /* já parou */ } this.unduck(); } }
  private unduck() { if (this.ctx && this.master) this.master.gain.setTargetAtTime(0.5, this.ctx.currentTime, 0.12); }
  ui() { this.tone({ f: 660, f2: 880, t: 'triangle', d: 0.07, g: 0.08 }); }
  swing(step = 0) { this.noise(0.12, 0.1 + step * 0.03, 900 + step * 350); }
  hit(step = 0) {
    this.noise(0.09, 0.22, 500);
    this.tone({ f: 190 + step * 40, f2: 70, t: 'square', d: 0.1, g: 0.12 });
  }
  perfect() { this.tone({ f: 880, f2: 1760, t: 'triangle', d: 0.16, g: 0.15 }); this.tone({ f: 1318, t: 'sine', d: 0.3, g: 0.1, delay: 0.06 }); }
  blocked() { this.tone({ f: 1250, f2: 900, t: 'square', d: 0.12, g: 0.08 }); this.noise(0.06, 0.08, 2600); }
  hurt() { this.tone({ f: 220, f2: 90, t: 'sawtooth', d: 0.18, g: 0.16 }); }
  dodge() { this.noise(0.16, 0.07, 700); }
  kill() {
    this.tone({ f: 320, f2: 60, t: 'sawtooth', d: 0.35, g: 0.14 });
    this.tone({ f: 880, f2: 1320, t: 'triangle', d: 0.22, g: 0.1, delay: 0.08 });
  }
  aggro() { this.tone({ f: 392, t: 'square', d: 0.09, g: 0.07 }); this.tone({ f: 311, t: 'square', d: 0.12, g: 0.07, delay: 0.1 }); }
  pickup() { this.tone({ f: 784, t: 'triangle', d: 0.1, g: 0.12 }); this.tone({ f: 1175, t: 'triangle', d: 0.16, g: 0.12, delay: 0.07 }); }
  coin() { this.tone({ f: 988, t: 'square', d: 0.07, g: 0.06 }); this.tone({ f: 1319, t: 'square', d: 0.18, g: 0.06, delay: 0.06 }); }
  potion() { this.tone({ f: 440, f2: 880, t: 'sine', d: 0.25, g: 0.14 }); }
  portal() {
    this.tone({ f: 196, f2: 784, t: 'sine', d: 0.7, g: 0.16 });
    this.tone({ f: 294, f2: 1175, t: 'triangle', d: 0.7, g: 0.08, delay: 0.08 });
    this.noise(0.6, 0.05, 1800);
  }
  level() { [523, 659, 784, 1047].forEach((f, i) => this.tone({ f, t: 'triangle', d: 0.28, g: 0.14, delay: i * 0.09 })); }
  defeat() { [392, 330, 262, 196].forEach((f, i) => this.tone({ f, t: 'triangle', d: 0.4, g: 0.13, delay: i * 0.16 })); }
  warn() { this.tone({ f: 233, t: 'square', d: 0.1, g: 0.07 }); }
}
export const sound = new Sound();
export const vibrate = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* iOS não suporta */ } };
