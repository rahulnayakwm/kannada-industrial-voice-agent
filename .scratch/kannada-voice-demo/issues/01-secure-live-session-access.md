# 01: Secure Live session access

**What to build:** A technician can authorize the browser for a Live
conversation without exposing the long-lived Gemini credential.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] An authorized browser request receives a short-lived constrained Live
      token and expiry metadata.
- [ ] Missing or invalid authorization fails clearly without returning a token.
- [ ] The long-lived Gemini credential remains server-side.
- [ ] The browser can use the returned token to begin the next session slice.
