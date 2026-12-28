const CYCLE_MS = 4 * 24 * 60 * 60 * 1000;
const STORAGE_KEY = "beginning-cycle-deadline";

const elements = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
  progress: document.querySelector("#progress"),
  cycleNumber: document.querySelector("#cycle-number"),
  reveal: document.querySelector("#reveal"),
  terminalCount: document.querySelector("#terminal-count"),
  copyAddress: document.querySelector("#copy-address"),
  copyStatus: document.querySelector("#copy-status"),
};

let deadline;
let storageAvailable = true;

function getStoredDeadline() {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY));
    if (Number.isFinite(stored) && stored > 0) {
      return stored;
    }
  } catch {
    storageAvailable = false;
  }
  return null;
}

function storeDeadline(value) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    storageAvailable = false;
  }
}

function initializeDeadline() {
  const stored = getStoredDeadline();
  const now = Date.now();

  if (stored && stored > now) {
    deadline = stored;
    return;
  }

  deadline = now + CYCLE_MS;
  storeDeadline(deadline);
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  let remaining = deadline - Date.now();

  if (remaining <= 0) {
    elements.reveal.classList.add("visible");
    elements.terminalCount.textContent = "ADDRESS RECOVERED";
    deadline = Date.now() + CYCLE_MS;
    storeDeadline(deadline);
    remaining = CYCLE_MS;
  }

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  elements.days.textContent = pad(days);
  elements.hours.textContent = pad(hours);
  elements.minutes.textContent = pad(minutes);
  elements.seconds.textContent = pad(seconds);
  elements.progress.style.transform = `scaleX(${remaining / CYCLE_MS})`;

  const cycle = Math.floor((Date.now() - (deadline - CYCLE_MS)) / CYCLE_MS) + 1;
  elements.cycleNumber.textContent = pad(cycle);

  if (!storageAvailable) {
    elements.terminalCount.textContent =
      "LOCAL MEMORY UNAVAILABLE // COUNTDOWN ACTIVE";
  }
}

async function copyAddress() {
  const address = "in-the-beginning.mcsh.gg";

  try {
    await navigator.clipboard.writeText(address);
    elements.copyStatus.textContent = "ADDRESS COPIED.";
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = address;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.append(textArea);
    textArea.select();

    const copied = document.execCommand("copy");
    textArea.remove();

    elements.copyStatus.textContent = copied
      ? "ADDRESS COPIED."
      : "COPY FAILED // SELECT THE ADDRESS MANUALLY.";
  }
}

initializeDeadline();
updateCountdown();
setInterval(updateCountdown, 1000);
elements.copyAddress.addEventListener("click", copyAddress);
