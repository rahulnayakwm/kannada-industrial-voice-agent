import assert from "node:assert/strict";
import test from "node:test";

import {
  base64ToBytes,
  bytesToBase64,
  findAudioParts,
  float32ToPcm16,
  LiveSessionController,
  resampleTo16k,
} from "../app/static/live_session.mjs";

class FakeWebSocket {
  static OPEN = 1;
  static latest = null;

  constructor(url) {
    this.url = url;
    this.readyState = FakeWebSocket.OPEN;
    this.sent = [];
    FakeWebSocket.latest = this;
  }

  send(message) {
    this.sent.push(JSON.parse(message));
  }

  close() {
    this.readyState = 3;
    this.onclose?.();
  }
}

class FakeAudioContext {
  constructor() {
    this.sampleRate = 48000;
    this.currentTime = 0;
    this.destination = {};
  }

  async resume() {}

  createMediaStreamSource() {
    return { connect() {}, disconnect() {} };
  }

  createScriptProcessor() {
    return { connect() {}, disconnect() {} };
  }

  createGain() {
    return { gain: { value: 1 }, connect() {}, disconnect() {} };
  }

  createBuffer(_channels, length) {
    return {
      duration: length / 24000,
      getChannelData: () => new Float32Array(length),
    };
  }

  createBufferSource() {
    return {
      connect() {},
      start() {},
      stop() {
        this.stopped = true;
      },
      disconnect() {},
    };
  }

  close() {}
}

const fakeMediaDevices = {
  async getUserMedia() {
    return { getTracks: () => [{ stop() {} }] };
  },
};

test("audio helpers preserve PCM bytes through base64 encoding", () => {
  const bytes = new Uint8Array([0, 1, 127, 255]);
  assert.deepEqual(base64ToBytes(bytesToBase64(bytes)), bytes);
});

test("float samples become signed 16-bit PCM", () => {
  const pcm = new Int16Array(
    float32ToPcm16(new Float32Array([-1, 0, 1])).buffer,
  );
  assert.deepEqual([...pcm], [-32768, 0, 32767]);
});

test("microphone samples are resampled to the Live input rate", () => {
  const samples = new Float32Array([0, 1, 0, -1]);
  assert.deepEqual([...resampleTo16k(samples, 32000)], [0, 0]);
});

test("audio parts are selected from streamed model turns", () => {
  const message = {
    serverContent: {
      modelTurn: {
        parts: [
          { text: "ignored" },
          { inlineData: { mimeType: "audio/pcm;rate=24000", data: "AQI=" } },
        ],
      },
    },
  };
  assert.deepEqual(findAudioParts(message), ["AQI="]);
});

test("controller authorizes and configures the Live socket with the backend model", async () => {
  const states = [];
  const controller = new LiveSessionController({
    WebSocketImpl: FakeWebSocket,
    AudioContextImpl: FakeAudioContext,
    mediaDevices: fakeMediaDevices,
    fetchImpl: async () => ({
      ok: true,
      async json() {
        return { token: "short-lived", model: "gemini-live-test" };
      },
    }),
    onStatus: (status) => states.push(status),
  });

  await controller.connect("session");
  FakeWebSocket.latest.onopen();
  FakeWebSocket.latest.onmessage({ data: JSON.stringify({ setupComplete: {} }) });
  await new Promise((resolve) => setImmediate(resolve));

  assert.deepEqual(states, ["connecting", "connected"]);
  assert.equal(
    FakeWebSocket.latest.sent[0].setup.model,
    "models/gemini-live-test",
  );
});

test("interrupted messages stop playback and do not queue stale audio", () => {
  const controller = new LiveSessionController({
    AudioContextImpl: FakeAudioContext,
    mediaDevices: fakeMediaDevices,
  });
  controller.audioContext = new FakeAudioContext();
  controller.queuePlayback(new Uint8Array([0, 0, 0, 0]));
  const source = [...controller.playbackSources][0];

  controller.handleMessage(JSON.stringify({
    serverContent: {
      interrupted: true,
      modelTurn: {
        parts: [{ inlineData: { mimeType: "audio/pcm", data: "AAAA" } }],
      },
    },
  }));

  assert.equal(source.stopped, true);
  assert.equal(controller.playbackSources.size, 0);
});
