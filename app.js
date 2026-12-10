(() => {
  const synth = new ZeldaSynthEngine();
  let allControllerMode = false;
  let micMode = "off";
  const playedHistory = [];
  let recentButtonSeq = [];

  const canvas = document.getElementById("staff-canvas");
  const ctx = canvas.getContext("2d");
  const readoutEl = document.getElementById("active-note-readout");
  const bannerEl = document.getElementById("recognized-banner");

  function triggerNoteOn(keyId, source = "manual") {
    if ((keyId.startsWith("D") || keyId === "B") && !allControllerMode && source === "gamepad") {
      return;
    }
    const started = synth.startNote(keyId);
    if (!started) return;

    const noteDef = BASE_NOTES[keyId];
    const el = document.querySelector(`[data-note="${keyId}"], [data-dpad="${keyId}"]`);
    if (el) el.classList.add("pressed");

    let shiftText = "";
    if (synth.modifiers.flat) shiftText += "♭";
    if (synth.modifiers.sharp) shiftText += "♯";
    if (synth.modifiers.octave) shiftText += "+8va";

    readoutEl.textContent = `Playing: ${noteDef.label} (${noteDef.name}${shiftText}) — ${synth.instrument.toUpperCase()}`;

    playedHistory.push({
      keyId,
      label: noteDef.label,
      staffPos: noteDef.staffPos + (synth.modifiers.octave ? 4 : 0),
      isA: keyId === "A",
      isDpad: keyId.startsWith("D") || keyId === "B"
    });
    if (playedHistory.length > 14) playedHistory.shift();

    if (["A", "CD", "CR", "CL", "CU"].includes(keyId)) {
      recentButtonSeq.push(keyId);
      if (recentButtonSeq.length > 12) recentButtonSeq.shift();
      checkMelodyMatch();
    }

    drawStaff();
  }

  function triggerNoteOff(keyId) {
    synth.stopNote(keyId);
    const el = document.querySelector(`[data-note="${keyId}"], [data-dpad="${keyId}"]`);
    if (el) el.classList.remove("pressed");
  }

  function checkMelodyMatch() {
    const joined = recentButtonSeq.join(",");
    for (const song of ALL_SONGS) {
      const target = song.seq.join(",");
      if (joined.endsWith(target)) {
        bannerEl.textContent = `Played: ${song.title}!`;
        recentButtonSeq = [];
        setTimeout(() => {
          if (bannerEl.textContent.includes(song.title)) bannerEl.textContent = "";
        }, 4000);
        break;
      }
    }
  }

  function drawStaff() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    const topY = 34;
    const gap = 16;
    for (let i = 0; i < 5; i++) {
      const y = topY + i * gap;
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#334155";
    ctx.font = "68px serif";
    ctx.fillText("𝄞", 28, 102);

    const startX = 110;
    const stepX = 54;
    playedHistory.forEach((n, idx) => {
      const x = startX + idx * stepX;
      const y = 114 - n.staffPos * 8;

      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fillStyle = n.isA ? "#2563eb" : (n.isDpad ? "#22c55e" : "#eab308");
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#0f172a";
      ctx.stroke();

      ctx.fillStyle = n.isA ? "#ffffff" : "#0f172a";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.label, x, y);
    });
  }

  drawStaff();

  // Melody Book
  let currentTab = "zelda";
  const songGrid = document.getElementById("song-grid");

  function renderSongBook() {
    songGrid.innerHTML = "";
    SONGS[currentTab].forEach((song) => {
      const card = document.createElement("div");
      card.className = "song-card";

      const title = document.createElement("div");
      title.className = "song-title";
      title.innerHTML = `<span>${song.title}</span><span style="font-size:0.75rem;color:var(--accent)">▶ Play</span>`;

      const notesRow = document.createElement("div");
      notesRow.className = "song-notes";
      song.seq.forEach((k) => {
        const badge = document.createElement("span");
        badge.className = `note-badge ${k === "A" ? "A" : ""}`;
        badge.textContent = BASE_NOTES[k].label;
        notesRow.appendChild(badge);
      });

      card.appendChild(title);
      card.appendChild(notesRow);
      card.addEventListener("click", () => {
        synth.ensureAudio();
        song.seq.forEach((keyId, i) => {
          setTimeout(() => {
            triggerNoteOn(keyId);
            setTimeout(() => triggerNoteOff(keyId), 260);
          }, i * 330);
        });
      });
      songGrid.appendChild(card);
    });
  }

  renderSongBook();

  document.getElementById("tab-zelda").addEventListener("click", (e) => {
    currentTab = "zelda";
    e.target.classList.add("selected");
    document.getElementById("tab-meme").classList.remove("selected");
    renderSongBook();
  });

  document.getElementById("tab-meme").addEventListener("click", (e) => {
    currentTab = "meme";
    e.target.classList.add("selected");
    document.getElementById("tab-zelda").classList.remove("selected");
    renderSongBook();
  });

  // Instrument & Toolbar Controls
  document.querySelectorAll("#instrument-selector .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#instrument-selector .chip").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      synth.instrument = btn.dataset.inst;
    });
  });

  const allCtrlBtn = document.getElementById("btn-all-ctrl");
  allCtrlBtn.addEventListener("click", () => {
    allControllerMode = !allControllerMode;
    allCtrlBtn.textContent = `All-Controller: ${allControllerMode ? "ON" : "OFF"}`;
    allCtrlBtn.classList.toggle("toggle-on", allControllerMode);
  });

  document.getElementById("btn-clear-staff").addEventListener("click", () => {
    playedHistory.length = 0;
    recentButtonSeq = [];
    bannerEl.textContent = "";
    drawStaff();
  });

  // Multi-Touch & Pointer Controls
  function bindHoldButton(el, onDown, onUp) {
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      onDown();
    });
    const release = (e) => {
      e.preventDefault();
      onUp();
    };
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
  }

  document.querySelectorAll("[data-note]").forEach((btn) => {
    const key = btn.dataset.note;
    bindHoldButton(btn, () => triggerNoteOn(key, "touch"), () => triggerNoteOff(key));
  });

  document.querySelectorAll("[data-dpad]").forEach((btn) => {
    const key = btn.dataset.dpad;
    bindHoldButton(btn, () => triggerNoteOn(key, "touch"), () => triggerNoteOff(key));
  });

  document.querySelectorAll("[data-mod]").forEach((btn) => {
    const mod = btn.dataset.mod;
    bindHoldButton(
      btn,
      () => { synth.modifiers[mod] = true; btn.classList.add("pressed"); synth.updateActivePitches(); },
      () => { synth.modifiers[mod] = false; btn.classList.remove("pressed"); synth.updateActivePitches(); }
    );
  });

  // Virtual Analog Stick
  const stickWell = document.getElementById("stick-well");
  const stickNub = document.getElementById("stick-nub");
  let stickDragging = false;

  function updateStickPosition(clientX, clientY) {
    const rect = stickWell.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 28;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    stickNub.style.transform = `translate(${dx}px, ${dy}px)`;
    synth.pitchBendSemis = -(dy / maxR) * 2.0;
    synth.vibratoDepth = Math.abs(dx / maxR);
    synth.updateActivePitches();
  }

  stickWell.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    stickDragging = true;
    stickWell.setPointerCapture(e.pointerId);
    updateStickPosition(e.clientX, e.clientY);
  });

  stickWell.addEventListener("pointermove", (e) => {
    if (!stickDragging) return;
    updateStickPosition(e.clientX, e.clientY);
  });

  const resetStick = () => {
    stickDragging = false;
    stickNub.style.transform = "translate(0px, 0px)";
    synth.pitchBendSemis = 0;
    synth.vibratoDepth = 0;
    synth.updateActivePitches();
  };
  stickWell.addEventListener("pointerup", resetStick);
  stickWell.addEventListener("pointercancel", resetStick);

  // Keyboard Support
  const KEY_MAP = {
    " ": "A",
    "ArrowUp": "CU", "w": "CU", "W": "CU",
    "ArrowDown": "CD", "s": "CD", "S": "CD",
    "ArrowLeft": "CL", "a": "CL", "A": "CL",
    "ArrowRight": "CR", "d": "CR", "D": "CR",
    "b": "B", "B": "B",
    "i": "DU", "I": "DU",
    "k": "DD", "K": "DD",
    "j": "DL", "J": "DL",
    "l": "DR", "L": "DR"
  };

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (KEY_MAP[e.key]) {
      e.preventDefault();
      triggerNoteOn(KEY_MAP[e.key], "keyboard");
    } else if (e.key === "q" || e.key === "Q") {
      synth.modifiers.flat = true; document.getElementById("trig-l").classList.add("pressed"); synth.updateActivePitches();
    } else if (e.key === "e" || e.key === "E") {
      synth.modifiers.sharp = true; document.getElementById("trig-r").classList.add("pressed"); synth.updateActivePitches();
    } else if (e.key === "Shift") {
      synth.modifiers.octave = true; document.getElementById("trig-z").classList.add("pressed"); synth.updateActivePitches();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (KEY_MAP[e.key]) {
      triggerNoteOff(KEY_MAP[e.key]);
    } else if (e.key === "q" || e.key === "Q") {
      synth.modifiers.flat = false; document.getElementById("trig-l").classList.remove("pressed"); synth.updateActivePitches();
    } else if (e.key === "e" || e.key === "E") {
      synth.modifiers.sharp = false; document.getElementById("trig-r").classList.remove("pressed"); synth.updateActivePitches();
    } else if (e.key === "Shift") {
      synth.modifiers.octave = false; document.getElementById("trig-z").classList.remove("pressed"); synth.updateActivePitches();
    }
  });

  // Web Gamepad API
  const gamepadPill = document.getElementById("gamepad-pill");
  const gamepadText = document.getElementById("gamepad-text");
  const prevPadButtons = {};

  function pollGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && Array.from(pads).find((p) => p && p.connected);

    if (pad) {
      gamepadPill.classList.add("active");
      gamepadText.textContent = pad.id.slice(0, 22);

      const map = [
        { idx: 0, note: "A" },
        { idx: 1, note: "CR" },
        { idx: 2, note: "CL" },
        { idx: 3, note: "CU" },
        { idx: 12, note: allControllerMode ? "DU" : "CU" },
        { idx: 13, note: allControllerMode ? "DD" : "CD" },
        { idx: 14, note: allControllerMode ? "DL" : "CL" },
        { idx: 15, note: allControllerMode ? "DR" : "CR" }
      ];

      if (pad.axes.length >= 4) {
        const rx = pad.axes[2];
        const ry = pad.axes[3];
        handleVirtualPadState("GP_CU", ry < -0.55, "CU");
        handleVirtualPadState("GP_CD", ry > 0.55, "CD");
        handleVirtualPadState("GP_CL", rx < -0.55, "CL");
        handleVirtualPadState("GP_CR", rx > 0.55, "CR");
      }

      map.forEach(({ idx, note }) => {
        const pressed = pad.buttons[idx] && pad.buttons[idx].pressed;
        handleVirtualPadState(`BTN_${idx}`, pressed, note);
      });

      const flatOn = (pad.buttons[4] && pad.buttons[4].pressed) || false;
      const sharpOn = (pad.buttons[5] && pad.buttons[5].pressed) || false;
      const octOn = (pad.buttons[6] && pad.buttons[6].pressed) || (pad.buttons[7] && pad.buttons[7].pressed) || false;

      if (synth.modifiers.flat !== flatOn || synth.modifiers.sharp !== sharpOn || synth.modifiers.octave !== octOn) {
        synth.modifiers.flat = flatOn;
        synth.modifiers.sharp = sharpOn;
        synth.modifiers.octave = octOn;
        synth.updateActivePitches();
      }

      const startPressed = pad.buttons[9] && pad.buttons[9].pressed;
      if (startPressed && !prevPadButtons["START"] && allControllerMode) {
        playedHistory.length = 0;
        drawStaff();
      }
      prevPadButtons["START"] = startPressed;

      if (!stickDragging && pad.axes.length >= 2) {
        const lx = Math.abs(pad.axes[0]) > 0.12 ? pad.axes[0] : 0;
        const ly = Math.abs(pad.axes[1]) > 0.12 ? pad.axes[1] : 0;
        synth.pitchBendSemis = -ly * 2.0;
        synth.vibratoDepth = Math.abs(lx);
        stickNub.style.transform = `translate(${lx * 34}px, ${ly * 34}px)`;
        synth.updateActivePitches();
      }
    } else {
      gamepadPill.classList.remove("active");
      gamepadText.textContent = "No Gamepad";
    }
    requestAnimationFrame(pollGamepad);
  }

  function handleVirtualPadState(id, isPressed, noteKey) {
    if (isPressed && !prevPadButtons[id]) {
      triggerNoteOn(noteKey, "gamepad");
    } else if (!isPressed && prevPadButtons[id]) {
      triggerNoteOff(noteKey);
    }
    prevPadButtons[id] = isPressed;
  }

  requestAnimationFrame(pollGamepad);

  // Microphone Modes
  let micStream = null;
  let micAnalyser = null;
  let micRaf = null;
  let lastHumNote = null;

  const micPill = document.getElementById("mic-pill");
  const micText = document.getElementById("mic-text");
  const micMeterFill = document.getElementById("mic-meter-fill");
  const micPitchLabel = document.getElementById("mic-pitch-label");
  const btn3ds = document.getElementById("btn-mic-3ds");
  const btnSw2 = document.getElementById("btn-mic-sw2");

  async function toggleMicMode(targetMode) {
    if (micMode === targetMode) {
      stopMic();
      return;
    }
    synth.ensureAudio();
    try {
      if (!micStream) {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const src = synth.audioCtx.createMediaStreamSource(micStream);
        micAnalyser = synth.audioCtx.createAnalyser();
        micAnalyser.fftSize = 2048;
        src.connect(micAnalyser);
      }
      micMode = targetMode;
      micPill.classList.add("active");
      micText.textContent = targetMode === "3ds" ? "3DS Breath Mic" : "Switch 2 Pitch Mic";
      btn3ds.classList.toggle("toggle-on", targetMode === "3ds");
      btnSw2.classList.toggle("toggle-on", targetMode === "sw2");
      if (!micRaf) processMicLoop();
    } catch (_) {
      alert("Microphone access requires HTTPS or localhost permission.");
    }
  }

  function stopMic() {
    micMode = "off";
    micPill.classList.remove("active");
    micText.textContent = "Mic Off";
    btn3ds.classList.remove("toggle-on");
    btnSw2.classList.remove("toggle-on");
    micMeterFill.style.width = "0%";
    micPitchLabel.textContent = "-- Hz";
    if (synth.breathGain && synth.audioCtx) {
      synth.breathGain.gain.setTargetAtTime(1.0, synth.audioCtx.currentTime, 0.05);
    }
    if (lastHumNote) { triggerNoteOff(lastHumNote); lastHumNote = null; }
  }

  function autoCorrelate(buf, sampleRate) {
    let size = buf.length;
    let rms = 0;
    for (let i = 0; i < size; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / size);
    if (rms < 0.025) return { freq: -1, rms };

    let r1 = 0, r2 = size - 1, thres = 0.2;
    for (let i = 0; i < size / 2; i++) if (Math.abs(buf[i]) < thres) { r1 = i; break; }
    for (let i = 1; i < size / 2; i++) if (Math.abs(buf[size - i]) < thres) { r2 = size - i; break; }

    const trimmed = buf.slice(r1, r2);
    size = trimmed.length;
    const c = new Array(size).fill(0);
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size - i; j++) {
        c[i] += trimmed[j] * trimmed[j + i];
      }
    }
    let d = 0;
    while (c[d] > c[d + 1]) d++;
    let maxval = -1, maxpos = -1;
    for (let i = d; i < size; i++) {
      if (c[i] > maxval) { maxval = c[i]; maxpos = i; }
    }
    return { freq: sampleRate / maxpos, rms };
  }

  function snapToOcarinaNote(freq) {
    while (freq < 260) freq *= 2;
    while (freq > 640) freq /= 2;
    const candidates = ["A", "CD", "CR", "CL", "CU"];
    let best = "A", minDiff = Infinity;
    candidates.forEach((k) => {
      const diff = Math.abs(BASE_NOTES[k].freq - freq);
      if (diff < minDiff) { minDiff = diff; best = k; }
    });
    return best;
  }

  function processMicLoop() {
    if (micMode === "off" || !micAnalyser) {
      micRaf = null;
      return;
    }
    const buf = new Float32Array(micAnalyser.fftSize);
    micAnalyser.getFloatTimeDomainData(buf);
    const { freq, rms } = autoCorrelate(buf, synth.audioCtx.sampleRate);

    const pct = Math.min(100, Math.round(rms * 450));
    micMeterFill.style.width = `${pct}%`;

    if (micMode === "3ds") {
      const targetGain = rms > 0.02 ? Math.min(1.3, rms * 5.5) : 0.05;
      synth.breathGain.gain.setTargetAtTime(targetGain, synth.audioCtx.currentTime, 0.04);
      micPitchLabel.textContent = `Breath ${pct}%`;
    } else if (micMode === "sw2") {
      synth.breathGain.gain.setTargetAtTime(1.0, synth.audioCtx.currentTime, 0.04);
      if (freq > 80 && freq < 1400) {
        micPitchLabel.textContent = `${Math.round(freq)} Hz`;
        const snapped = snapToOcarinaNote(freq);
        if (snapped !== lastHumNote) {
          if (lastHumNote) triggerNoteOff(lastHumNote);
          lastHumNote = snapped;
          triggerNoteOn(snapped, "mic");
        }
      } else {
        micPitchLabel.textContent = "-- Hz";
        if (lastHumNote) {
          triggerNoteOff(lastHumNote);
          lastHumNote = null;
        }
      }
    }

    micRaf = requestAnimationFrame(processMicLoop);
  }

  btn3ds.addEventListener("click", () => toggleMicMode("3ds"));
  btnSw2.addEventListener("click", () => toggleMicMode("sw2"));
})();
