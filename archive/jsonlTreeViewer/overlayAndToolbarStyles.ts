export const OVERLAY_AND_TOOLBAR_STYLES = `  .copy-btn {
    display: none;
    font-size: 11px;
    cursor: pointer;
    opacity: 0.4;
    margin-left: 4px;
    vertical-align: middle;
  }
  .copy-btn:hover {
    opacity: 1.0;
  }
  .node:hover .copy-btn {
    display: inline;
  }
  .copy-toast {
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #4caf50;
    color: #fff;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 12px;
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none;
  }
  .copy-toast.show {
    opacity: 1;
  }
  .inspect-btn {
    display: none;
    font-size: 11px;
    cursor: pointer;
    opacity: 0.4;
    margin-left: 2px;
    color: #7ecfff;
    vertical-align: middle;
  }
  .inspect-btn:hover {
    opacity: 1.0;
  }
  .node:hover .inspect-btn {
    display: inline;
  }
  .inspect-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.6);
    z-index: 1000;
    display: none;
    justify-content: center;
    align-items: center;
  }
  .inspect-overlay.show {
    display: flex;
  }
  .inspect-panel {
    background: #0d1117;
    border: 1px solid #444;
    border-radius: 8px;
    max-width: 80vw;
    max-height: 80vh;
    overflow: auto;
    padding: 16px;
    position: relative;
  }
  .inspect-panel pre {
    color: #c9d1d9;
    font-size: 12px;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-all;
  }
  .inspect-close {
    position: absolute;
    top: 8px;
    right: 12px;
    color: #8b949e;
    cursor: pointer;
    font-size: 18px;
    font-weight: bold;
  }
  .inspect-close:hover {
    color: #fff;
  }
  .inspect-title {
    color: #7ecfff;
    font-size: 12px;
    margin-bottom: 8px;
  }
  .toolbar {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid #333;
  }
  .toolbar-btn {
    background: #2a2a4e;
    color: #7ecfff;
    border: 1px solid #444;
    border-radius: 4px;
    padding: 4px 12px;
    font-family: inherit;
    font-size: 12px;
    cursor: pointer;
  }
  .toolbar-btn:hover {
    background: #3a3a5e;
    border-color: #7ecfff;
  }
  .json-key { color: #79c0ff; }
  .json-string { color: #a5d6ff; }
  .json-number { color: #79c0ff; }
  .json-boolean { color: #ff7b72; }
  .json-null { color: #8b949e; }`;
