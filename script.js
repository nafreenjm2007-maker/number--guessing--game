// ===================== 1. CONSTANTS & STATE =====================
const MIN = 1;
const MAX = 100;
const MAX_ATTEMPTS = 10;

let targetNumber;      // the secret number
let guesses = [];      // every valid guess so far
let gameOver = false;  // true after a win or a loss

// ===================== 2. GRAB HTML ELEMENTS =====================
const guessInput  = document.getElementById("guessInput");
const guessBtn    = document.getElementById("guessBtn");
const restartBtn  = document.getElementById("restartBtn");
const feedbackEl  = document.getElementById("feedback");
const hintEl      = document.getElementById("hint");
const attemptsEl  = document.getElementById("attempts");
const progressBar = document.getElementById("progressBar");
const guessList   = document.getElementById("guessList");
const confettiBox = document.getElementById("confetti");

document.getElementById("maxAttempts").textContent = MAX_ATTEMPTS;

// ===================== 3. START / RESET THE GAME =====================
function startGame() {
  // Math.random() gives 0 to 0.999..., so we scale it to 1-100
  targetNumber = Math.floor(Math.random() * (MAX - MIN + 1)) + MIN;
  guesses = [];
  gameOver = false;

  guessInput.value = "";
  guessInput.disabled = false;
  guessBtn.disabled = false;
  guessList.innerHTML = "";
  confettiBox.innerHTML = "";
  hintEl.textContent = "";
  showMessage("Make your first guess!", "");
  updateStats();
  guessInput.focus();
}

// ===================== 4. HANDLE A GUESS =====================
function handleGuess() {
  if (gameOver) return;

  const raw = guessInput.value.trim();
  const guess = Number(raw);

  // --- Validation: empty, decimal, or out of range ---
  if (raw === "" || !Number.isInteger(guess) || guess < MIN || guess > MAX) {
    showMessage(`Please enter a whole number from ${MIN} to ${MAX}.`, "error", true);
    hintEl.textContent = "";
    return;
  }

  // --- Prevent duplicate guesses (they don't cost an attempt) ---
  if (guesses.includes(guess)) {
    showMessage(`You already tried ${guess}!`, "error", true);
    hintEl.textContent = "";
    guessInput.select();
    return;
  }

  // --- Valid guess: record it ---
  guesses.push(guess);
  addChip(guess);
  updateStats();

  // --- Compare with the target ---
  if (guess === targetNumber) {
    endGame(true);
    return;
  }

  if (guess > targetNumber) {
    showMessage("Too High! Try Again.", "high");
  } else {
    showMessage("Too Low! Try Again.", "low");
  }
  hintEl.textContent = getHint(guess);

  // --- Out of attempts? ---
  if (guesses.length >= MAX_ATTEMPTS) {
    endGame(false);
    return;
  }

  guessInput.value = "";
  guessInput.focus();
}

// ===================== 5. HINTS =====================
function getHint(guess) {
  const diff = Math.abs(guess - targetNumber);
  let hint;

  if (diff <= 5)       hint = "🔥 Burning hot! You're so close!";
  else if (diff <= 10) hint = "You're getting closer!";
  else if (diff <= 25) hint = "Warm... keep going.";
  else                 hint = "❄️ Cold. You're far away.";

  // Compare with the previous guess to say if we improved
  if (guesses.length > 1) {
    const prevDiff = Math.abs(guesses[guesses.length - 2] - targetNumber);
    hint += diff < prevDiff ? " (Closer than last time)" : " (Further than last time)";
  }
  return hint;
}

// ===================== 6. END OF GAME =====================
function endGame(won) {
  gameOver = true;
  guessInput.disabled = true;
  guessBtn.disabled = true;

  if (won) {
    const n = guesses.length;
    showMessage(`🎉 You got it! The number was ${targetNumber}.`, "win");
    hintEl.textContent = `You won in ${n} ${n === 1 ? "attempt" : "attempts"}!`;
    guessList.lastElementChild.classList.add("correct");
    launchConfetti();
  } else {
    showMessage(`Game over! The number was ${targetNumber}.`, "error");
    hintEl.textContent = "Press New Game to try again.";
  }
}

// ===================== 7. UI HELPERS =====================
// Shows a message; "shake" makes errors wiggle, otherwise it pops.
function showMessage(text, type, shake = false) {
  feedbackEl.textContent = text;
  feedbackEl.className = "feedback " + type;
  void feedbackEl.offsetWidth; // forces the browser to restart the animation
  feedbackEl.classList.add(shake ? "shake" : "pop");
}

function updateStats() {
  attemptsEl.textContent = guesses.length;
  const percent = (guesses.length / MAX_ATTEMPTS) * 100;
  progressBar.style.width = percent + "%";
  // Turn the bar orange/red when 70% or more attempts are used
  progressBar.classList.toggle("danger", percent >= 70);
}

function addChip(number) {
  const li = document.createElement("li");
  li.textContent = number;
  guessList.appendChild(li);
}

function launchConfetti() {
  const colors = ["#8b5cf6", "#3b82f6", "#34d399", "#fbbf24", "#f472b6"];
  for (let i = 0; i < 70; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = 2 + Math.random() * 2 + "s";
    piece.style.animationDelay = Math.random() * 0.8 + "s";
    confettiBox.appendChild(piece);
  }
  setTimeout(() => (confettiBox.innerHTML = ""), 5000); // clean up
}

// ===================== 8. EVENT LISTENERS =====================
guessBtn.addEventListener("click", handleGuess);
restartBtn.addEventListener("click", startGame);
guessInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleGuess(); // keyboard support
});

// ===================== 9. BEGIN =====================
startGame();
