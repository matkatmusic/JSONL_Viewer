export const INSPECT_AND_TOGGLE_SCRIPT = `function syntaxHighlight(json) {
  return json.replace(/("(\\\\u[a-zA-Z0-9]{4}|\\\\[^u]|[^\\\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function(match) {
    var cls = 'json-number';
    if (/^"/.test(match)) {
      if (/:$/.test(match)) {
        cls = 'json-key';
      } else {
        cls = 'json-string';
      }
    } else if (/true|false/.test(match)) {
      cls = 'json-boolean';
    } else if (/null/.test(match)) {
      cls = 'json-null';
    }
    return '<span class="' + cls + '">' + match + '</span>';
  });
}

document.getElementById('tree').addEventListener('click', function(e) {
  const inspectBtn = e.target.closest('.inspect-btn');
  if (inspectBtn) {
    const uuid = inspectBtn.dataset.uuid;
    const overlay = document.getElementById('inspect-overlay');
    const title = document.getElementById('inspect-title');
    const content = document.getElementById('inspect-content');
    if (window.JSONL_RAW && window.JSONL_RAW[uuid]) {
      try {
        const parsed = JSON.parse(window.JSONL_RAW[uuid]);
        content.innerHTML = syntaxHighlight(JSON.stringify(parsed, null, 4));
      } catch(ex) {
        content.textContent = window.JSONL_RAW[uuid];
      }
    } else {
      content.textContent = '(not found in data file)';
    }
    title.textContent = 'UUID: ' + uuid;
    overlay.classList.add('show');
    return;
  }

  const copyBtn = e.target.closest('.copy-btn');
  if (copyBtn) {
    const line = copyBtn.dataset.line;
    const uuid = copyBtn.dataset.uuid;
    const text = 'Line: ' + line + '  UUID: ' + uuid;
    navigator.clipboard.writeText(text).then(function() {
      const toast = document.getElementById('copy-toast');
      toast.textContent = 'Copied: ' + text;
      toast.classList.add('show');
      setTimeout(function() { toast.classList.remove('show'); }, 1500);
    });
    return;
  }

  const toggle = e.target.closest('.toggle');
  if (!toggle) return;

  const branch = toggle.closest('.branch');
  if (branch && toggle.classList.contains('branch-toggle')) {
    const children = branch.querySelector('.branch-children');
    if (children) {
      const isOpen = children.style.display !== 'none';
      children.style.display = isOpen ? 'none' : 'block';
      toggle.textContent = isOpen ? '[+]' : '[-]';
    }
    return;
  }

  const node = toggle.closest('.node');
  if (node) {
    const next = node.nextElementSibling;
    if (next && next.classList.contains('tool-children')) {
      const isOpen = next.style.display !== 'none';
      next.style.display = isOpen ? 'none' : 'block';
      toggle.textContent = isOpen ? '[+]' : '[-]';
    } else if (next && next.classList.contains('diff-container')) {
      const isOpen = next.style.display !== 'none';
      next.style.display = isOpen ? 'none' : 'block';
      toggle.textContent = isOpen ? '[+]' : '[-]';
    } else {
      const isOpen = toggle.textContent.trim() === '[-]';
      toggle.textContent = isOpen ? '[+]' : '[-]';
    }
  }
});`;
