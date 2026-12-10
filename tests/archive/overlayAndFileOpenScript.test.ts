import { test } from "node:test";
import assert from "node:assert/strict";
import { OVERLAY_AND_FILE_OPEN_SCRIPT } from "../../archive/jsonlTreeViewer/overlayAndFileOpenScript.ts";

test("test_OVERLAY_AND_FILE_OPEN_SCRIPT_wires_the_close_open_and_file_change_handlers", () => {
    assert.equal(OVERLAY_AND_FILE_OPEN_SCRIPT.includes("getElementById('inspect-close')"), true);
    assert.equal(OVERLAY_AND_FILE_OPEN_SCRIPT.includes("getElementById('open-jsonl-btn')"), true);
    assert.equal(OVERLAY_AND_FILE_OPEN_SCRIPT.includes("getElementById('jsonl-file-input')"), true);
});

test("test_OVERLAY_AND_FILE_OPEN_SCRIPT_is_valid_javascript", () => {
    new Function(OVERLAY_AND_FILE_OPEN_SCRIPT);
});
