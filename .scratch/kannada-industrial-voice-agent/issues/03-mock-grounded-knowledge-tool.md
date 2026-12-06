# 03: Ground a conversation with a mocked knowledge tool

**What to build:** A worker receives a source-backed troubleshooting response
through the complete Live function-call flow, using a fake knowledge adapter so
the behavior is testable without network access.

**Blocked by:** 02: Stream a Kannada Live conversation.

**Status:** ready-for-agent

- [ ] The Live session declares and receives a
      `search_machine_knowledge` function call.
- [ ] The browser forwards the retrieval request to FastAPI and preserves the
      original call identifier.
- [ ] The fake knowledge adapter returns bounded evidence with source identity,
      source location, and `found`, `no_match`, or `ambiguous` status.
- [ ] Evidence is returned to Live as the matching function response.
- [ ] The browser displays the evidence source while the spoken response stays
      concise.
- [ ] No-match and ambiguous results produce clarification or support
      escalation rather than an invented answer.
