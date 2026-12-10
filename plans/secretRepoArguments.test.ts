import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parseArguments } from "./secretRepoArguments.ts";

test("test_arguments_give_both_folders_as_paths", () => {
    const folder = mkdtempSync(join(tmpdir(), "args-"));
    const parsed = parseArguments(["--jsonl", folder, "--repo", folder]);
    assert.equal(parsed.jsonlFolder.toString(), folder);
    assert.equal(parsed.repoFolder.toString(), folder);
});

test("test_missing_flag_throws", () => {
    const folder = mkdtempSync(join(tmpdir(), "args-"));
    assert.throws(() => parseArguments(["--jsonl", folder]), /missing --repo/);
});

test("test_flag_without_value_throws", () => {
    const folder = mkdtempSync(join(tmpdir(), "args-"));
    assert.throws(() => parseArguments(["--jsonl", folder, "--repo"]), /--repo needs a folder/);
});

test("test_absent_folder_throws", () => {
    const folder = mkdtempSync(join(tmpdir(), "args-"));
    assert.throws(() => parseArguments(["--jsonl", folder, "--repo", join(folder, "nope")]), /does not exist/);
});

test("test_file_instead_of_folder_throws", () => {
    const folder = mkdtempSync(join(tmpdir(), "args-"));
    const filePath = join(folder, "f.txt");
    writeFileSync(filePath, "x");
    assert.throws(() => parseArguments(["--jsonl", folder, "--repo", filePath]), /is not a folder/);
});
