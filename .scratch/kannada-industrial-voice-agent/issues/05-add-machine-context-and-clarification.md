# 05: Add machine context and clarification behavior

**What to build:** A worker can select or confirm the machine model, retain it
through a conversation, and receive focused clarification when a question
does not contain enough context for safe retrieval.

**Blocked by:** 04: Connect the real File Search corpus.

**Status:** ready-for-agent

- [ ] The worker can select or confirm the machine model at session start.
- [ ] The selected model remains active until the worker changes it or ends the
      session.
- [ ] Retrieval requests include known machine model, component, error code,
      and relevant event date while omitting unknown values.
- [ ] An ambiguous question produces one focused clarification request.
- [ ] The worker can change machine context without starting an unrelated
      global context.
- [ ] The resulting answer uses the selected machine context and remains
      grounded in returned evidence.
