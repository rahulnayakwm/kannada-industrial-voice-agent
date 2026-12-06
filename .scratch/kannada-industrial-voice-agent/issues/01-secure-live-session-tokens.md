# 01: Issue secure Live session tokens

**What to build:** A worker can request access to a Gemini Live conversation
through the browser without exposing a long-lived Gemini credential.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] An authorized browser request receives a short-lived ephemeral Live token.
- [ ] A denied or invalid request receives a clear failure and no token.
- [ ] The long-lived Gemini credential is used only by the FastAPI backend and
      never returned to browser code.
- [ ] Contract tests cover accepted and denied token requests.
