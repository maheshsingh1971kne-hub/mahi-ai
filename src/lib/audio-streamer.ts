import { AudioUtils } from '../lib/audio-utils';

export class AudioRecorder {
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private onDataAvailable: (base64Data: string) => void;

  constructor(onDataAvailable: (base64Data: string) => void) {
    this.onDataAvailable = onDataAvailable;
  }

  // Call this from a user gesture
  async initialize() {
    if (!this.audioContext) {
      this.audioContext = new AudioContext({ sampleRate: 16000 });
    }
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  async start() {
    try {
      if (!this.audioContext) {
        await this.initialize();
      }
      
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      if (!this.audioContext) return; // Should not happen

      this.source = this.audioContext.createMediaStreamSource(this.stream);
      
      // Use ScriptProcessor (bufferSize 4096)
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);
      
      this.processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        // Convert to 16-bit PCM
        const pcmBuffer = AudioUtils.floatTo16BitPCM(inputData);
        // Encode to Base64
        const base64 = AudioUtils.arrayBufferToBase64(pcmBuffer);
        this.onDataAvailable(base64);
      };

      this.source.connect(this.processor);
      this.processor.connect(this.audioContext.destination);
    } catch (error) {
      console.error('Error starting audio recorder:', error);
      throw error;
    }
  }

  stop() {
    if (this.processor && this.source) {
      this.source.disconnect();
      this.processor.disconnect();
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
    this.processor = null;
    this.source = null;
    this.audioContext = null;
    this.stream = null;
  }
}

export class AudioPlayer {
  private audioContext: AudioContext | null = null;
  private nextStartTime: number = 0;
  private isPlaying: boolean = false;
  private queue: ArrayBuffer[] = [];
  private scheduledSources: AudioBufferSourceNode[] = [];

  constructor() {
    // Initialize lazily to respect autoplay policies
  }

  // Call this from a user gesture
  async initialize() {
    if (!this.audioContext) {
      this.audioContext = new AudioContext({ sampleRate: 24000 });
    }
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  play(pcmData: ArrayBuffer) {
    if (!this.audioContext) {
      // Fallback if not initialized, but might be blocked
      this.initialize();
    }
    if (!this.audioContext) return;

    // Convert PCM to Float32
    const float32Data = AudioUtils.pcm16ToFloat32(pcmData);
    
    // Create AudioBuffer
    const audioBuffer = this.audioContext.createBuffer(1, float32Data.length, 24000);
    audioBuffer.getChannelData(0).set(float32Data);

    // Schedule playback
    const source = this.audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.audioContext.destination);

    // Ensure gapless playback
    const currentTime = this.audioContext.currentTime;
    // If nextStartTime is in the past (or too far in the past), reset it to now
    if (this.nextStartTime < currentTime) {
      this.nextStartTime = currentTime + 0.05; // Small buffer
    }

    source.start(this.nextStartTime);
    this.nextStartTime += audioBuffer.duration;
    
    this.scheduledSources.push(source);
    
    // Cleanup when done
    source.onended = () => {
      const index = this.scheduledSources.indexOf(source);
      if (index > -1) {
        this.scheduledSources.splice(index, 1);
      }
    };
  }

  stop() {
    this.scheduledSources.forEach(source => {
      try {
        source.stop();
      } catch (e) {
        // Ignore if already stopped
      }
    });
    this.scheduledSources = [];
    this.nextStartTime = 0;
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
