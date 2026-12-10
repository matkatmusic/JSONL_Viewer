import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRawTree } from "../../archive/jsonlTreeViewer/buildRawTree.ts";
import { buildVisibleRoots, collectVisibleChildren, toVisNode } from "../../archive/jsonlTreeViewer/buildVisibleRoots.ts";
import { makeRawEntry, makeRawNode } from "./jsonlTreeViewerFixtures.ts";

test("test_toVisNode_marks_a_tool_result_with_originalFile_as_a_diff", () => {
    // Scenario: a toolUseResult with originalFile and structuredPatch becomes diff data.
    const node = makeRawNode("u", null, {
        toolUseResult: {
            originalFile: "x",
            filePath: "/a/b.ts",
            oldString: "x",
            structuredPatch: [{ oldStart: 1, newStart: 1, lines: ["-x", "+y"] }],
        },
    });
    const vis = toVisNode(node);
    assert.equal(vis.hasDiff, true);
    assert.equal(vis.diffFile, "/a/b.ts");
    assert.equal(vis.diffData!.opType, "edit");
    assert.equal(vis.diffData!.hunks.length, 1);
});

test("test_toVisNode_keeps_create_content_and_has_no_diff_without_originalFile", () => {
    const created = toVisNode(makeRawNode("u", null, { toolUseResult: { originalFile: null, filePath: "/n.ts", type: "create", content: "l1" } }));
    assert.equal(created.diffData!.content, "l1");
    const plain = toVisNode(makeRawNode("u", null, { toolUseResult: { other: 1 } }));
    assert.equal(plain.hasDiff, false);
    assert.equal(plain.diffData, null);
});

test("test_collectVisibleChildren_promotes_children_of_hidden_nodes", () => {
    // Scenario: a hidden attachment between two visible nodes disappears from the visible tree.
    const { rawMap } = buildRawTree([
        makeRawEntry({ uuid: "r", parentUuid: null }),
        makeRawEntry({ uuid: "h", parentUuid: "r", type: "attachment" }),
        makeRawEntry({ uuid: "v", parentUuid: "h", type: "assistant" }),
    ]);
    const children = collectVisibleChildren(rawMap.get("r")!);
    assert.deepEqual(children.map((n) => n.uuid), ["v"]);
});

test("test_buildVisibleRoots_returns_visible_roots_and_promotes_hidden_roots_children", () => {
    const { rawRoots } = buildRawTree([
        makeRawEntry({ uuid: "h", parentUuid: null, type: "attachment" }),
        makeRawEntry({ uuid: "v", parentUuid: "h", type: "user" }),
    ]);
    assert.deepEqual(buildVisibleRoots(rawRoots).map((n) => n.uuid), ["v"]);
});
