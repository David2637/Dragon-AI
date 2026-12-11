// AudioWorkletProcessor that resamples the browser's microphone stream to
// Heed's 16 kHz input rate, then posts ~100 ms chunks to the main thread.
// AudioContext rates vary by browser/device (often 48 kHz on iPhone).
const TARGET_RATE = 16000;

class WakeWordCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.step = sampleRate / TARGET_RATE;
    this.sourcePosition = 0;
    this.pending = new Float32Array(0);
    this.chunkSize = 1600;
    this.buffer = new Float32Array(this.chunkSize);
    this.written = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const channel = input[0];

    // Keep one source sample across render quanta so interpolation remains
    // continuous at chunk boundaries.
    const merged = new Float32Array(this.pending.length + channel.length);
    merged.set(this.pending);
    merged.set(channel, this.pending.length);

    while (this.sourcePosition + 1 < merged.length) {
      const index = Math.floor(this.sourcePosition);
      const fraction = this.sourcePosition - index;
      const sample = merged[index] * (1 - fraction) + merged[index + 1] * fraction;
      this.buffer[this.written++] = sample;
      if (this.written === this.chunkSize) {
        this.port.postMessage(this.buffer);
        this.buffer = new Float32Array(this.chunkSize);
        this.written = 0;
      }
      this.sourcePosition += this.step;
    }

    const consumed = Math.floor(this.sourcePosition);
    this.pending = merged.slice(consumed);
    this.sourcePosition -= consumed;
    return true;
  }
}

registerProcessor("wake-word-capture", WakeWordCaptureProcessor);
