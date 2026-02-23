
export const AudioUtils = {
  // Convert Float32Array to Int16Array (PCM)
  floatTo16BitPCM: (float32Array: Float32Array): ArrayBuffer => {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < float32Array.length; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return buffer;
  },

  // Convert Int16Array (PCM) to Float32Array
  pcm16ToFloat32: (pcmData: ArrayBuffer): Float32Array => {
    const int16Array = new Int16Array(pcmData);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768;
    }
    return float32Array;
  },

  // Base64 encode ArrayBuffer
  arrayBufferToBase64: (buffer: ArrayBuffer): string => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  },

  // Base64 decode to ArrayBuffer
  base64ToArrayBuffer: (base64: string): ArrayBuffer => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  },
  
  // Resample audio buffer
  resample: (sourceAudioBuffer: AudioBuffer, targetSampleRate: number): Promise<AudioBuffer> => {
      const offlineCtx = new OfflineAudioContext(
          sourceAudioBuffer.numberOfChannels,
          sourceAudioBuffer.duration * targetSampleRate,
          targetSampleRate
      );
      const bufferSource = offlineCtx.createBufferSource();
      bufferSource.buffer = sourceAudioBuffer;
      bufferSource.connect(offlineCtx.destination);
      bufferSource.start(0);
      return offlineCtx.startRendering();
  }
};
