const NOTES = [
  { name: "C", solfege: "Dó", frequency: 261.63 },
  { name: "C♯", solfege: "Dó♯", frequency: 277.18 },
  { name: "D", solfege: "Ré", frequency: 293.66 },
  { name: "D♯", solfege: "Ré♯", frequency: 311.13 },
  { name: "E", solfege: "Mi", frequency: 329.63 },
  { name: "F", solfege: "Fá", frequency: 349.23 },
  { name: "F♯", solfege: "Fá♯", frequency: 369.99 },
  { name: "G", solfege: "Sol", frequency: 392.0 },
  { name: "G♯", solfege: "Sol♯", frequency: 415.3 },
  { name: "A", solfege: "Lá", frequency: 440.0 },
  { name: "A♯", solfege: "Lá♯", frequency: 466.16 },
  { name: "B", solfege: "Si", frequency: 493.88 },
];

const INTERVAL_LABELS = [
  "Fundamental",
  "2ª menor",
  "2ª maior",
  "3ª menor",
  "3ª maior",
  "4ª justa",
  "Tritono",
  "5ª justa",
  "6ª menor",
  "6ª maior",
  "7ª menor",
  "7ª maior",
];

const refs = {
  noteName: document.getElementById("note-name"),
  noteFrequency: document.getElementById("note-frequency"),
  noteInterval: document.getElementById("note-interval"),
  nextBtn: document.getElementById("next-btn"),
  prevBtn: document.getElementById("prev-btn"),
  playBtn: document.getElementById("play-btn"),
  autoToggle: document.getElementById("auto-toggle"),
  intervalSlider: document.getElementById("interval-slider"),
  intervalLabel: document.getElementById("interval-label"),
  noteCircle: document.getElementById("note-circle"),
  rotateLeftBtn: document.getElementById("rotate-left"),
  rotateRightBtn: document.getElementById("rotate-right"),
  rotationSlider: document.getElementById("rotation-slider"),
  rotationNote: document.getElementById("rotation-note"),
};

let currentIndex = 0;
let rootIndex = 0;
let autoTimer = null;
let audioContext = null;
let noteMarkers = [];
const ROTATION_STEP = 360 / NOTES.length;

function formatFrequency(frequency) {
  return `${frequency.toFixed(2)} Hz`;
}

function getIntervalLabel(distanceInSemitones) {
  return INTERVAL_LABELS[distanceInSemitones % INTERVAL_LABELS.length];
}

function updateDisplay() {
  const currentNote = NOTES[currentIndex];
  const intervalDistance = (currentIndex - rootIndex + NOTES.length) % NOTES.length;
  const intervalLabel = getIntervalLabel(intervalDistance);
  refs.noteName.textContent = `${currentNote.name} · ${currentNote.solfege}`;
  refs.noteFrequency.textContent = formatFrequency(currentNote.frequency);
  if (refs.noteInterval) {
    refs.noteInterval.textContent = intervalLabel;
  }

  updateMarkersState();
  applyRotation();
}

function cycleNote(step = 1) {
  currentIndex = (currentIndex + step + NOTES.length) % NOTES.length;
  updateDisplay();
}

function setRoot(index) {
  rootIndex = ((index % NOTES.length) + NOTES.length) % NOTES.length;
  updateDisplay();
}

function updateMarkersState() {
  if (!noteMarkers.length) return;

  noteMarkers.forEach((marker, index) => {
    const intervalDistance = (index - rootIndex + NOTES.length) % NOTES.length;
    const intervalLabel = getIntervalLabel(intervalDistance);

    marker.dataset.interval = intervalLabel;
    marker.classList.toggle("active", index === currentIndex);
    marker.classList.toggle("root", index === rootIndex);
    marker.setAttribute(
      "aria-label",
      `${NOTES[index].name} ${NOTES[index].solfege} - ${intervalLabel}`,
    );
  });
}

function applyRotation() {
  const angle = -ROTATION_STEP * rootIndex;

  if (refs.noteCircle) {
    refs.noteCircle.style.transform = `rotate(${angle}deg)`;
  }

  noteMarkers.forEach((marker) => {
    marker.style.setProperty("--marker-rotation", `${-angle}deg`);
  });

  if (refs.rotationSlider) {
    refs.rotationSlider.value = String(rootIndex);
    refs.rotationSlider.setAttribute("aria-valuenow", refs.rotationSlider.value);
    refs.rotationSlider.setAttribute(
      "aria-valuetext",
      `${NOTES[rootIndex].name} (Fundamental)`
    );
  }

  if (refs.rotationNote) {
    refs.rotationNote.textContent = NOTES[rootIndex].name;
  }
}

