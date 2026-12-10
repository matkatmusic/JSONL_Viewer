export const OVERLAY_AND_FILE_OPEN_SCRIPT = `document.getElementById('inspect-close').addEventListener('click', function() {
  document.getElementById('inspect-overlay').classList.remove('show');
});
document.getElementById('inspect-overlay').addEventListener('click', function(e) {
  if (e.target === this) this.classList.remove('show');
});
document.getElementById('open-jsonl-btn').addEventListener('click', function() {
  document.getElementById('jsonl-file-input').click();
});
document.getElementById('jsonl-file-input').addEventListener('change', function(e) {
  var file = e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    var text = ev.target.result;
    var lines = text.split('\\n');
    var newRaw = {};
    var count = 0;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      try {
        var obj = JSON.parse(line);
        if (obj.uuid) {
          newRaw[obj.uuid] = line;
          count++;
        }
      } catch(ex) {}
    }
    window.JSONL_RAW = newRaw;
    document.getElementById('stats-file').textContent = file.name;
    var toast = document.getElementById('copy-toast');
    toast.textContent = 'Loaded ' + count + ' entries from ' + file.name + ' (inspect data updated, re-run generator for tree view)';
    toast.classList.add('show');
    setTimeout(function() { toast.classList.remove('show'); }, 3000);
  };
  reader.readAsText(file);
});`;
