const LIVE_WS_ENDPOINT =
  "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";

export function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export function float32ToPcm16(samples) {
  const pcm = new Int16Array(samples.length);
  for (let index = 0; index < samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]));
    pcm[index] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
  }
  return new Uint8Array(pcm.buffer);
}

export function resampleTo16k(samples, inputSampleRate) {
  if (inputSampleRate === 16000) return samples;
  const ratio = inputSampleRate / 16000;
  const outputLength = Math.floor(samples.length / ratio);
  const output = new Float32Array(outputLength);
  for (let outputIndex = 0; outputIndex < outputLength; outputIndex += 1) {
    const sourceIndex = Math.floor(outputIndex * ratio);
    output[outputIndex] = samples[sourceIndex];
  }
  return output;
}

export function findAudioParts(message) {
  return (message.serverContent?.modelTurn?.parts ?? [])
    .map((part) => part.inlineData)
    .filter((inlineData) => inlineData?.mimeType?.startsWith("audio/pcm"))
    .map((inlineData) => inlineData.data);
}

export class LiveSessionController {
  constructor({
    WebSocketImpl = WebSocket,
    fetchImpl = fetch,
    mediaDevices = navigator.mediaDevices,
    AudioContextImpl = AudioContext,
    onStatus = () => {},
    onInputTranscript = () => {},
    onOutputTranscript = () => {},
    onEvidence = () => {},
    onError = () => {},
  } = {}) {
    this.WebSocketImpl = WebSocketImpl;
    this.fetchImpl = fetchImpl;
    this.mediaDevices = mediaDevices;
    this.AudioContextImpl = AudioContextImpl;
    this.onStatus = onStatus;
    this.onInputTranscript = onInputTranscript;
    this.onOutputTranscript = onOutputTranscript;
    this.onEvidence = onEvidence;
    this.onError = onError;
    this.socket = null;
    this.audioContext = null;
    this.microphoneStream = null;
    this.microphoneSource = null;
    this.microphoneProcessor = null;
    this.microphoneMonitor = null;
    this.playbackCursor = 0;
    this.playbackSources = new Set();
    this.reconnectsUsed = 0;
    this.sessionToken = null;
    this.reconnectTimer = null;
    this.closedByUser = false;
    this.setupComplete = false;
  }

  async connect(sessionToken, { isReconnect = false } = {}) {
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    if (this.socket?.readyState === this.WebSocketImpl.OPEN) {
      this.closedByUser = true;
      this.socket.close();
    }
    this.sessionToken = sessionToken;
    this.closedByUser = false;
    this.setupComplete = false;
    if (!isReconnect) this.reconnectsUsed = 0;
    this.onStatus("connecting");
    try {
      await this.prepareAudioContext();
      const response = await this.fetchImpl("/api/live/token", {
        method: "POST",
        headers: { "X-Session-Token": sessionToken },
      });
      if (!response.ok) {
        throw new Error("Unable to authorize the Live session");
      }

      const { token, model } = await response.json();
      this.model = model;
      const socket = new this.WebSocketImpl(
        `${LIVE_WS_ENDPOINT}?access_token=${encodeURIComponent(token)}`,
      );
      this.socket = socket;
      socket.onopen = () => {
        this.handleOpen().catch((error) => this.handleStartupError(error));
      };
      socket.onmessage = (event) => {
        if (this.socket === socket) this.handleMessage(event.data);
      };
      socket.onerror = () => {
        if (this.socket === socket) this.handleSocketError();
      };
      socket.onclose = () => {
        if (this.socket === socket) this.handleClose();
      };
    } catch (error) {
      this.onStatus("failed");
      this.onError(error);
      throw error;
    }
  }

  async handleOpen() {
    this.socket.send(JSON.stringify({
      setup: {
        model: `models/${this.model}`,
        generationConfig: { responseModalities: ["AUDIO"] },
        tools: [{
          functionDeclarations: [{
            name: "search_machine_knowledge",
            description: "Search the approved machine manual and historical ticket summary.",
            parameters: {
              type: "OBJECT",
              properties: {
                question: { type: "STRING", description: "The technician's maintenance question." },
                machine_context: {
                  type: "OBJECT",
                  description: "Known machine details; omit unknown values.",
                  properties: {
                    machine_model: { type: "STRING" },
                    component: { type: "STRING" },
                    error_code: { type: "STRING" },
                  },
                },
              },
              required: ["question"],
            },
          }],
        }],
        systemInstruction: {
          parts: [{
            text: [
              "You are a concise Kannada industrial maintenance assistant.",
              "Respond in Kannada when the worker speaks Kannada or Kannada-English.",
              "Answer only from retrieved machine evidence when tools are available.",
              "Never instruct the worker to execute unsafe or unapproved controls.",
            ].join(" "),
          }],
        },
      },
    }));
  }

