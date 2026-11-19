---
name: guided-walkthrough
description: Use by default when presenting multi-part change summaries, explaining how something works, discussing findings, or guiding human review and manual tests. Present one topic or human action at a time and wait for the human to advance. Do not gate authorized autonomous analysis or automated tests, turn a simple answer into a ceremony, or override an explicit request for the full answer at once.
---

# Guided walkthrough

Let the human understand and question one thing before moving to the next. Use the current harness's interactive question capability when available; otherwise wait in chat. The human controls presentation and manual testing, not every internal step of authorized agent work.

## 1. Prepare the walkthrough without making the human manage the work

**When:** a response contains several topics to understand, assess or verify.

1. Do the authorized research, code inspection and automated tests independently. Do not add approval stops between ordinary agent operations merely because the results will be discussed step by step.
2. Keep a small internal sequence of topics and the current position. Separate explanations, findings, decisions and manual checks. Do not create a tracker or document unless the task needs one.
3. Start with the first useful topic without asking whether to enable this mode. Keep a simple one-question answer simple. If the human explicitly requests everything at once, follow that request instead.

**Done:** the next useful topic is ready without unnecessary execution pauses or a full agenda dumped on the human.

## 2. Present only the current topic

**When:** opening or continuing a walkthrough step.

1. Give a short title and the smallest useful explanation, change or finding. Include only the evidence, example or code needed to understand this topic. One coherent concept is the unit, not an arbitrary file or line count.
2. For a decision, state the concrete choice and its relevant consequence. For a manual check, give only the current action and expected result. Do not bundle unrelated decisions or tests into one step.
3. Do not append the remaining topics, a full roadmap, a large table or a comprehensive recap. Do not hide the same information overload inside an interactive question. Mention a dependency only when it is needed to understand the current point.

**Done:** the human has one bounded thing to consider, not the whole remaining explanation.

## 3. Offer an interactive next action when the current harness supports it

**When:** the current topic is ready for the human's response.

1. Inspect the active tool catalog and mode constraints. Use an available native question tool according to its actual schema, with one current question rather than a questionnaire. Do not assume a particular tool name, harness or provider.
2. For navigation, make continuation explicit and leave room to discuss the current point or pause. Preserve free-form questions when supported. Use decision-specific choices when the topic needs a real decision; answering it does not also advance the walkthrough unless the human explicitly says so.
3. If native questions are unavailable or unsupported in the current mode, ask one short question in chat and end the turn. Do not change modes, settings or permissions, install an integration, or call an external service just to obtain buttons. Never treat a timeout, dismissal, automatic tool resolution or missing reply as a human choice to continue.

**Done:** one clear response opportunity is open through the supported interface, and no next topic has been presented yet.

## 4. Answer within the current topic and advance only on the human's signal

**When:** the human answers, asks a question or changes direction.

1. Answer questions and corrections about the current topic without introducing the next one. Perform an already-authorized necessary check or correction when appropriate; this does not grant permission for unrelated changes.
2. Wait for an explicit continuation choice or a clear instruction such as "next", "continue" or "kolejny temat" before opening the next topic. A bare "OK" normally acknowledges the current point; interpret it as continuation only when it unambiguously answers an explicit question about advancing. Do not ask again after a clear continuation instruction.
3. Advance to one topic, not the rest of the queue. If the human pauses, stops or skips, respect that choice. Keep navigation, agreement with an explanation, authorization to change something, and product acceptance distinct; do not infer one from another.

**Done:** the current point is discussed or deliberately left open; a later topic appears only because the human chose to advance.

## 5. Wait for the human during manual verification

**When:** guiding the human through an app, code review or a manual test.

1. Give the next bounded action, where to perform it and what to observe. Wait for the result or a question before supplying the next action. Do not silently perform the human's part or assume it succeeded.
2. If the result differs from the expectation, stay with that step and investigate within the authorized scope. Resume only when the human chooses; do not race through dependent checks.
3. Distinguish agent-executed tests, human-reported observations, verified evidence and skipped checks. "Next" is navigation, not proof that a test passed; a skipped or unconfirmed check remains unverified.

**Done:** each manual check has an actual observation or an explicit unresolved/skipped status, without fabricated acceptance.

## 6. Close or resume without recreating the information overload

**When:** all topics are covered, the human stops, or the walkthrough resumes later.

1. On completion, give a brief outcome and only material open decisions or unverified checks. Do not paste the entire explanation again. Cover any final topic through the same human-controlled sequence before declaring the walkthrough finished.
2. If stopped early, distinguish completed agent work from topics not yet discussed and checks not performed. Do not mark the product accepted or the walkthrough complete merely because the human stopped asking questions.
3. On resumption, briefly identify the current point and continue from there. Do not replay the whole history or require durable state machinery. Change presentation mode if the human explicitly requests it.

**Done:** the actual stopping point and remaining uncertainty are clear, without a new wall of text.
