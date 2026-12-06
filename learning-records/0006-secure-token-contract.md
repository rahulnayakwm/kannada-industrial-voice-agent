# Secure token contract

The secure Live flow has three distinct responsibilities:

1. The browser authenticates to the backend.
2. The backend authorizes the request and mints a short-lived, constrained
   Live token using its protected Gemini credential.
3. The browser uses only that ephemeral token for the direct Live connection.

The useful testing boundary is the FastAPI HTTP contract. Contract tests should
verify authorized success, denied access without a token, and non-disclosure of
the backend credential. They should use a fake token issuer so the behavior is
testable without depending on Gemini network calls or SDK internals.