function renderCircle() {
  if (!refs.noteCircle) return;

  refs.noteCircle.innerHTML = "";
  noteMarkers = NOTES.map((note, index) => {
    const marker = document.createElement("button");
    marker.type = "button";
    marker.className = "note-marker";
    marker.setAttribute("role", "listitem");
    marker.setAttribute("aria-label", `${note.name} ${note.solfege}`);
    marker.textContent = note.name;
    marker.dataset.index = String(index);
    marker.dataset.solfege = note.solfege;
    marker.tabIndex = 0;

    const angle = (Math.PI * 2 * index) / NOTES.length - Math.PI / 2;
    const radius = 42; // percent from center
    const x = 50 + radius * Math.cos(angle);
    const y = 50 + radius * Math.sin(angle);
    marker.style.left = `${x}%`;
    marker.style.top = `${y}%`;

    marker.addEventListener("click", () => {
      currentIndex = index;
      updateDisplay();
      playCurrentNote();
    });

    marker.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        currentIndex = index;
        updateDisplay();
        playCurrentNote();
      }
    });

    refs.noteCircle.appendChild(marker);
    return marker;
  });
}

function ensureAudioContext() {
  if (!audioContext) {
    audioContext = new AudioContext();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playCurrentNote(duration = 1.2) {
  const ctx = ensureAudioContext();
  const { frequency } = NOTES[currentIndex];

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  const attack = 0.02;
  const release = 0.3;
  const now = ctx.currentTime;

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.8, now + attack);
  gainNode.gain.setValueAtTime(0.8, now + duration - release);
  gainNode.gain.linearRampToValueAtTime(0, now + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.05);
}

function toggleAutoPlay(shouldStart) {
  if (shouldStart) {
    const interval = Number(refs.intervalSlider.value);
    autoTimer = setInterval(() => {
      cycleNote(1);
      playCurrentNote(1.1);
    }, interval * 1000);
    playCurrentNote(1.1);
  } else if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
}

function handleKeydown(event) {
  if (event.target instanceof HTMLInputElement) {
    return;
  }

  switch (event.key) {
    case "ArrowLeft":
      cycleNote(-1);
      playCurrentNote();
      break;
    case "ArrowRight":
      cycleNote(1);
      playCurrentNote();
      break;
    case " ":
    case "Spacebar":
      playCurrentNote();
      break;
    default:
      break;
  }
}

function init() {
  renderCircle();
  updateDisplay();

  refs.nextBtn.addEventListener("click", () => {
    cycleNote(1);
    playCurrentNote();
  });

  refs.prevBtn.addEventListener("click", () => {
    cycleNote(-1);
    playCurrentNote();
  });

  refs.playBtn.addEventListener("click", () => {
    playCurrentNote();
  });

  refs.autoToggle.addEventListener("change", (event) => {
    toggleAutoPlay(event.target.checked);
  });

  refs.intervalSlider.addEventListener("input", (event) => {
    const value = Number(event.target.value);
    refs.intervalLabel.textContent = value.toFixed(1);

    if (autoTimer) {
      toggleAutoPlay(false);
      toggleAutoPlay(true);
    }
  });

  if (refs.rotateLeftBtn) {
    refs.rotateLeftBtn.addEventListener("click", () => {
      setRoot(rootIndex - 1);
    });
  }

  if (refs.rotateRightBtn) {
    refs.rotateRightBtn.addEventListener("click", () => {
      setRoot(rootIndex + 1);
    });
  }

  if (refs.rotationSlider) {
    refs.rotationSlider.min = "0";
    refs.rotationSlider.max = String(NOTES.length - 1);
    refs.rotationSlider.step = "1";
    refs.rotationSlider.setAttribute("aria-valuemin", refs.rotationSlider.min);
    refs.rotationSlider.setAttribute("aria-valuemax", refs.rotationSlider.max);

    refs.rotationSlider.addEventListener("input", (event) => {
      const value = Number(event.target.value);
      if (!Number.isNaN(value)) {
        setRoot(Math.round(value));
      }
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && autoTimer) {
      refs.autoToggle.checked = false;
      toggleAutoPlay(false);
    }
  });

  window.addEventListener("keydown", handleKeydown);
}

window.addEventListener("DOMContentLoaded", init);
