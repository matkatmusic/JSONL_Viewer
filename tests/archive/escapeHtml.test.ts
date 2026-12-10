import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHtml } from "../../archive/jsonlTreeViewer/escapeHtml.ts";

test("test_escapeHtml_escapes_ampersand_angle_brackets_and_quotes", () => {
    assert.equal(escapeHtml(`<a href="x">&</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
});
