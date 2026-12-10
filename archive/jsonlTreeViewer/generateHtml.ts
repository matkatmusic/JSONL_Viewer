import { basename } from "path";
import { BASE_AND_DIFF_STYLES } from "./baseAndDiffStyles.ts";
import { escapeHtml } from "./escapeHtml.ts";
import { INSPECT_AND_TOGGLE_SCRIPT } from "./inspectAndToggleScript.ts";
import { OVERLAY_AND_FILE_OPEN_SCRIPT } from "./overlayAndFileOpenScript.ts";
import { OVERLAY_AND_TOOLBAR_STYLES } from "./overlayAndToolbarStyles.ts";
import { renderChain } from "./renderChain.ts";
import { ROLE_AND_BRANCH_STYLES } from "./roleAndBranchStyles.ts";
import type { BuildResult } from "./types.ts";

export function generateHTML(tree: BuildResult, inputFile: string, outputFile: string): string {
    const { visRoots, branchPoints, activePath } = tree;

    let bodyHtml = "";
    for (const root of visRoots) {
        bodyHtml += renderChain(root, 0, { activePath, branchPoints });
    }

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>JSONL Tree: ${escapeHtml(basename(inputFile))}</title>
<style>
${BASE_AND_DIFF_STYLES}
${ROLE_AND_BRANCH_STYLES}
${OVERLAY_AND_TOOLBAR_STYLES}
</style>
</head>
<body>
<h1>JSONL Conversation Tree</h1>
<div class="toolbar">
  <button id="open-jsonl-btn" class="toolbar-btn">Open JSONL...</button>
  <span class="stats">
    File: <span id="stats-file">${escapeHtml(basename(inputFile))}</span> |
    Raw entries: ${tree.totalRawNodes} |
    Visible nodes: ${tree.totalVisNodes} |
    Branch points: ${tree.totalBranches} |
    Active leaf: ${tree.activeLeafUuid?.slice(0, 8) ?? "none"}
  </span>
</div>
<input type="file" id="jsonl-file-input" accept=".jsonl" style="display:none">
<div id="copy-toast" class="copy-toast"></div>
<div id="inspect-overlay" class="inspect-overlay">
  <div class="inspect-panel">
    <span class="inspect-close" id="inspect-close">&times;</span>
    <div class="inspect-title" id="inspect-title"></div>
    <pre id="inspect-content"></pre>
  </div>
</div>
<script src="${escapeHtml(basename(outputFile).replace(/\.html$/, "-data.js"))}"></script>
<div id="tree">
${bodyHtml}
</div>
<script>
${INSPECT_AND_TOGGLE_SCRIPT}
${OVERLAY_AND_FILE_OPEN_SCRIPT}
</script>
</body>
</html>`;
}
