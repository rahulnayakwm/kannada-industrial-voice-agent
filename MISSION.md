# Mission: Kannada Industrial Voice Agent

## Why

Build a Kannada-speaking voice agent that helps workers at remote sites
troubleshoot machines using manuals and support-ticket history. Learn the
realtime and retrieval architecture deeply enough to make sound design
decisions for the Gemini hackathon rather than assembling opaque pieces.

## Success looks like

- Explain and implement the WebSocket lifecycle for a realtime voice session.
- Build a small Kannada voice loop that streams audio to Gemini Live API and
  plays streamed audio back.
- Explain and implement a RAG pipeline that retrieves grounded machine evidence.
- Measure and improve latency across VAD, retrieval, generation, and playback.
- Deliver a focused hackathon demo that answers troubleshooting questions safely.

## Constraints

- Gemini Live API is required for voice interaction.
- The first version should stay small: one machine family, one manual, and a
  limited ticket set.
- Lessons should produce practical understanding through short exercises.
- Official, primary sources should ground technical claims.

## Out of scope

- WhatsApp ingestion, ticket creation, multi-agent orchestration, and fine-tuning
  until the realtime and retrieval seams are validated.
