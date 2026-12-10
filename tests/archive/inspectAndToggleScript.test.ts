import { test } from "node:test";
import assert from "node:assert/strict";
import { INSPECT_AND_TOGGLE_SCRIPT } from "../../archive/jsonlTreeViewer/inspectAndToggleScript.ts";

test("test_INSPECT_AND_TOGGLE_SCRIPT_defines_syntaxHighlight_and_the_tree_click_handler", () => {
    assert.equal(INSPECT_AND_TOGGLE_SCRIPT.startsWith("function syntaxHighlight(json) {"), true);
    assert.equal(INSPECT_AND_TOGGLE_SCRIPT.includes("document.getElementById('tree').addEventListener('click'"), true);
});

test("test_INSPECT_AND_TOGGLE_SCRIPT_is_valid_javascript", () => {
    // Parsing (not running) the script proves the template-literal escapes left valid code.
    new Function(INSPECT_AND_TOGGLE_SCRIPT);
});
