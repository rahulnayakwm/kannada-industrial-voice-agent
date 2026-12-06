# Research: Gemini Live API for a Kannada Industrial Voice Agent

**Access date:** 2026-11-23  
**Sources:** Official Google Gemini documentation, API reference, and the
official `google-gemini/gemini-live-api-examples` repository.  
**Status:** Live API features are documented as preview features and may change.

This report separates verified facts from recommendations and uncertainties.

## Executive findings

1. Gemini Live API uses a stateful WebSocket connection for realtime voice and
   vision interaction.
2. Kannada is listed as supported for the Live conversational agent, Live
   Transcribe, Live Translate, and Gemini speech generation. Google does not
   publish Kannada-specific quality benchmarks.
3. **File Search is not supported directly in the Live API.** RAG must be
   bridged through Live API function calling, or implemented with embeddings and
   an application-managed vector store.
4. Direct client-to-Live connections can reduce streaming latency, but browser
   and mobile clients should use short-lived ephemeral tokens rather than
   exposing a long-lived API key.
5. The main latency variables to measure are VAD turn completion, tool-call
   round trips, retrieval, second-pass generation, and audio playback buffering.

## Live API and WebSockets

**Verified:** The Live API is a stateful WebSocket service for continuous audio,
image, and text input with spoken responses.

The raw WebSocket flow is:

1. Open a WSS connection.
2. Send a `BidiGenerateContentSetup` message containing the model and response
   configuration.
3. Stream realtime input.
4. Read model content, tool calls, interruptions, and session-control messages.

Google documents two deployment approaches:

- **Server-to-server:** the backend proxies client media to Gemini.
- **Client-to-server:** the browser or mobile client connects directly to
  Gemini.

Google notes that client-to-server generally has better streaming performance
because it avoids proxying the media stream through the backend. For production
clients, Google recommends ephemeral tokens.

### Session lifetime

Without compression, Google documents a 15-minute limit for audio-only sessions
and a 2-minute limit for audio-video sessions. A connection itself is limited
to approximately 10 minutes. Context-window compression and session resumption
are provided for longer-running conversations. The server sends a `GoAway`
message before a connection ends.

### Primary sources

