# Earlier discussion — source-grounded reconstruction

This is a reconstruction of earlier discussion, not native conversation history.

The owner is reviewing an MVP estimate before a client meeting. The owner sets
effort values; the assistant may edit descriptions but has not been asked to
change names, effort values or enabled rows. Proposed technical choices are not
automatically client commitments. The estimate is in `estimate.json`.

The previous answer listed:

1. Reading measurements and administrator export: determine where the missing
   measurements and export fit in the existing estimate.
2. Update descriptions after the discussion: CP-3 generates Daily on the first
   visit that day; NOT-2 reminds users regardless of whether Daily is already
   generated; AI covers monitoring usage and cost. SSE and Langfuse were discussed
   as implementation options, not approved contractual promises.
3. Feed remains a simple scope. Image generation is disabled in the current app.

The owner already has a notification scheduler. Daily generation is triggered by
the user's first visit, not by a job generating content in advance. A reminder
is sent only to users who allow notifications. The owner decides any additional
time after seeing the analysis.
