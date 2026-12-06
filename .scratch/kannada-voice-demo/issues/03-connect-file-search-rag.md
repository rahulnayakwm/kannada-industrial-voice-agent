# 03: Connect the File Search RAG bridge

**What to build:** A technician receives a semantically retrieved,
source-backed troubleshooting answer through the complete Live function-call
flow using the existing Google File Search store.

**Blocked by:** 02: Stream a Kannada Live conversation

**Status:** ready-for-agent

- [ ] The Live session declares and receives a
      `search_machine_knowledge` function call.
- [ ] FastAPI calls Google File Search outside the Live session using the
      configured existing store.
- [ ] Retrieval uses semantic search over the user manual and monthly ticket
      summary rather than rule-based phrase matching.
- [ ] Retrieved passages are normalized into bounded evidence with
      `found`, `no_match`, or `ambiguous` status and traceable citations.
- [ ] The original Live function-call identifier is preserved in the response.
- [ ] The browser displays the retrieved source while Gemini generates the
      grounded spoken answer.
- [ ] A mock adapter remains available for deterministic tests without network
      access.
