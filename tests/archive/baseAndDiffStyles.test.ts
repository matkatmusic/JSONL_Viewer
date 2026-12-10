import { test } from "node:test";
import assert from "node:assert/strict";
import { BASE_AND_DIFF_STYLES } from "../../archive/jsonlTreeViewer/baseAndDiffStyles.ts";

test("test_BASE_AND_DIFF_STYLES_styles_nodes_and_diff_lines", () => {
    assert.equal(BASE_AND_DIFF_STYLES.includes(".node.orphaned {"), true);
    assert.equal(BASE_AND_DIFF_STYLES.includes(".diff-line.diff-add {"), true);
});
