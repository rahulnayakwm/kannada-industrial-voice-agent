# WebSocket message dispatch

The user can route the four core Live-session event types: streamed audio goes
to playback, tool calls go to `search_machine_knowledge`, interruptions clear
queued audio, and session-ending messages close the connection. The next
implementation detail to reinforce is preserving the tool-call ID when sending
the function response and choosing session resumption before a hard close when
the protocol provides it.
