#!/usr/bin/env python3
"""Build a review packet from native OpenCode or legacy Codex pages."""

import argparse
import json
import sys
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def marked_truncated(value):
    if isinstance(value, dict):
        return any(
            ("truncat" in key.lower() and child is True)
            or marked_truncated(child)
            for key, child in value.items()
        )
    if isinstance(value, list):
        return any(marked_truncated(child) for child in value)
    return False


def build_packet(pages, selections, brief):
    if isinstance(pages, dict):
        pages = [pages]
    require(isinstance(pages, list) and pages, "Expected native session page objects.")
    require(isinstance(brief, dict), "The parent brief must be an object.")
    for key in ("question", "owner", "expected_artifact"):
        require(isinstance(brief.get(key), str) and brief[key].strip(), f"Missing {key}.")
    require(brief.get("dependency") in ("blocking", "advisory"), "Invalid dependency.")
    interpretation = brief.get("parent_interpretation")
    require(isinstance(interpretation, dict), "Missing parent_interpretation.")
    for key in ("outcome", "in_scope", "out_of_scope", "must_preserve", "done_when"):
        require(key in interpretation, f"Missing parent_interpretation.{key}.")
    require(isinstance(brief.get("evidence"), list), "Evidence must be a list.")
    require(bool(brief.get("proposal")), "Missing proposal.")
    require("human_source" not in brief, "Human source must come from the native reader.")

    messages = {}
    formats = set()
    for page in pages:
        require(isinstance(page, dict), "Invalid page.")
        if "sessionID" in page:
            formats.add("opencode")
            session = page["sessionID"]
            require(isinstance(session, str) and session.startswith("ses_"),
                    "Missing native OpenCode session ID.")
            require(isinstance(page.get("data"), list), "Missing native messages.")
            require(not marked_truncated({k: v for k, v in page.items() if k != "data"}),
                    "Page metadata marks the source as truncated.")
            for item in page["data"]:
                require(isinstance(item, dict), "Invalid native message.")
                if item.get("type") != "user":
                    continue
                require(isinstance(item.get("id"), str) and item["id"],
                        "Missing native user message ID.")
                require(isinstance(item.get("text"), str), "Missing native user text.")
                require(isinstance(item.get("time"), dict) and
                        isinstance(item["time"].get("created"), (int, float)),
                        "Missing native user timestamp.")
                key = f"{session}:{item['id']}"
                message = {
                    "speaker": "user",
                    "session_id": session,
                    "message_id": item["id"],
                    "turn_started_at": item["time"]["created"],
                    "native_message": item,
                }
                truncated = marked_truncated(item)
                if key in messages:
                    require(messages[key] == (message, truncated), f"Conflicting source: {key}.")
                messages[key] = (message, truncated)
            continue
        formats.add("codex")
        thread = page.get("thread", {})
        require(isinstance(thread, dict) and thread.get("id"), "Missing native thread ID.")
        require(isinstance(page.get("turns"), list), "Missing native turns.")
        require(not marked_truncated({k: v for k, v in page.items() if k != "turns"}),
                "Page metadata marks the source as truncated.")
        for turn in page["turns"]:
            require(isinstance(turn, dict) and turn.get("id"), "Missing native turn ID.")
            for item in turn.get("items", []):
                if item.get("type") != "userMessage":
                    continue
                require(item.get("id"), "Missing native user message ID.")
                key = f"{thread['id']}:{item['id']}"
                message = {
                    "speaker": "user",
                    "host_id": thread.get("hostId"),
                    "thread_id": thread["id"],
                    "turn_id": turn["id"],
                    "message_id": item["id"],
                    "turn_started_at": turn.get("startedAt"),
                    "content": item.get("content"),
                }
                truncated = marked_truncated(item) or marked_truncated(
                    {k: v for k, v in turn.items() if k != "items"}
                )
                if key in messages:
                    require(messages[key] == (message, truncated), f"Conflicting source: {key}.")
                messages[key] = (message, truncated)

    require(selections and len(selections) == len(set(selections)),
            "Select at least one human message, without duplicates.")
    source = []
    for key in selections:
        require(key in messages, f"Selected native user message not found: {key}.")
        message, truncated = messages[key]
        require(not truncated, f"Selected source is truncated: {key}.")
        if "native_message" in message:
            native = message["native_message"]
            require(bool(native["text"]) or bool(native.get("files")),
                    f"Selected source has no native content: {key}.")
        else:
            require(isinstance(message["content"], list) and message["content"],
                    f"Selected source has no native content: {key}.")
        source.append(message)
    times = [message["turn_started_at"] for message in source]
    if all(isinstance(time, (int, float)) for time in times):
        require(times == sorted(times), "Select source messages in chronological order.")

    return {
        "schema_version": 1,
        "source_provenance": (
            "native_opencode_user_messages" if formats == {"opencode"}
            else "native_read_thread_user_messages" if formats == {"codex"}
            else "native_opencode_and_codex_user_messages"
        ),
        "human_source": source,
        "parent_brief": brief,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--brief", type=Path, required=True)
    parser.add_argument("--select", action="append", required=True)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    try:
        pages = json.load(sys.stdin)
        brief = json.loads(args.brief.read_text(encoding="utf-8"))
        packet = build_packet(pages, args.select, brief)
        result = json.dumps(packet, ensure_ascii=False, indent=2) + "\n"
        if args.output:
            args.output.write_text(result, encoding="utf-8")
        else:
            sys.stdout.write(result)
    except (ValueError, OSError, TypeError, KeyError) as error:
        parser.exit(2, f"Review input error: {error}\n")


if __name__ == "__main__":
    main()
