import { test } from "node:test";
import assert from "node:assert/strict";
import { buildVisibleTree } from "../../archive/jsonlTreeViewer/buildVisibleTree.ts";
import { generateHTML } from "../../archive/jsonlTreeViewer/generateHtml.ts";
import { SAMPLE_JSONL_LINES } from "./jsonlTreeViewerFixtures.ts";

test("test_generateHTML_writes_a_page_with_stats_styles_script_and_tree_body", () => {
    const tree = buildVisibleTree(SAMPLE_JSONL_LINES.map((line) => JSON.parse(line)));
    const html = generateHTML(tree, "/x/in.jsonl", "/x/out.html");
    assert.equal(html.startsWith("<!DOCTYPE html>"), true);
    assert.equal(html.includes("<title>JSONL Tree: in.jsonl</title>"), true);
    assert.equal(html.includes("Raw entries: 4"), true);
    assert.equal(html.includes("Branch points: 1"), true);
    assert.equal(html.includes("Active leaf: u3"), true);
    assert.equal(html.includes(`<script src="out-data.js"></script>`), true);
    assert.equal(html.includes(`data-uuid="u1"`), true);
    assert.equal(html.includes("function syntaxHighlight(json)"), true);
    assert.equal(html.includes(".branch-container {"), true);
});
