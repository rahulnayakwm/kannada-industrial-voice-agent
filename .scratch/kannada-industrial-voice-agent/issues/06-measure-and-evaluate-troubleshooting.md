# 06: Measure and evaluate the troubleshooting experience

**What to build:** The demo operator can see where latency occurs, understand
connection failures, and evaluate grounded troubleshooting behavior against a
fixed question set.

**Blocked by:** 05: Add machine context and clarification behavior.

**Status:** ready-for-agent

- [ ] The system records speech-end, tool-call, retrieval-complete,
      function-response-sent, first-audio-received, and first-audio-played
      events.
- [ ] The interface shows a clear reconnecting or offline state.
- [ ] The evaluation set covers successful retrieval, ambiguity, no-match, and
      conflicting-source cases in Kannada or Kannada-English.
- [ ] Each evaluation case records expected evidence source and expected safe
      behavior.
- [ ] Results distinguish retrieval/source correctness from spoken response
      fluency.
- [ ] Raw audio is not stored by default, and debugging output is minimal and
      redacted.
