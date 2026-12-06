# Kannada Industrial Voice Agent

**Status:** ready-for-agent

## Problem Statement

Workers at remote sites need to troubleshoot machines using Kannada voice
conversation. The relevant knowledge is distributed across approved machine
manuals and historical support-ticket reports, making it slow and difficult to
find the right troubleshooting step while working at the machine.

The current experiment demonstrates Kannada voice interaction with Gemini Live
API and document retrieval, but the architecture needs a clear realtime
session, retrieval, safety, authentication, and evaluation contract. The
system must also make latency visible so the team can improve the right stage
instead of guessing.

## Solution

Build a browser-first Kannada voice agent for one machine family. A worker
selects or confirms the machine context, asks a troubleshooting question, and
receives a concise spoken response grounded in Google File Search evidence from
the machine manual and support-ticket report.

The browser connects directly to Gemini Live API over a WebSocket using a
short-lived ephemeral token issued by a FastAPI backend. When Gemini emits a
`search_machine_knowledge` function call, the application calls Google File
Search outside the Live session and returns bounded, traceable evidence through
the corresponding function response.

The agent treats the manual as authoritative and ticket reports as
supplementary historical evidence. It asks a focused clarification when
machine context is insufficient, refuses to guess when evidence is missing or
unsafe, and directs the worker to a floor manager or company support when
sources conflict or the procedure exceeds the safety boundary.

## User Stories

1. As a remote-site worker, I want to start a Kannada voice conversation, so
   that I can ask questions without stopping to type.
2. As a remote-site worker, I want to hear the agent answer in Kannada, so that
   I can use it while standing near the machine.
3. As a remote-site worker, I want technical terms, machine names, and error
   codes preserved accurately, so that the spoken answer remains actionable.
4. As a remote-site worker, I want to select or confirm the machine model at
   the start of a session, so that retrieval uses the right machine context.
5. As a remote-site worker, I want the selected machine context retained during
   the session, so that I do not have to repeat it for every question.
6. As a remote-site worker, I want to change the selected machine context, so
   that I can move between machines safely.
7. As a remote-site worker, I want to ask what a machine error code means, so
   that I can understand the immediate issue.
8. As a remote-site worker, I want to ask what to inspect first, so that I can
   perform an approved initial check.
9. As a remote-site worker, I want to ask for similar historical tickets, so
   that I can learn how comparable incidents were resolved.
10. As a remote-site worker, I want the agent to ask for a missing machine
    model, component, or error code, so that the search is not based on an
    ambiguous question.
11. As a remote-site worker, I want the agent to ask only the smallest
    necessary clarification, so that the conversation remains efficient.
12. As a remote-site worker, I want the agent to distinguish approved manual
    guidance from historical ticket experience, so that I do not mistake a
    past workaround for an approved procedure.
13. As a remote-site worker, I want the manual to take precedence when it
    conflicts with a ticket report, so that safety guidance remains
    authoritative.
14. As a remote-site worker, I want the agent to state when no relevant
    evidence was found, so that I know not to rely on an unsupported answer.
15. As a remote-site worker, I want the agent to escalate conflicting evidence
    to a floor manager or company support, so that I do not choose between
    contradictory procedures.
16. As a remote-site worker, I want the agent to escalate hazardous or
    uncertain procedures, so that voice assistance does not encourage unsafe
    maintenance.
17. As a remote-site worker, I want the agent to avoid executing machine
    controls, so that the first version remains advisory and read-only.
18. As a remote-site worker, I want the browser to show the source name and
    page or section, so that I can verify the guidance.
19. As a support engineer, I want ticket evidence labeled as historical, so
    that I can distinguish it from approved manual guidance.
20. As a support engineer, I want a traceable source for each retrieved
    passage, so that I can investigate incorrect or outdated evidence.
21. As a support engineer, I want the agent to return explicit `found`,
    `no_match`, or `ambiguous` statuses, so that failure behavior is visible.
22. As a support engineer, I want a bounded number of evidence passages, so
    that responses remain focused and latency stays measurable.
23. As a support engineer, I want document ingestion performed before the live
    conversation, so that workers do not wait for corpus indexing.
24. As a support engineer, I want repeated document ingestion to be
    idempotent, so that the same manual or ticket report is not duplicated.
25. As a support engineer, I want the initial corpus to include one machine
    manual and one ticket report, so that the hackathon demo stays focused.
26. As a support engineer, I want future sources such as WhatsApp to fit behind
    the same retrieval interface, so that adding an ingestion channel does not
    change the voice session.
27. As a developer, I want the browser to connect directly to Gemini Live, so
    that realtime media does not incur an unnecessary backend proxy hop.
28. As a developer, I want the browser to use an ephemeral token, so that a
    long-lived Gemini credential is never exposed to users.
29. As a developer, I want the FastAPI backend to own protected credentials,
    token issuance, and retrieval, so that security-sensitive operations stay
    server-side.
30. As a developer, I want the Live session to emit a typed retrieval function
    call, so that the retrieval bridge has a stable contract.
