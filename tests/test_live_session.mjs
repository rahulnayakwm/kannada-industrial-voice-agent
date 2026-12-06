import assert from "node:assert/strict";
import test from "node:test";

import {
  base64ToBytes,
  bytesToBase64,
  findAudioParts,
  float32ToPcm16,
  resampleTo16k,
} from "../app/static/live_session.mjs";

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
