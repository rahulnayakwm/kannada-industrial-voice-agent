# 03: Connect the File Search RAG bridge

**What to build:** A technician receives a semantically retrieved,
source-backed troubleshooting answer through the complete Live function-call
flow using the existing Google File Search store.

**Blocked by:** 02: Stream a Kannada Live conversation

**Status:** done

- [x] The Live session declares and receives a
      `search_machine_knowledge` function call.
- [x] FastAPI calls Google File Search outside the Live session using the
      configured existing store.
- [x] Retrieval uses semantic search over the user manual and monthly ticket
      summary rather than rule-based phrase matching.
- [x] Retrieved passages are normalized into bounded evidence with
      `found`, `no_match`, or `ambiguous` status and traceable citations.
- [x] The original Live function-call identifier is preserved in the response.
- [x] The browser displays the retrieved source while Gemini generates the
      grounded spoken answer.
- [x] A mock adapter remains available for deterministic tests without network
      access.
