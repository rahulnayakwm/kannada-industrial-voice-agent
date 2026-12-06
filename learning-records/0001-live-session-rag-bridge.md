# Live session and RAG bridge

The user can now describe the core message sequence: the Live session listens
to the worker, emits a function call, the application invokes File Search
through a separate retrieval step, returns a function response, and the Live
session continues with spoken audio. This matters because File Search is not a
direct Live API tool; the application owns the bridge.

## Evidence

The user first proposed a direct File Search flow, then corrected it to:
“Live Session -> Listen -> Question asked -> Live function call -> function
internally calls search_manual which uses File Search -> returns function
response -> play audio -> Live session continues.”