- [Live API overview](https://ai.google.dev/gemini-api/docs/live)
- [WebSocket quickstart](https://ai.google.dev/gemini-api/docs/live-api/get-started-websocket)
- [Session management](https://ai.google.dev/gemini-api/docs/live-api/session-management)
- [Official Live API examples](https://github.com/google-gemini/gemini-live-api-examples)

## Audio and Kannada support

**Verified:** The documented native audio format is raw 16-bit PCM,
little-endian. Input is natively 16 kHz and output is 24 kHz. The API can
resample input when the MIME type includes the actual sample rate.

Google documents automatic voice activity detection (VAD), configurable
start/end sensitivity, prefix padding, and silence duration. Google describes
approximately 500–800 ms as a useful balance for end-of-speech silence. A
larger threshold increases perceived latency; a smaller threshold can cut off
natural pauses. Hybrid or manual VAD is also documented.

When an interruption is detected, the current generation is canceled and the
client should stop playback and clear queued audio.

Google documents custom vocabulary support for up to 1,000 terms, with best
results described for smaller vocabularies. This is potentially useful for
machine names, component names, error codes, and Kannada-English technical
terms.

Kannada appears in the following official language tables:

- Live conversational agent: `kn`
- Live Transcribe: `kn-IN`
- Live Translate: `kn`
- Gemini speech generation: supported

Native-audio conversational models infer language from context rather than
accepting an explicit language-code setting. Live Transcribe accepts explicit
language codes, including `kn-IN`.

**Uncertainty:** Google does not publish Kannada-specific word-error-rate,
text-to-speech naturalness, or conversational-quality benchmarks. Validate
Kannada script, code-switching, regional accents, and industrial vocabulary
with a representative test set.

### Primary sources

- [Live API capabilities](https://ai.google.dev/gemini-api/docs/live-guide)
- [Live Transcribe](https://ai.google.dev/gemini-api/docs/live-transcribe)
- [Live Translate](https://ai.google.dev/gemini-api/docs/live-translate)
- [Speech generation](https://ai.google.dev/gemini-api/docs/speech-generation)

## Tool calling and RAG

**Verified:** Live API supports function calling and Google Search. It does not
support every tool available to the non-realtime API, and Google states that
Live API clients must handle function responses manually.

The function-calling flow is:

1. Declare a function such as `search_machine_knowledge`.
2. Receive a function call from the Live session.
3. Execute retrieval in application code.
4. Send a `FunctionResponse` back through the Live session.
5. Allow the model to produce the grounded spoken answer.

Google documents synchronous and, for supported models, non-blocking function
calling with scheduling options. Model support varies, so verify the exact
model selected for the project.

### File Search constraint

Google's File Search documentation explicitly states:

> File Search is not supported in the Live API.

Therefore, a File Search store cannot simply be attached as a native Live API
tool. The existing experiment should be understood as a bridge:

```text
Live WebSocket
  -> function call from model
  -> application retrieval call outside Live
  -> FunctionResponse back to Live
  -> spoken grounded answer
```

File Search automatically imports, chunks, and indexes supported documents.
Google documents configurable chunking, citations, and a recommendation to
keep a store below 20 GB for optimal retrieval latency. Audio and video files
are not currently supported by File Search.

### Embedding alternatives

Google documents:

- `gemini-embedding-001` for text embeddings, with configurable output
  dimensions and task types.
- `gemini-embedding-2` for multimodal embeddings across text, images, video,
  audio, and documents, with support described across more than 100 languages.

An application-managed RAG pipeline can embed source material, store vectors
in a vector database, retrieve relevant passages, and return compact evidence
through the Live function-call interface.

### Recommended initial RAG choice

For a hackathon, keep File Search if its supported document types and latency
are acceptable. Put it behind a small application interface such as:

```text
search_machine_knowledge(query, machine_context) -> evidence[]
```

This keeps the Live session independent from the retrieval implementation.
Move to custom embeddings and a vector store only when multimodal source
handling, metadata filtering, retrieval control, or latency requires it.

### Primary sources

- [Live API tools](https://ai.google.dev/gemini-api/docs/live-tools)
- [File Search](https://ai.google.dev/gemini-api/docs/file-search)
- [Embeddings](https://ai.google.dev/gemini-api/docs/embeddings)
- [Gemini Embedding 001](https://ai.google.dev/gemini-api/docs/models/gemini-embedding-001)
- [Function calling](https://ai.google.dev/gemini-api/docs/function-calling)

## Latency analysis

Google describes Live API qualitatively as low latency but does not publish a
general end-to-end latency number. Measure the user's actual path with a
timestamped trace:

```text
speech end
  -> VAD turn completion
  -> Live function call emitted
  -> retrieval request started
  -> retrieval response received
  -> FunctionResponse sent
  -> first model audio received
  -> first audio played
```

The current lag is plausibly caused by one or more of:

- A long VAD silence threshold.
- A Live-to-application function-call round trip.
- Slow File Search retrieval.
- Sending too much retrieved context back to the model.
- A second generation pass after retrieval.
- Client-side audio decoding or playback buffering.
- Proxying all realtime audio through the backend.

These are hypotheses, not measured conclusions. Establish the timing trace
before changing models or replacing RAG.

Useful first optimizations:

1. Create and index the File Search store once; never do it per conversation.
2. Reuse a warm Live session where possible.
3. Return only a small number of relevant passages.
4. Filter retrieval by machine model, component, and error code.
5. Tune VAD using a fixed Kannada test set.
6. Measure direct client-to-Live streaming versus backend proxying.
7. Cache frequent error-code lookups.
8. Clear queued audio immediately on interruption.

## Authentication and client security

Google documents ephemeral tokens for direct browser or mobile Live API
connections. A backend creates a short-lived token using its protected
credential, then the client opens the Live WebSocket with that token. Tokens can
be constrained to a model and Live configuration, helping keep system
instructions server-side.

Do not embed a long-lived Gemini API key in browser or mobile application code.

### Primary sources

- [Ephemeral tokens](https://ai.google.dev/gemini-api/docs/live-api/ephemeral-tokens)
- [API key guidance](https://ai.google.dev/gemini-api/docs/api-key)

## Suggested hackathon architecture

```text
[Browser/mobile client]
  microphone + speaker + captions
        |
        | request short-lived Live token
        v
[Small backend]
  token issuance + retrieval tool
        |
        +--> [Gemini Live API WebSocket]
        |
        +--> [File Search or custom RAG adapter]
```

The Live session should know only the small retrieval interface. The retrieval
adapter should return compact evidence with source identifiers. The spoken
agent should:

- Answer from retrieved evidence.
- Ask a clarifying question when the machine or error is ambiguous.
- State when the corpus does not support an answer.
- Escalate instead of inventing a repair procedure.

For the first demo, use one machine family, one manual, a small ticket set, and
three workflows:

1. Explain an error code.
2. Guide a maintenance procedure.
3. Find similar historical ticket reports.

Defer WhatsApp ingestion, ticket creation, multi-agent orchestration, and
fine-tuning until the realtime and retrieval seams are measurable.

## Open questions to validate experimentally

1. Kannada ASR, TTS, and conversational quality for the project's actual
   industrial vocabulary.
2. The account's Live API quota and concurrent-session limits.
3. End-to-end latency added by the retrieval function-call bridge.
4. Whether File Search's supported document types cover the image-heavy
   manuals; otherwise evaluate multimodal embeddings.
5. Whether non-blocking function calling is supported by the selected Live
   model and improves the interaction without producing premature answers.

