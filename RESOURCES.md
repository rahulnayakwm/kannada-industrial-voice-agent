# Kannada Industrial Voice Agent Resources

## Knowledge

- [Gemini Live API overview](https://ai.google.dev/gemini-api/docs/live)
  Official overview of the stateful realtime voice API, transport choices, and
  supported modalities. Use for the overall session model.
- [Gemini Live API WebSocket quickstart](https://ai.google.dev/gemini-api/docs/live-api/get-started-websocket)
  Official raw WebSocket connection and setup sequence. Use for the first
  realtime lesson.
- [Gemini Live API capabilities](https://ai.google.dev/gemini-api/docs/live-guide)
  Official audio formats, VAD, interruptions, transcription, and language
  behavior. Use when tuning the voice loop.
- [Gemini Live API tools](https://ai.google.dev/gemini-api/docs/live-tools)
  Official function-calling protocol and tool-response handling. Use when
  connecting RAG to the Live session.
- [Gemini File Search](https://ai.google.dev/gemini-api/docs/file-search)
  Official managed RAG behavior, chunking, citations, limits, and the constraint
  that File Search is not supported directly in Live API.
- [Gemini embeddings](https://ai.google.dev/gemini-api/docs/embeddings)
  Official embedding models and task guidance. Use when comparing managed File
  Search with custom retrieval.
- [Ephemeral tokens](https://ai.google.dev/gemini-api/docs/live-api/ephemeral-tokens)
  Official browser/mobile authentication pattern for direct Live API sessions.
  Use before exposing a client connection.
- [Research report](docs/research/gemini-kannada-voice-rag.md)
  A cited synthesis of the official sources above, tailored to this project.

## Wisdom

No community resource is needed for the first lesson. Validate the design
against real workers and representative Kannada industrial vocabulary once the
first loop is working.

## Gaps

- Official Kannada-specific ASR, TTS, and conversational quality benchmarks.
- Account-specific Live API concurrency and quota limits.
- Measured end-to-end latency for the project's retrieval bridge.
