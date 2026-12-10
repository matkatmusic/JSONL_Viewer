import { test } from "node:test";
import assert from "node:assert/strict";
import { renderDiffView } from "../../archive/jsonlTreeViewer/renderDiffView.ts";

test("test_renderDiffView_shows_each_line_of_a_created_file_as_an_addition", () => {
    const html = renderDiffView({ filePath: "/a/new.ts", opType: "create", hunks: [], content: "l1\nl2" });
    assert.equal(html.includes(`<div class="diff-header">new.ts (create)</div>`), true);
    assert.equal(html.split("diff-add").length - 1, 2);
    assert.equal(html.includes(`<span class="diff-text">+l2</span>`), true);
});

test("test_renderDiffView_renders_hunk_range_and_line_classes", () => {
    const html = renderDiffView({
        filePath: "/a/b.ts",
        opType: "edit",
        hunks: [{ oldStart: 1, newStart: 2, oldLines: 3, newLines: 4, lines: ["-x", "+y", " z"] }],
        content: null,
    });
    assert.equal(html.includes("@@ -1,3 +2,4 @@"), true);
    assert.equal(html.includes(`diff-line diff-del`), true);
    assert.equal(html.includes(`diff-line diff-add`), true);
    assert.equal(html.includes(`diff-line diff-ctx`), true);
});