31. As a developer, I want the function response to preserve the original call
    identifier, so that concurrent tool calls cannot be misrouted.
32. As a developer, I want interruptions to clear queued audio, so that stale
    answers do not continue after the worker speaks.
33. As a developer, I want session-ending events handled gracefully, so that
    reconnecting does not unnecessarily discard the conversation.
34. As a developer, I want each latency stage timestamped, so that I can
    distinguish VAD, retrieval, generation, and playback delay.
35. As a developer, I want a fake Live transport and fake search adapter, so
    that the end-to-end session behavior can be tested without network access.
36. As a developer, I want a fixed evaluation set of normal, ambiguous,
    no-match, and conflict questions, so that retrieval quality is measured
    independently from voice fluency.
37. As a demo operator, I want a clear reconnecting or offline state, so that
    workers understand when the internet connection prevents assistance.
38. As a demo operator, I want the system to assume internet connectivity for
    the first release, so that offline inference does not expand the MVP.

## Implementation Decisions

- The first client is a plain browser application using HTML, CSS, and
  JavaScript.
- The backend is Python with FastAPI.
- The browser owns the direct Gemini Live WebSocket session, microphone
  capture, streamed audio playback, and Live message dispatch.
- The backend owns user/session authorization, ephemeral-token issuance,
  protected Gemini credentials, and the retrieval adapter.
- The official Google GenAI Python SDK is used in FastAPI for backend Gemini
  operations. The browser uses its native WebSocket interface for the direct
  Live connection.
- The MVP assumes internet connectivity and displays reconnecting or offline
  state rather than attempting offline inference.
- One Live session represents one worker conversation. Machine context remains
  active until the worker changes it or ends the session.
- The Live session declares one retrieval function:
  `search_machine_knowledge`.
- The retrieval input carries the worker question and optional machine
  context, including machine model, component, error code, and relevant event
  date. Unknown values are omitted rather than represented as arbitrary
  strings.
- The retrieval output is bounded and traceable. It includes evidence text,
  source identity, source location, and an explicit `found`, `no_match`, or
  `ambiguous` status.
- Google File Search is used for the initial manual and ticket report corpus.
  File Search runs outside the Live session through the application’s bridge.
- The manual is authoritative. Ticket reports are supplementary historical
  evidence and cannot override manual guidance.
- The agent answers only from returned evidence, asks a focused clarification
  when context is insufficient, and escalates on no-match, conflict, or unsafe
  procedures.
- The browser displays source information while the spoken response remains
  concise.
- The first release is advisory and read-only. It does not execute machine
  controls, create tickets, update tickets, or ingest WhatsApp messages.
- Raw audio is not stored by default. Debugging logs contain minimal,
  redacted text and event timings.
- Latency instrumentation records speech-end, tool-call, retrieval-complete,
  function-response-sent, first-audio-received, and first-audio-played events.
- The initial build order is:
  1. secure ephemeral-token endpoint;
  2. browser Live audio loop;
  3. mocked retrieval tool;
  4. real File Search bridge;
  5. evaluation and latency tracing.
- The architecture follows ADR-0001: direct Live connection with a
  server-side RAG bridge.

## Testing Decisions

- The primary seam is an end-to-end session orchestrator driven by fake Live
  WebSocket events and a fake File Search adapter.
- Tests verify observable behavior: tool-call routing, call-ID correlation,
  function-response delivery, grounded evidence status, no-match escalation,
  conflict escalation, interruption playback clearing, and latency events.
- A separate small authentication contract test verifies denied access,
  accepted token issuance, and the invariant that long-lived credentials never
  reach browser code.
- FastAPI retrieval tests use a fake search adapter before network-backed File
  Search tests are introduced.
- The evaluation set contains approximately 20–30 Kannada or Kannada-English
  questions spanning successful retrieval, ambiguity, no-match, and conflicting
  sources. Each case records expected evidence source and expected safe
  behavior.
- Tests check external behavior and source traceability, not SDK internals,
  exact prompt wording, or implementation-private helper calls.
- There is no existing application test prior art in this empty workspace; the
  new session seam and retrieval contract become the initial testing pattern.

## Out of Scope

- Offline inference or offline document retrieval.
- Native mobile applications.
- WhatsApp ingestion.
- Automatic ticket creation, ticket updates, or workflow integration.
- Machine-control execution or autonomous maintenance actions.
- Multi-agent orchestration.
- Fine-tuning or training a Kannada model.
- Custom embeddings and a self-managed vector database unless File Search is
  later shown to be insufficient.
- Audio/video corpus ingestion where the initial File Search path does not
  support it.
- Full workforce identity, roles, and permissions beyond the lightweight
  session protection needed for the demo.
- Storing raw worker audio by default.
- A production latency SLA before real traces exist.

## Further Notes

The Live API and related capabilities are documented as preview features.
Model-specific support for asynchronous function calling, quotas, session
limits, and Kannada quality must be verified against the selected account and
model during implementation.

The first complete vertical slice is done when a worker can ask a Kannada
troubleshooting question about the selected machine, receive a grounded spoken
answer with a source card, and see safe no-match escalation with timing data.
