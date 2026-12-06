# 02: Stream a Kannada Live conversation

**What to build:** A technician can open the browser prototype, speak a
Kannada or Kannada-English question, and hear streamed Gemini Live audio.

**Blocked by:** 01: Secure Live session access

**Status:** ready-for-agent

- [ ] The browser obtains the ephemeral token and opens a direct Gemini Live
      WebSocket.
- [ ] Microphone audio is sent using the agreed Live audio contract.
- [ ] Streamed model audio is played as it arrives.
- [ ] Connecting, connected, reconnecting, and failed states are visible.
- [ ] An interruption clears queued audio without discarding the conversation.
