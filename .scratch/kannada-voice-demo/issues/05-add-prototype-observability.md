# 05: Add prototype observability

**What to build:** A reviewer can understand the prototype's connection health
and latency while running the three submission scenarios.

**Blocked by:** 04: Demonstrate safe troubleshooting outcomes

**Status:** ready-for-agent

- [ ] The interface shows clear connected, reconnecting, failed, and offline
      states.
- [ ] The system records speech-end, tool-call, retrieval-complete,
      function-response-sent, first-audio-received, and first-audio-played
      events.
- [ ] The acceptance walkthrough covers a grounded answer, ambiguity, and
      missing or conflicting evidence escalation.
- [ ] Debug output is minimal and does not store raw worker audio by default.
