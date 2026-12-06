# Secure Live session flow

The user can describe the secure client flow: request a token from the
backend, stop when access is denied, connect with the short-lived token, and
start microphone capture after connection. Remaining details to reinforce are
checking the HTTP response explicitly, waiting for the WebSocket open event,
and propagating the correct token variable.
