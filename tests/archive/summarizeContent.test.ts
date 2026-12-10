import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeContent } from "../../archive/jsonlTreeViewer/summarizeContent.ts";
import { makeRawEntry } from "./jsonlTreeViewerFixtures.ts";

test("test_summarizeContent_truncates_string_content_to_100_characters_without_newlines", () => {
    // Scenario: string content is cut to 100 characters and newlines become spaces.
    const entry = makeRawEntry({ message: { content: "a\n" + "b".repeat(200) } });
    const summary = summarizeContent(entry);
    assert.equal(summary.length, 100);
    assert.equal(summary.startsWith("a b"), true);
});

test("test_summarizeContent_returns_first_text_block", () => {
    // Scenario: a text block wins over blocks before it.
    const entry = makeRawEntry({ message: { content: [{ type: "thinking" }, { type: "text", text: "hello" }] } });
    assert.equal(summarizeContent(entry), "hello");
});

test("test_summarizeContent_names_block_types_when_there_is_no_text", () => {
    // Scenario: with no text block, the summary lists the block types.
    const entry = makeRawEntry({
        message: { content: [{ type: "tool_use", name: "Edit" }, { type: "tool_result" }, { type: "thinking" }, { type: "image" }] },
    });
    assert.equal(summarizeContent(entry), "tool_use:Edit, tool_result, thinking, image");
});

test("test_summarizeContent_falls_back_to_subtype_then_empty_marker", () => {
    // Scenario: an entry with no content uses its subtype, or "(empty)".
    assert.equal(summarizeContent(makeRawEntry({ subtype: "info" })), "info");
    assert.equal(summarizeContent(makeRawEntry({})), "(empty)");
});
