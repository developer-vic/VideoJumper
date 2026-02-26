(function () {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('fileInput');
  const playerSection = document.getElementById('playerSection');
  const video = document.getElementById('video');
  const slotsEl = document.getElementById('slots');
  const toast = document.getElementById('toast');
  let currentFileKey = null;  // storage key for current video
  let marks = {};             // { "1": seconds, "2": seconds, ... }
  let saveMode = false;       // true after P pressed, until 1-9 or escape

  const STORAGE_PREFIX = 'videomarks_';
  const DEADLINE = new Date(2026, 2, 1);  // March 1, 2026 00:00:00 local

  function isWithinPeriod() {
    return new Date() < DEADLINE;
  }

  function videoKey(file) {
    return file.name + '_' + file.size;
  }

  function storageKey(file) {
    return STORAGE_PREFIX + videoKey(file);
  }

  function loadMarks(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && typeof data === 'object') marks = data;
        else marks = {};
      } else marks = {};
    } catch (_) {
      marks = {};
    }
  }

  function saveMarks() {
    if (!currentFileKey) return;
    try {
      localStorage.setItem(currentFileKey, JSON.stringify(marks));
    } catch (_) {}
  }

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    return `${m}:${String(s).padStart(2,'0')}`;
  }

  function renderSlots() {
    slotsEl.innerHTML = '';
    for (let i = 1; i <= 9; i++) {
      const s = String(i);
      const sec = marks[s];
      const div = document.createElement('div');
      div.className = 'slot' + (sec != null ? ' has-time' : '');
      div.innerHTML = '<kbd>' + i + '</kbd>' + (sec != null ? formatTime(sec) : '—');
      slotsEl.appendChild(div);
    }
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      toast.classList.remove('show');
    }, 1500);
  }

  function openFile(file) {
    if (!isWithinPeriod()) {
      showToast('Not available after March 1, 2026');
      return;
    }
    if (!file || !file.type.startsWith('video/')) return;
    const key = storageKey(file);
    currentFileKey = key;
    loadMarks(key);
    renderSlots();
    video.src = URL.createObjectURL(file);
    video.load();
    dropZone.style.display = 'none';
    playerSection.classList.add('visible');
    video.focus();
  }

  function handleKeyDown(e) {
    if (!currentFileKey || !isWithinPeriod()) return;
    const k = e.key.toLowerCase();

    if (k === 'escape') {
      saveMode = false;
      return;
    }

    if (k === 'p') {
      saveMode = true;
      e.preventDefault();
      e.stopPropagation();
      showToast('Press 1–9 to save current position');
      return;
    }

    const n = parseInt(k, 10);
    if (n >= 1 && n <= 9) {
      const slot = String(n);
      if (saveMode) {
        const t = video.currentTime;
        marks[slot] = t;
        saveMarks();
        renderSlots();
        saveMode = false;
        e.preventDefault();
        e.stopPropagation();
        showToast('Saved slot ' + n + ' → ' + formatTime(t));
        return;
      }
      const to = marks[slot];
      if (to != null) {
        video.currentTime = to;
        e.preventDefault();
        e.stopPropagation();
        showToast('Jumped to slot ' + n);
      }
    }
  }

  dropZone.addEventListener('click', function () {
    fileInput.click();
  });

  dropZone.addEventListener('dragover', function (e) {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', function () {
    dropZone.classList.remove('dragover');
  });

  dropZone.addEventListener('drop', function (e) {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    openFile(file);
  });

  fileInput.addEventListener('change', function () {
    const file = fileInput.files[0];
    openFile(file);
  });

  document.getElementById('openAnother').addEventListener('click', function (e) {
    e.preventDefault();
    if (video.src) URL.revokeObjectURL(video.src);
    video.src = '';
    video.removeAttribute('src');
    currentFileKey = null;
    marks = {};
    playerSection.classList.remove('visible');
    dropZone.style.display = 'block';
    fileInput.value = '';
  });

  document.getElementById('clearMarksBtn').addEventListener('click', function (e) {
    e.preventDefault();
    if (!isWithinPeriod()) {
      showToast('Not available after March 1, 2026');
      return;
    }
    marks = {};
    saveMarks();
    renderSlots();
    showToast('Saved timestamps cleared');
  });

  video.addEventListener('click', function () {
    video.focus();
  });

  // Capture phase so keys work when video has focus or in fullscreen
  document.addEventListener('keydown', handleKeyDown, true);
})();
