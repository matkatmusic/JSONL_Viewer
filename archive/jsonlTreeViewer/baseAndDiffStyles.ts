export const BASE_AND_DIFF_STYLES = `  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
    font-size: 13px;
    background: #1a1a2e;
    color: #e0e0e0;
    padding: 20px;
    line-height: 1.6;
  }
  h1 {
    color: #7ecfff;
    font-size: 16px;
    margin-bottom: 8px;
  }
  .stats {
    color: #888;
    font-size: 12px;
    margin-bottom: 20px;
    border-bottom: 1px solid #333;
    padding-bottom: 10px;
  }
  .node {
    padding: 2px 4px;
    cursor: pointer;
    white-space: nowrap;
    border-radius: 3px;
  }
  .node:hover {
    background: #2a2a4e;
  }
  .node.orphaned {
    opacity: 0.5;
  }
  .node.orphaned:hover {
    opacity: 0.8;
  }
  .toggle {
    color: #7ecfff;
    font-weight: bold;
    user-select: none;
    display: inline-block;
    width: 24px;
  }
  .label {
    color: #e0e0e0;
  }
  .node.active > .label {
    color: #c8e6c9;
  }
  .node.orphaned > .label {
    color: #999;
  }
  .node.has-diff {
    opacity: 0.9 !important;
    background: rgba(255, 152, 0, 0.08);
    border-left: 3px solid #ff9800;
    padding-left: 8px;
  }
  .diff-badge {
    display: inline-block;
    background: #ff9800;
    color: #1a1a2e;
    font-size: 11px;
    font-weight: bold;
    padding: 0 6px;
    border-radius: 3px;
    margin-left: 8px;
  }
  .diff-container {
    margin: 4px 0;
  }
  .diff-view {
    background: #0d1117;
    border: 1px solid #333;
    border-radius: 4px;
    overflow-x: auto;
    margin: 4px 0;
    max-height: 500px;
    overflow-y: auto;
  }
  .diff-header {
    background: #161b22;
    color: #8b949e;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: bold;
    border-bottom: 1px solid #333;
  }
  .diff-hunk {
    border-bottom: 1px solid #21262d;
  }
  .diff-hunk:last-child {
    border-bottom: none;
  }
  .diff-line {
    font-size: 12px;
    line-height: 1.5;
    padding: 0 12px;
    white-space: pre;
  }
  .diff-line.diff-add {
    background: rgba(63, 185, 80, 0.15);
    color: #7ee787;
  }
  .diff-line.diff-del {
    background: rgba(248, 81, 73, 0.15);
    color: #ffa198;
  }
  .diff-line.diff-ctx {
    color: #8b949e;
  }
  .diff-line.diff-range {
    color: #6e7681;
    background: rgba(56, 139, 253, 0.1);
    padding: 4px 12px;
  }
  .diff-ln {
    display: inline-block;
    width: 40px;
    color: #484f58;
    text-align: right;
    margin-right: 8px;
    user-select: none;
  }
  .diff-text {
    white-space: pre;
  }`;
