# 02: Stream a Kannada Live conversation

**What to build:** A worker can open the browser client, speak Kannada, hear
streamed Kannada audio from Gemini Live, see connection state, and recover
cleanly when an interruption occurs.

**Blocked by:** 01: Issue secure Live session tokens.

**Status:** ready-for-agent

- [ ] The browser obtains an ephemeral token and opens the direct Live
      WebSocket without exposing a long-lived credential.
- [ ] Microphone audio is streamed to the Live session using the agreed audio
      contract.
- [ ] Streamed model audio is played as it arrives.
- [ ] The interface shows connecting, connected, reconnecting, and failed
      states.
- [ ] An interruption clears queued audio without unnecessarily discarding the
      conversation.
- [ ] A worker can complete a Kannada voice turn without retrieval.
