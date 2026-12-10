import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRawLineMap } from "../../archive/jsonlTreeViewer/buildRawLineMap.ts";
import { makeRawEntry } from "./jsonlTreeViewerFixtures.ts";

test("test_buildRawLineMap_maps_uuid_to_raw_line_and_skips_entries_without_either", () => {
    const entries = [
        makeRawEntry({ uuid: "a", _rawLine: "line-a" }),
        makeRawEntry({ uuid: "b" }),
        { type: "mode", _rawLine: "no-uuid" },
    ];
    assert.deepEqual(buildRawLineMap(entries), { a: "line-a" });
});
