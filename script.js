const CYCLE_MS = 4 * 24 * 60 * 60 * 1000;
const DEADLINE_KEY = "countdown-deadline";
const SERVER_ADDRESS = "in-the-beginning.mcsh.gg";

const elements = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
  server: document.querySelector("#server"),
};

let deadline;

function readDeadline() {
  try {
    const value = Number(localStorage.getItem(DEADLINE_KEY));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function saveDeadline(value) {
  try {
    localStorage.setItem(DEADLINE_KEY, String(value));
  } catch {
    // The countdown continues for this visit if storage is unavailable.
  }
}

function initializeCountdown() {
  const stored = readDeadline();
  const now = Date.now();

  if (stored && stored > now) {
    deadline = stored;
    return;
  }

  deadline = now + CYCLE_MS;
  saveDeadline(deadline);

  if (stored) {
    elements.server.classList.add("visible");
  }
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  let remaining = deadline - Date.now();

  if (remaining <= 0) {
    elements.server.classList.add("visible");
    deadline = Date.now() + CYCLE_MS;
    saveDeadline(deadline);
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

async function copyServerAddress() {
  try {
    await navigator.clipboard.writeText(SERVER_ADDRESS);
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = SERVER_ADDRESS;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.append(textArea);
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }
}

initializeCountdown();
updateCountdown();
setInterval(updateCountdown, 1000);
elements.server.addEventListener("click", copyServerAddress);
