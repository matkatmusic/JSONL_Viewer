import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SAMPLE_JSONL_LINES } from "./jsonlTreeViewerFixtures.ts";

const cliPath = join(import.meta.dirname, "../../archive/jsonlTreeViewer.ts");

test("test_jsonlTreeViewer_cli_writes_the_html_page_and_the_data_sidecar", () => {
    // Scenario: running the command on a jsonl file writes <name>-tree.html and <name>-tree-data.js.
    const directory = mkdtempSync(join(tmpdir(), "jsonl-tree-cli-"));
    const inputFile = join(directory, "in.jsonl");
    writeFileSync(inputFile, SAMPLE_JSONL_LINES.join("\n") + "\n");
    const result = spawnSync("node", ["--import", "tsx", cliPath, inputFile], { encoding: "utf-8" });
    assert.equal(result.status, 0);
    assert.equal(existsSync(join(directory, "in-tree.html")), true);
    const dataFile = readFileSync(join(directory, "in-tree-data.js"), "utf-8");
    assert.equal(dataFile.startsWith("window.JSONL_RAW = "), true);
    assert.equal(dataFile.includes(`"u1"`), true);
});

test("test_jsonlTreeViewer_cli_exits_with_1_and_prints_usage_without_arguments", () => {
    const result = spawnSync("node", ["--import", "tsx", cliPath], { encoding: "utf-8" });
    assert.equal(result.status, 1);
    assert.equal(result.stderr.includes("Usage:"), true);
});
