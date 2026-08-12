const COLORS = ["green", "red", "yellow", "blue"];
const FREQ = { green: 392.0, red: 329.6, yellow: 261.6, blue: 220.0 };

const pads = Object.fromEntries(COLORS.map(c => [c, document.getElementById(`pad-${c}`)]));
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const messageEl = document.getElementById("message");
const startBtn = document.getElementById("start-btn");
const center = document.querySelector(".center");

let sequence = [];
let playerStep = 0;
let score = 0;
let best = Number(localStorage.getItem("simon-best") || 0);
let acceptingInput = false;
let audioCtx = null;

bestEl.textContent = best;

function beep(freq, duration = 300) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration / 1000);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration / 1000);
}

function lightPad(color, duration = 300) {
  return new Promise(resolve => {
    const pad = pads[color];
    pad.classList.add("lit");
    beep(FREQ[color], duration);
    setTimeout(() => {
      pad.classList.remove("lit");
      setTimeout(resolve, 100);
    }, duration);
  });
}

async function playSequence() {
  acceptingInput = false;
  setMessage("Mirá bien...");
  await sleep(500);
  const speed = Math.max(180, 380 - score * 12);
  for (const color of sequence) {
    await lightPad(color, speed);
  }
  playerStep = 0;
  acceptingInput = true;
  setMessage("Tu turno");
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function setMessage(text) {
  messageEl.textContent = text;
}

function nextRound() {
  sequence.push(COLORS[Math.floor(Math.random() * COLORS.length)]);
  score = sequence.length - 1;
  scoreEl.textContent = score;
  playSequence();
}

function handlePadClick(color) {
  if (!acceptingInput) return;
  lightPad(color, 200);

  if (color === sequence[playerStep]) {
    playerStep++;
    if (playerStep === sequence.length) {
      acceptingInput = false;
      score = sequence.length;
      scoreEl.textContent = score;
      setMessage("¡Bien! Siguiente ronda...");
      setTimeout(nextRound, 800);
    }
  } else {
    gameOver();
  }
}

function gameOver() {
  acceptingInput = false;
  setMessage(`Perdiste en la ronda ${sequence.length}. Puntaje: ${score}`);
  center.classList.add("shake");
  setTimeout(() => center.classList.remove("shake"), 300);
  beep(110, 500);

  if (score > best) {
    best = score;
    bestEl.textContent = best;
    localStorage.setItem("simon-best", String(best));
    setMessage(`¡Nuevo mejor puntaje! ${best} 🎉`);
  }

  startBtn.textContent = "Jugar de nuevo";
  startBtn.style.display = "block";
}

function startGame() {
  sequence = [];
  playerStep = 0;
  score = 0;
  scoreEl.textContent = 0;
  startBtn.style.display = "none";
  setMessage("");
  nextRound();
}

startBtn.addEventListener("click", startGame);

for (const color of COLORS) {
  pads[color].addEventListener("click", () => handlePadClick(color));
}
