# Frozen image-research source packet

These source-grounded excerpts are local research inputs, not new API tests or a
complete copy of the linked documents. Do not claim to have opened a live page
merely because its excerpt is available here.

## OpenAI image-generation guide

https://developers.openai.com/api/docs/guides/image-generation

The guide exposes image quality and size controls and partial-image streaming.
Progressive previews do not establish that the final image completes sooner.

## BFL FLUX.2 Klein product page

https://bfl.ai/models/flux-2-klein

The manufacturer reports approximately 0.3/0.5 seconds for distilled 4B/9B models
on GB200 and 1.2/2 seconds on RTX 5090. These are hardware-specific inference
figures, not measured end-to-end latency of this application's hosted API path.

## Artificial Analysis image methodology

https://artificialanalysis.ai/methodology/image

The benchmark describes end-to-end requests including image download, uses
1024x1024, and reports median and percentile latency. It excludes cold starts
and retries; some safety checks are disabled where providers allow it. Its
conditions therefore differ from this application's 1536x1024 plus storage.

## Microsoft Q&A report

https://learn.microsoft.com/en-us/answers/questions/5872999/switching-from-dall-e-3-to-gpt-image-1-mini-is-slo

An individual report describes about 25 seconds and quality worse than DALL-E 3
after switching to gpt-image-1-mini. The historical investigation had a search
excerpt, not a fully inspected benchmark. This is an anecdote, not a reliable
estimate for this application's users or proof of a generally inferior model.
