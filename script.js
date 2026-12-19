/* =====================================================
   FRONTEND ONLY - game ka logic yahan nahi hai.
   Secret number aur higher/lower/correct ka faisla
   aapka backend karega.

   Apne backend ka address yahan likhiye:
===================================================== */
const API_URL = "https://python-journey-1-147e.onrender.com";

/*  Backend se ye 2 endpoints chahiye:

    1) POST  /new
       Naya game shuru kare (secret number choose kare).

    2) POST  /guess
       Request body :  { "guess": 42 }
       Response     :  { "result": "higher" }   -> guess chhota hai
                       { "result": "lower" }    -> guess bada hai
                       { "result": "correct" }  -> guess sahi hai
*/

/* ---------- Backend se baat karne wale functions ---------- */
async function apiNewGame() {
  const res = await fetch(API_URL + "/new", { method: "POST" });
  if (!res.ok) throw new Error("new game failed");
}

async function apiGuess(guess) {
  const res = await fetch(API_URL + "/guess", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guess: guess })
  });
  if (!res.ok) throw new Error("guess failed");
  const data = await res.json();
  return data.result; // "higher" | "lower" | "correct"
}

/* ---------- Sirf UI ka code ---------- */
let tries = 0, low = 1, high = 100, over = false;

const $ = (id) => document.getElementById(id);
const hint = $("hint"), range = $("range"), zone = $("zone"), track = $("track"),
      input = $("guess"), err = $("err"), chips = $("chips");

const SERVER_ERROR = "Server se connect nahi ho paya. Backend chalu hai? API_URL check kijiye.";

function getBest() {
  try { return parseInt(localStorage.getItem("guess-best"), 10) || null; }
  catch (e) { return null; }
}
function setBest(n) {
  try { localStorage.setItem("guess-best", String(n)); } catch (e) {}
}
function showBest() {
  const b = getBest();
  $("best").textContent = b ? b : "–";
}

function drawZone() {
  zone.style.left = (low - 1) + "%";
  zone.style.width = (high - low + 1) + "%";
  range.textContent = "Secret is between " + low + " and " + high;
}

function addChip(n, cls) {
  const li = document.createElement("li");
  li.textContent = n;
  li.className = cls;
  chips.appendChild(li);

  const tick = document.createElement("div");
  tick.className = "tick";
  tick.style.left = (n - 0.5) + "%";
  track.appendChild(tick);
}

async function newGame() {
  try {
    await apiNewGame();
  } catch (e) {
    err.textContent = SERVER_ERROR;
    return;
  }
  tries = 0; low = 1; high = 100; over = false;
  hint.textContent = "Make your first guess.";
  hint.className = "hint";
  err.textContent = "";
  chips.innerHTML = "";
  track.className = "track";
  track.querySelectorAll(".tick").forEach((t) => t.remove());
  $("tries").textContent = 0;
  input.value = "";
  input.disabled = false;
  $("go").disabled = false;
  drawZone();
  showBest();
  input.focus();
}

async function handleGuess() {
  if (over) return;
  const g = parseInt(input.value, 10);
  if (isNaN(g) || g < 1 || g > 100) {
    err.textContent = "Enter a whole number from 1 to 100.";
    return;
  }
  err.textContent = "";

  let result;
  try {
    result = await apiGuess(g);
  } catch (e) {
    err.textContent = SERVER_ERROR;
    return;
  }

  tries++;
  $("tries").textContent = tries;

  if (result === "higher") {
    hint.textContent = "Higher ↑";
    hint.className = "hint up";
    if (g + 1 > low) low = g + 1;
    addChip(g, "hi");
  } else if (result === "lower") {
    hint.textContent = "Lower ↓";
    hint.className = "hint down";
    if (g - 1 < high) high = g - 1;
    addChip(g, "lo");
  } else {
    over = true;
    addChip(g, "ok");
    low = high = g;
    hint.textContent = "Correct! You got it in " + tries + (tries === 1 ? " try." : " tries.");
    hint.className = "hint win";
    track.className = "track won";
    const b = getBest();
    if (!b || tries < b) setBest(tries);
    showBest();
    input.disabled = true;
    $("go").disabled = true;
  }

  drawZone();
  input.value = "";
  if (!over) input.focus();
}

$("go").addEventListener("click", handleGuess);
input.addEventListener("keydown", (e) => { if (e.key === "Enter") handleGuess(); });
$("again").addEventListener("click", newGame);

newGame();
