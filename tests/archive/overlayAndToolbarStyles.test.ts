import { test } from "node:test";
import assert from "node:assert/strict";
import { OVERLAY_AND_TOOLBAR_STYLES } from "../../archive/jsonlTreeViewer/overlayAndToolbarStyles.ts";

test("test_OVERLAY_AND_TOOLBAR_STYLES_styles_overlay_toolbar_and_json_colors", () => {
    assert.equal(OVERLAY_AND_TOOLBAR_STYLES.includes(".inspect-overlay {"), true);
    assert.equal(OVERLAY_AND_TOOLBAR_STYLES.includes(".toolbar-btn {"), true);
    assert.equal(OVERLAY_AND_TOOLBAR_STYLES.includes(".json-null {"), true);
});
