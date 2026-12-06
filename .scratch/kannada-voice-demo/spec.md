# Kannada Industrial Voice Agent — Submission Prototype

**Status:** ready-for-agent

## Problem Statement

Food-factory maintenance technicians need a fast way to ask troubleshooting
questions in Kannada or Kannada-English while standing near a machine. The
submission must demonstrate a working voice interaction, grounded maintenance
guidance, and a credible safety boundary without requiring the complete
production CMMS or evaluation platform.

## Solution

Build a browser-first prototype for one representative machine. The browser
requests a short-lived Gemini Live token from a FastAPI backend, connects
directly to Gemini Live over a WebSocket, streams microphone audio, and plays
the model's streamed audio response.

When Gemini requests machine knowledge, FastAPI uses the existing Google File
Search store to perform semantic retrieval over two corpus sources supplied by
the team: one user manual and one company monthly ticket summary. Manual
guidance is authoritative; ticket-summary content is labeled historical and
supplementary. The browser displays the retrieved evidence source and safe
escalation state while the spoken answer remains concise.

The project is maintained in Git and pushed to a public GitHub repository. Cloud
deployment and demo recording are separate submission steps after the local
vertical slice is working and Google Cloud credits are available.

## User Stories

1. As a food-factory technician, I want to start a Kannada voice session, so
   that I can ask a maintenance question without typing.
2. As a food-factory technician, I want to hear a concise response, so that I
   can keep attention on the machine.
3. As a food-factory technician, I want to see the selected machine context, so
   that I know which equipment the response concerns.
4. As a food-factory technician, I want to ask about a symptom or error code,
   so that I can identify the next approved inspection.
5. As a food-factory technician, I want the response to cite the manual or
   ticket-summary source, so that I can verify the guidance.
6. As a food-factory technician, I want historical ticket evidence labeled
   clearly, so that I do not mistake it for an approved procedure.
7. As a food-factory technician, I want the agent to ask for clarification
   when the question is too ambiguous, so that it does not guess.
8. As a food-factory technician, I want the agent to state when no evidence is
   available, so that I know to contact support.
9. As a food-factory technician, I want conflicting or unsafe guidance to
   trigger escalation, so that I do not choose an unsafe workaround.
10. As a demo reviewer, I want to see a connected, reconnecting, or failed
    state, so that the prototype's network behavior is understandable.
11. As a demo reviewer, I want to see streamed model audio, so that the
    prototype proves a realtime voice interaction rather than a text-only
    chatbot.
12. As a demo reviewer, I want the browser to receive only a short-lived
    credential, so that the security boundary is credible.
13. As a developer, I want the long-lived Gemini credential kept in FastAPI,
    so that it is not exposed in browser code.
14. As a developer, I want the browser to connect directly to Gemini Live, so
    that the backend does not proxy realtime audio.
15. As a developer, I want retrieval behind a small adapter interface, so that
    the mock can later be replaced by File Search, Google ADK tools, or a
    cloud-backed CMMS sandbox.
16. As a developer, I want the original tool-call identifier preserved, so
    that retrieval responses cannot be delivered to the wrong Live request.
17. As a developer, I want interruptions to clear queued audio, so that stale
    responses do not continue after the technician speaks.
18. As a maintainer, I want all prototype changes committed through Git, so
    that the public repository provides a traceable implementation history.
19. As a submission reviewer, I want one public repository link, one working
    demo link, and one demo-video link, so that I can evaluate the prototype.

## Implementation Decisions

- The prototype has two runtime components: a plain browser client and a
  Python FastAPI backend.
- The browser owns microphone capture, direct Gemini Live WebSocket transport,
  streamed audio playback, connection state, and evidence cards.
- FastAPI owns lightweight session authorization, ephemeral-token issuance, and
  the retrieval adapter.
- The browser receives a short-lived, constrained Gemini Live token; the
  long-lived Gemini credential remains server-side.
- One Live session represents one technician conversation for one machine.
- The first machine context is fixed or selected from a small in-memory list.
- The Live session declares one retrieval function:
  `search_machine_knowledge`.
- The production/demo retrieval adapter calls the existing Google File Search
  store for semantic retrieval outside the Live session. It returns bounded
  evidence with `found`, `no_match`, or `ambiguous` status, source identity,
  source type, source location, and File Search citation metadata.
- A deterministic mock knowledge adapter remains available only as a test
  double and local fallback; it is not the primary demo retrieval path.
- The initial corpus consists of one user manual and one monthly company ticket
  summary. The actual document text is supplied through local configuration or
  fixture data and is not uploaded to the public repository if confidential.
- Manual evidence is authoritative. Monthly ticket-summary evidence is
  historical and supplementary. Conflicts produce escalation rather than an
  unqualified answer.
- The prototype is advisory and read-only. It does not execute machine
  controls, create tickets, update tickets, or perform CMMS writes.
- The first implementation may use a controlled demo session token rather than
  full workforce identity.
- The existing File Search store is used for the demo when its credentials are
  configured. Google ADK orchestration and cloud CMMS integration remain
  follow-up upgrades.
- The public repository is Git-managed. Secrets are supplied through
  environment variables and excluded from version control.
- Deployment and recording are intentionally deferred until the local
  vertical slice is validated.

## Testing Decisions

- The primary seam is the browser session orchestrator exercised with fake
  Live transport events and a fake knowledge adapter.
- Tests verify observable behavior: token acquisition, connection state,
  streamed audio routing, interruption handling, retrieval tool routing,
  original call-ID correlation, evidence display, no-match behavior,
  clarification behavior, and conflict or unsafe escalation.
- A small FastAPI HTTP contract test verifies authorized token issuance,
  denied requests, and non-disclosure of the long-lived credential.
- The session and contract tests use fake collaborators and do not call
  external services. A small adapter contract test verifies normalization of
  representative File Search results; live File Search verification is a
  separate opt-in smoke check.
- Assertions check user-visible behavior and traceable evidence fields, not
  SDK internals, private helper calls, or exact prompt wording.
- The initial acceptance walkthrough covers three fixed scenarios: grounded
  manual answer, ambiguous question requiring clarification, and conflicting
  or missing evidence requiring escalation.

## Out of Scope

- Cloud-backed CMMS integration.
- Google ADK adoption.
- Real Google File Search ingestion and idempotent corpus management.
- Automatic ticket creation, ticket updates, or engineer workflow integration.
- Proving 85 dB floor-noise barge-in performance.
- Production workforce identity, roles, and permissions.
- Offline inference or offline retrieval.
- Machine-control execution.
- WhatsApp ingestion.
- Native mobile clients.
- Persistent raw-audio storage.
- Production latency SLA or large-scale evaluation.
- Deployment and video recording during the initial implementation phase.

## Further Notes

The submission should describe the deferred items as the next product
iteration: cloud CMMS grounding, Google ADK structured tool-calling, and
measured 85 dB barge-in behavior.

The prototype is complete when a reviewer can open the browser, authorize a
session, ask one Kannada or Kannada-English maintenance question, hear a
streamed response, inspect the cited source card, and observe safe escalation
for an unsupported or conflicting question.
