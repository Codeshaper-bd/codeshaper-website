/* Hands the microphone's samples to the page. It keeps nothing. */
class CsPcm extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (channel) this.port.postMessage(channel.slice(0));
    return true;
  }
}
registerProcessor("cs-pcm", CsPcm);
