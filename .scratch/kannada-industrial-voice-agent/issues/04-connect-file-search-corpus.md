# 04: Connect the real File Search corpus

**What to build:** The worker can ask about one machine using the approved
manual and historical ticket report, and receive a grounded response from the
real File Search bridge.

**Blocked by:** 03: Ground a conversation with a mocked knowledge tool.

**Status:** ready-for-agent

- [ ] The initial manual and ticket report are available in the configured File
      Search corpus before a live conversation begins.
- [ ] The File Search bridge returns bounded, traceable evidence through the
      existing retrieval interface.
- [ ] Manual evidence is identified as authoritative.
- [ ] Ticket evidence is identified as historical and supplementary.
- [ ] Conflicting evidence triggers support escalation rather than an
      unqualified answer.
- [ ] Repeating corpus setup does not duplicate the same source content.
