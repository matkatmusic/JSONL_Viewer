import { test } from "node:test";
import assert from "node:assert/strict";
import type { BuildResult, RenderContext } from "../../archive/jsonlTreeViewer/types.ts";
import { makeRawNode, makeVisNode } from "./jsonlTreeViewerFixtures.ts";

test("test_types_describe_a_build_result_and_render_context", () => {
    // Scenario: the shared types accept the shapes the viewer passes between modules.
    // Steps: build a node of each kind, put them in a BuildResult, and read the render context from it.
    const visNode = makeVisNode({ uuid: "v1" });
    const rawNode = makeRawNode("r1", null, {});
    const result: BuildResult = {
        visRoots: [visNode],
        branchPoints: new Set(),
        activePath: new Set(["v1"]),
        activeLeafUuid: "v1",
        totalRawNodes: 1,
        totalVisNodes: 1,
        totalBranches: 0,
    };
    const context: RenderContext = { activePath: result.activePath, branchPoints: result.branchPoints };
    // The context holds the same sets as the result.
    assert.equal(context.activePath.has("v1"), true);
    assert.equal(rawNode.uuid, "r1");
});
