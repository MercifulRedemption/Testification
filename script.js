const CYCLE_MS = 4 * 24 * 60 * 60 * 1000;
const DEADLINE_KEY = "beginning-deadline";
const REVEAL_KEY = "beginning-revealed";

const elements = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
  reveal: document.querySelector("#reveal"),
  copyAddress: document.querySelector("#copy-address"),
  copyStatus: document.querySelector("#copy-status"),
};

let deadline;

function readNumber(key) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function writeValue(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // The countdown still works for this visit when storage is unavailable.
  }
}

function wasRevealed() {
  try {
    return localStorage.getItem(REVEAL_KEY) === "true";
  } catch {
    return false;
  }
}

function initializeCountdown() {
  const storedDeadline = readNumber(DEADLINE_KEY);
  const now = Date.now();

  if (storedDeadline && storedDeadline > now) {
    deadline = storedDeadline;
    return false;
  }

  deadline = now + CYCLE_MS;
  writeValue(DEADLINE_KEY, deadline);
  return Boolean(storedDeadline);
}

function revealAddress() {
  elements.reveal.classList.add("visible");
  writeValue(REVEAL_KEY, "true");
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  let remaining = deadline - Date.now();

  if (remaining <= 0) {
    revealAddress();
    deadline = Date.now() + CYCLE_MS;
    writeValue(DEADLINE_KEY, deadline);
    remaining = CYCLE_MS;
  }

  elements.days.textContent = pad(Math.floor(remaining / 86400000));
  elements.hours.textContent = pad(
    Math.floor((remaining % 86400000) / 3600000),
  );
  elements.minutes.textContent = pad(
    Math.floor((remaining % 3600000) / 60000),
  );
  elements.seconds.textContent = pad(
    Math.floor((remaining % 60000) / 1000),
  );
}

async function copyAddress() {
  const address = "in-the-beginning.mcsh.gg";

  try {
    await navigator.clipboard.writeText(address);
    elements.copyStatus.textContent = "COPIED";
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = address;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.append(textArea);
    textArea.select();

    const copied = document.execCommand("copy");
    textArea.remove();
    elements.copyStatus.textContent = copied ? "COPIED" : "COPY FAILED";
  }
}

const expired = initializeCountdown();

if (expired || wasRevealed()) {
  revealAddress();
}

updateCountdown();
setInterval(updateCountdown, 1000);
elements.copyAddress.addEventListener("click", copyAddress);
