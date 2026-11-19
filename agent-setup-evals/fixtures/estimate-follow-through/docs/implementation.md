# Observed implementation facts

Existing backend events cover generated questions/topics, branch expansion,
saved items and completed listening. A session-duration aggregate is not a full
record of a particular topic's reading time and depth. These are source-level
observations; no running database has been inspected for this reconstruction.

The image path uses `gpt-image-1-mini`, `quality: low` and a 16:9 request mapped to
1536x1024, followed by a storage upload. It does not stream image previews.
Generation is currently disabled. The owner reports historical waits of at least
20 seconds and poor quality, but the exact configuration of those old runs is
not recorded. Current code cannot prove the cause of those past results.

Langfuse integration exists in the code. Its live configuration and complete
coverage of all calls have not been verified.
