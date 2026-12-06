---
status: accepted
---

# Direct Live session with a server-side RAG bridge

The browser will connect directly to Gemini Live using a short-lived
ephemeral token, while FastAPI keeps long-lived credentials and exposes the
`search_machine_knowledge` retrieval interface. The retrieval implementation
will use Google File Search outside the Live session and return bounded,
traceable evidence through the Live function-call response.

This keeps realtime media off the backend for lower latency, avoids exposing
the Gemini API key, and preserves a small retrieval seam so File Search can be
replaced later if its capabilities or latency are insufficient. The first
version assumes internet connectivity, one machine, read-only ticket search,
manual authority over ticket history, and escalation when evidence is missing
or conflicting.
