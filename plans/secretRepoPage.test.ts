import assert from "node:assert/strict";
import { test } from "node:test";
import { addEvent, RowKind, type RulerRow } from "./secretRepoRows.ts";
import { formatRowAsJavaScript, renderPage } from "./secretRepoPage.ts";

const TEMPLATE = [
    "<head>",
    '<div class="source">old project, old text.</div>',
    "<script>",
    "    // Real rows: old comment",
    "    const RULER_ROWS = [",
    '        ["old", {"edit":["x"]}]',
    "    ];",
    "    const AFTER = 1;",
    "</script>",
].join("\n");

function createSingleRow(): RulerRow {
    const rowsByInstant = new Map<string, RulerRow>();
    addEvent(rowsByInstant, "2026-01-01T00:00:00.000Z", RowKind.edit, "b.ts");
    addEvent(rowsByInstant, "2026-01-01T00:00:00.000Z", RowKind.edit, "a.ts");
    addEvent(rowsByInstant, "2026-01-01T00:00:00.000Z", RowKind.commit, "c.ts");
    return [...rowsByInstant.values()][0]!;
}

test("test_row_line_lists_kinds_in_slider_order_with_sorted_paths", () => {
    const line = formatRowAsJavaScript(createSingleRow());
    assert.equal(line, '        ["2026-01-01T00:00:00.000Z", {"commit":["c.ts"],"edit":["a.ts","b.ts"]}]');
});

test("test_render_replaces_the_rows_and_keeps_the_rest_of_the_page", () => {
    const page = renderPage(TEMPLATE, "Proj", [createSingleRow()]);
    assert.ok(page.includes('["2026-01-01T00:00:00.000Z"'));
    assert.ok(page.includes("All 1 merged ruler rows."));
    assert.ok(page.includes("    const AFTER = 1;"));
    assert.ok(!page.includes('["old"'));
});

test("test_render_names_the_project_and_escapes_html", () => {
    const page = renderPage(TEMPLATE, "A<b>&c", [createSingleRow()]);
    assert.ok(page.includes('<div class="source">A&lt;b&gt;&amp;c, real rows'));
});

test("test_render_throws_when_the_template_has_no_rows_block", () => {
    assert.throws(() => renderPage("<div class=\"source\">x</div>", "Proj", [createSingleRow()]), /does not match/);
});

test("test_render_keeps_dollar_signs_in_paths_literal", () => {
    const rowsByInstant = new Map<string, RulerRow>();
    addEvent(rowsByInstant, "2026-01-01T00:00:00.000Z", RowKind.edit, "$&.ts");
    const page = renderPage(TEMPLATE, "Proj", [...rowsByInstant.values()]);
    assert.ok(page.includes('"$&.ts"'));
});
