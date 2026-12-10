import { test } from "node:test";
import assert from "node:assert/strict";
import { ROLE_AND_BRANCH_STYLES } from "../../archive/jsonlTreeViewer/roleAndBranchStyles.ts";

test("test_ROLE_AND_BRANCH_STYLES_styles_roles_and_branches", () => {
    assert.equal(ROLE_AND_BRANCH_STYLES.includes(".node.role-user-prompt {"), true);
    assert.equal(ROLE_AND_BRANCH_STYLES.includes(".branch-container {"), true);
});