  async startMicrophone() {
    await this.prepareAudioContext();
    this.microphoneStream = await this.mediaDevices.getUserMedia({ audio: true });
    this.microphoneSource = this.audioContext.createMediaStreamSource(
      this.microphoneStream,
    );
    this.microphoneProcessor = this.audioContext.createScriptProcessor(4096, 1, 1);
    this.microphoneProcessor.onaudioprocess = (event) => {
      if (
        !this.setupComplete
        || this.socket?.readyState !== this.WebSocketImpl.OPEN
      ) return;
      const input = resampleTo16k(
        event.inputBuffer.getChannelData(0),
        this.audioContext.sampleRate,
      );
      this.socket.send(JSON.stringify({
        realtimeInput: {
          audio: {
            data: bytesToBase64(float32ToPcm16(input)),
            mimeType: "audio/pcm;rate=16000",
          },
        },
      }));
    };
    this.microphoneSource.connect(this.microphoneProcessor);
    this.microphoneMonitor = this.audioContext.createGain();
    this.microphoneMonitor.gain.value = 0;
    this.microphoneProcessor.connect(this.microphoneMonitor);
    this.microphoneMonitor.connect(this.audioContext.destination);
  }

  async prepareAudioContext() {
    if (!this.audioContext) this.audioContext = new this.AudioContextImpl();
    if (this.audioContext.resume) await this.audioContext.resume();
  }

  handleMessage(rawMessage) {
    const message = JSON.parse(rawMessage);
    if (message.setupComplete) {
      this.setupComplete = true;
      this.startMicrophone()
        .then(() => this.onStatus("connected"))
        .catch((error) => this.handleStartupError(error));
      return;
    }
    if (message.toolCall?.functionCalls) {
      for (const call of message.toolCall.functionCalls) {
        this.handleToolCall(call).catch((error) => this.onError(error));
      }
      return;
    }
    const serverContent = message.serverContent;
    if (serverContent?.inputTranscription?.text) {
      this.onInputTranscript(serverContent.inputTranscription.text);
    }

    if (serverContent?.outputTranscription?.text) {
      this.onOutputTranscript(serverContent.outputTranscription.text);
    }
    if (serverContent?.interrupted) {
      this.clearPlayback();
      return;
    }
    for (const audio of findAudioParts(message)) {
      this.queuePlayback(base64ToBytes(audio));
    }
  }

  async handleToolCall(call) {
    if (call.name !== "search_machine_knowledge") return;
    const response = await this.fetchImpl("/api/knowledge/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Session-Token": this.sessionToken,
      },
      body: JSON.stringify({
        question: call.args?.question ?? "",
        machine_context: call.args?.machine_context ?? {},
      }),
    });
    if (!response.ok) throw new Error("Machine knowledge search failed");
    const result = await response.json();
    this.onEvidence(result);
    this.socket.send(JSON.stringify({
      toolResponse: {
        functionResponses: [{
          id: call.id,
          name: call.name,
          response: result,
        }],
      },
    }));
  }

  queuePlayback(bytes) {
    if (!this.audioContext) return;
    const samples = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
    const buffer = this.audioContext.createBuffer(1, samples.length, 24000);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      channel[index] = samples[index] / 0x8000;
    }
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);
    this.playbackSources.add(source);
    source.onended = () => this.playbackSources.delete(source);
    const startAt = Math.max(this.audioContext.currentTime, this.playbackCursor);
    source.start(startAt);
    this.playbackCursor = startAt + buffer.duration;
  }

  clearPlayback() {
    for (const source of this.playbackSources) {
      source.stop();
      source.disconnect();
    }
    this.playbackSources.clear();
    this.playbackCursor = this.audioContext?.currentTime ?? 0;
  }

  handleSocketError() {
    this.onStatus("failed");
    this.onError(new Error("Gemini Live connection failed"));
  }

  handleClose() {
    this.resetAudio();
    if (this.closedByUser) return;
    if (this.reconnectsUsed >= 1 || !this.sessionToken) {
      this.onStatus("failed");
      return;
    }
    this.reconnectsUsed += 1;
    this.onStatus("reconnecting");
    this.reconnectTimer = setTimeout(() => {
      this.connect(this.sessionToken, { isReconnect: true }).catch(() => {});
    }, 1000);
  }

  handleStartupError(error) {
    this.stopMicrophone();
    this.closedByUser = true;
    this.socket?.close();
    this.onStatus("failed");
    this.onError(error);
  }

  stopMicrophone() {
    this.microphoneProcessor?.disconnect();
    this.microphoneSource?.disconnect();
    this.microphoneMonitor?.disconnect();
    this.microphoneStream?.getTracks().forEach((track) => track.stop());
    this.microphoneProcessor = null;
    this.microphoneSource = null;
    this.microphoneMonitor = null;
    this.microphoneStream = null;
  }

  resetAudio() {
    this.clearPlayback();
    this.stopMicrophone();
    this.audioContext?.close();
    this.audioContext = null;
    this.playbackCursor = 0;
  }

  close() {
    this.closedByUser = true;
    clearTimeout(this.reconnectTimer);
    this.resetAudio();
    this.socket?.close();
  }
}
