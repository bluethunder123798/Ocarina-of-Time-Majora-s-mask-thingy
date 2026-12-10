(() => {
  const NOTE_MAP = {
    A:  { freq: 293.66, label: "D4", symbol: "A",  color: "blue",   topPct: 80 },
    CD: { freq: 349.23, label: "F4", symbol: "▼",  color: "yellow", topPct: 60 },
    CR: { freq: 440.00, label: "A4", symbol: "▶",  color: "yellow", topPct: 40 },
    CL: { freq: 493.88, label: "B4", symbol: "◀",  color: "yellow", topPct: 22 },
    CU: { freq: 587.33, label: "D5", symbol: "▲",  color: "yellow", topPct: 5 }
  };

  let audioCtx = null;
  let pitchShift = 0; // -1 flat, 0 natural, +1 sharp
  let selectedSong = null;
  let mode = "free"; // "free" | "auto" | "learn"
  let learnIndex = 0;
  let autoTimers = [];
  let recentBuffer = [];

  const buttons = document.querySelectorAll(".oca-btn");
  const notesTrack = document.getElementById("notes-track");
  const activeNoteLabel = document.getElementById("active-note-label");
  const songTitleDisplay = document.getElementById("song-title-display");
  const practiceControls = document.getElementById("practice-controls");
  const sequenceStrip = document.getElementById("sequence-strip");
  const melodyModal = document.getElementById("melody-modal");
  const songList = document.getElementById("song-list");
  const toastEl = document.getElementById("toast");

  const btnFlat = document.getElementById("btn-flat");
  const btnSharp = document.getElementById("btn-sharp");
  const btnClearStaff = document.getElementById("btn-clear-staff");
  const btnMelodyBook = document.getElementById("btn-melody-book");
  const btnFreePlay = document.getElementById("btn-free-play");
  const btnCloseModal = document.getElementById("btn-close-modal");
  const btnAutoPlay = document.getElementById("btn-auto-play");
  const btnLearnMode = document.getElementById("btn-learn-mode");
  const btnStopSong = document.getElementById("btn-stop-song");

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playOcarinaTone(baseFreq, durationSec = 0.42, shift = pitchShift) {
    ensureAudio();
    const now = audioCtx.currentTime;
    const freq = baseFreq * Math.pow(2, shift / 12);

    const osc = audioCtx.createOscillator();
    const subOsc = audioCtx.createOscillator();
    const vibrato = audioCtx.createOscillator();
    const vibratoGain = audioCtx.createGain();
    const masterGain = audioCtx.createGain();

    // Warm breathy ocarina timbre
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq * 2, now);

    const subGain = audioCtx.createGain();
    subGain.gain.setValueAtTime(0.06, now);

    // Subtle vocal vibrato
    vibrato.type = "sine";
    vibrato.frequency.setValueAtTime(5.4, now);
    vibratoGain.gain.setValueAtTime(3.2, now);
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);

    // Envelope
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.32, now + 0.045);
    masterGain.gain.exponentialRampToValueAtTime(0.22, now + durationSec * 0.7);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec + 0.14);

    osc.connect(masterGain);
    subOsc.connect(subGain);
    subGain.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    osc.start(now);
    subOsc.start(now);
    vibrato.start(now);

    const stopAt = now + durationSec + 0.16;
    osc.stop(stopAt);
    subOsc.stop(stopAt);
    vibrato.stop(stopAt);
  }

  function renderNoteOnStaff(key, shift = pitchShift) {
    const info = NOTE_MAP[key];
    if (!info) return;

    const noteEl = document.createElement("div");
    noteEl.className = "staff-note";

    const head = document.createElement("div");
    head.className = `note-head ${info.color}`;
    head.style.top = `${info.topPct}%`;
    const accidental = shift === 1 ? "♯" : shift === -1 ? "♭" : "";
    head.textContent = info.symbol + accidental;

    noteEl.appendChild(head);
    notesTrack.appendChild(noteEl);

    while (notesTrack.children.length > 12) {
      notesTrack.removeChild(notesTrack.firstChild);
    }
    notesTrack.scrollLeft = notesTrack.scrollWidth;

    activeNoteLabel.textContent = `Played: ${info.label}${accidental} (${info.symbol})`;
  }

  function flashButton(key, durationMs = 240) {
    const btn = document.querySelector(`.oca-btn[data-key="${key}"]`);
    if (!btn) return;
    btn.classList.add("playing");
    setTimeout(() => btn.classList.remove("playing"), durationMs);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => toastEl.classList.add("hidden"), 2500);
  }

  function clearAutoTimers() {
    autoTimers.forEach(id => clearTimeout(id));
    autoTimers = [];
  }

  function updateTargetHighlight() {
    buttons.forEach(b => b.classList.remove("target-next"));
    if (mode !== "learn" || !selectedSong) return;

    const step = selectedSong.notes[learnIndex];
    if (step) {
      const targetBtn = document.querySelector(`.oca-btn[data-key="${step.key}"]`);
      if (targetBtn) targetBtn.classList.add("target-next");
    }
    renderSequenceStrip();
  }

  function renderSequenceStrip() {
    if (!selectedSong) {
      sequenceStrip.classList.add("hidden");
      return;
    }
    sequenceStrip.classList.remove("hidden");
    sequenceStrip.innerHTML = "";

    selectedSong.notes.forEach((step, idx) => {
      const chip = document.createElement("span");
      chip.className = "seq-chip";
      if (mode === "learn") {
        if (idx < learnIndex) chip.classList.add("done");
        if (idx === learnIndex) chip.classList.add("current");
      }
      chip.textContent = NOTE_MAP[step.key].symbol;
      sequenceStrip.appendChild(chip);
    });
  }

  function checkFreePlayMatch(key) {
    recentBuffer.push(key);
    if (recentBuffer.length > 10) recentBuffer.shift();

    for (const song of OCARINA_SONGS) {
      const seq = song.notes.map(n => n.key);
      if (recentBuffer.length >= seq.length) {
        const tail = recentBuffer.slice(-seq.length);
        if (tail.every((val, i) => val === seq[i])) {
          showToast(`✨ You played ${song.title}!`);
          recentBuffer = [];
          break;
        }
      }
    }
  }

  function handleNoteInput(key, isAutomated = false, customDur = 0.4) {
    const info = NOTE_MAP[key];
    if (!info) return;

    const shiftToUse = isAutomated ? 0 : pitchShift;
    playOcarinaTone(info.freq, customDur, shiftToUse);
    flashButton(key, Math.max(180, customDur * 850));
    renderNoteOnStaff(key, shiftToUse);

    if (isAutomated) return;

    if (mode === "learn" && selectedSong) {
      const expected = selectedSong.notes[learnIndex];
      if (expected && expected.key === key) {
        learnIndex++;
        if (learnIndex >= selectedSong.notes.length) {
          showToast(`🎉 Mastered ${selectedSong.title}!`);
          learnIndex = 0;
          setTimeout(updateTargetHighlight, 450);
        } else {
          updateTargetHighlight();
        }
      } else {
        activeNoteLabel.textContent = `Try ${NOTE_MAP[expected.key].symbol} (${NOTE_MAP[expected.key].label})`;
      }
    } else {
      checkFreePlayMatch(key);
    }
  }

  function startAutoPlay() {
    if (!selectedSong) return;
    clearAutoTimers();
    mode = "auto";
    btnAutoPlay.classList.add("active");
    btnLearnMode.classList.remove("active");
    buttons.forEach(b => b.classList.remove("target-next"));
    notesTrack.innerHTML = "";
    renderSequenceStrip();

    let elapsedMs = 150;
    selectedSong.notes.forEach((step, idx) => {
      const t = setTimeout(() => {
        // Highlight current chip during auto-play
        const chips = sequenceStrip.querySelectorAll(".seq-chip");
        chips.forEach((c, cIdx) => {
          c.classList.toggle("current", cIdx === idx);
          c.classList.toggle("done", cIdx < idx);
        });
        handleNoteInput(step.key, true, step.dur);
      }, elapsedMs);
      autoTimers.push(t);
      elapsedMs += step.dur * 1000 + 95;
    });

    const endTimer = setTimeout(() => {
      btnAutoPlay.classList.remove("active");
      sequenceStrip.querySelectorAll(".seq-chip").forEach(c => {
        c.classList.remove("current");
        c.classList.add("done");
      });
      showToast(`🎶 Finished ${selectedSong.title}`);
    }, elapsedMs + 150);
    autoTimers.push(endTimer);
  }

  function startLearnMode() {
    if (!selectedSong) return;
    clearAutoTimers();
    mode = "learn";
    learnIndex = 0;
    btnLearnMode.classList.add("active");
    btnAutoPlay.classList.remove("active");
    notesTrack.innerHTML = "";
    updateTargetHighlight();
    activeNoteLabel.textContent = "Tap the glowing button!";
  }

  function enterFreePlay() {
    clearAutoTimers();
    selectedSong = null;
    mode = "free";
    learnIndex = 0;
    recentBuffer = [];
    songTitleDisplay.textContent = "Free Play";
    practiceControls.classList.add("hidden");
    sequenceStrip.classList.add("hidden");
    btnFreePlay.classList.add("active");
    btnAutoPlay.classList.remove("active");
    btnLearnMode.classList.remove("active");
    buttons.forEach(b => b.classList.remove("target-next"));
  }

  function selectSong(song, initialAction = "learn") {
    selectedSong = song;
    songTitleDisplay.textContent = song.title;
    practiceControls.classList.remove("hidden");
    btnFreePlay.classList.remove("active");
    melodyModal.classList.add("hidden");
    renderSequenceStrip();

    if (initialAction === "auto") {
      startAutoPlay();
    } else {
      startLearnMode();
    }
  }

  function buildMelodyBook() {
    songList.innerHTML = "";
    OCARINA_SONGS.forEach(song => {
      const item = document.createElement("div");
      item.className = "song-item";

      const symbols = song.notes.map(n => NOTE_MAP[n.key].symbol).join(" ");
      item.innerHTML = `
        <div class="song-meta">
          <h3>${song.title}</h3>
          <p>${symbols}</p>
        </div>
        <div class="song-actions">
          <button class="mini-btn" data-action="auto">▶ Auto</button>
          <button class="mini-btn" data-action="learn">🎓 Learn</button>
        </div>
      `;

      item.querySelector('[data-action="auto"]').addEventListener("click", () => selectSong(song, "auto"));
      item.querySelector('[data-action="learn"]').addEventListener("click", () => selectSong(song, "learn"));
      songList.appendChild(item);
    });
  }

  // Button touch / click handlers
  buttons.forEach(btn => {
    const trigger = (e) => {
      e.preventDefault();
      if (mode === "auto") {
        clearAutoTimers();
        btnAutoPlay.classList.remove("active");
        mode = "free";
      }
      handleNoteInput(btn.dataset.key, false, 0.42);
    };
    btn.addEventListener("pointerdown", trigger);
  });

  // Keyboard support for desktop testing
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    const keyMap = {
      ArrowUp: "CU", w: "CU", W: "CU",
      ArrowDown: "CD", s: "CD", S: "CD",
      ArrowLeft: "CL", a: "CL", A: "CL",
      ArrowRight: "CR", d: "CR", D: "CR",
      " ": "A", Enter: "A", z: "A", Z: "A"
    };
    if (keyMap[e.key]) {
      e.preventDefault();
      handleNoteInput(keyMap[e.key], false, 0.42);
    }
  });

  btnFlat.addEventListener("click", () => {
    pitchShift = pitchShift === -1 ? 0 : -1;
    btnFlat.classList.toggle("active", pitchShift === -1);
    btnSharp.classList.remove("active");
  });

  btnSharp.addEventListener("click", () => {
    pitchShift = pitchShift === 1 ? 0 : 1;
    btnSharp.classList.toggle("active", pitchShift === 1);
    btnFlat.classList.remove("active");
  });

  btnClearStaff.addEventListener("click", () => {
    notesTrack.innerHTML = "";
    recentBuffer = [];
    activeNoteLabel.textContent = "Staff cleared";
  });

  btnMelodyBook.addEventListener("click", () => {
    melodyModal.classList.remove("hidden");
  });

  btnCloseModal.addEventListener("click", () => {
    melodyModal.classList.add("hidden");
  });

  melodyModal.addEventListener("click", (e) => {
    if (e.target === melodyModal) melodyModal.classList.add("hidden");
  });

  btnFreePlay.addEventListener("click", enterFreePlay);
  btnAutoPlay.addEventListener("click", startAutoPlay);
  btnLearnMode.addEventListener("click", startLearnMode);
  btnStopSong.addEventListener("click", enterFreePlay);

  buildMelodyBook();
})();
