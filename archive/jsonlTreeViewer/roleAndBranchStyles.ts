export const ROLE_AND_BRANCH_STYLES = `  .node.contains-diff {
    border-left: 3px solid #ff9800;
    padding-left: 8px;
  }
  .node.role-user-prompt {
    background: rgba(66, 165, 245, 0.1);
    border-left: 3px solid #42a5f5;
    padding-left: 8px;
  }
  .node.role-user-prompt > .label {
    color: #90caf9;
    font-weight: bold;
  }
  .node.role-user-prompt.orphaned > .label {
    color: #5a8ab5;
  }
  .node.role-assistant > .label {
    color: #b0bec5;
  }
  .node.role-assistant.active > .label {
    color: #cfd8dc;
  }
  .node.role-assistant.orphaned > .label {
    color: #78909c;
  }
  .node.role-tool-use,
  .node.role-user-tool-result {
    opacity: 0.45;
  }
  .node.role-tool-use:hover,
  .node.role-user-tool-result:hover {
    opacity: 0.75;
  }
  .node.role-tool-use > .label,
  .node.role-user-tool-result > .label {
    color: #90a4ae;
  }
  .node.role-tool-use.orphaned,
  .node.role-user-tool-result.orphaned {
    opacity: 0.25;
  }
  .node.role-system > .label {
    color: #616161;
    font-style: italic;
  }
  .node.role-system.active > .label {
    color: #757575;
  }
  .branch-container {
    border-left: 2px solid #444;
    padding-left: 8px;
    margin-top: 2px;
    margin-bottom: 2px;
  }
  .branch-header {
    color: #ff9800;
    font-weight: bold;
    font-size: 12px;
    margin: 4px 0 2px 0;
  }
  .branch {
    margin: 2px 0;
  }
  .branch-toggle {
    color: #ff9800;
    cursor: pointer;
    font-weight: bold;
    user-select: none;
    display: inline-block;
    width: 24px;
  }
  .branch-label {
    color: #ff9800;
    font-weight: bold;
  }
  .branch.active > .branch-label {
    color: #4caf50;
  }
  .branch.orphaned > .branch-label {
    color: #f44336;
  }
  .branch-children {
    margin-left: 20px;
  }`;
