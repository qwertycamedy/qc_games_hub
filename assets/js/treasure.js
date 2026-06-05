const board = document.getElementById("treasure-board");
const attemptsLabel = document.getElementById("attempts");
const statusLabel = document.getElementById("treasure-status");
const result = document.getElementById("treasure-result");
const resultIcon = document.getElementById("treasure-result-icon");
const resultTitle = document.getElementById("treasure-result-title");
const resultText = document.getElementById("treasure-result-text");
const restartButton = document.getElementById("treasure-restart");
const restartOverlayButton = document.getElementById("treasure-restart-overlay");

const maxAttempts = 15;
let attempts = 0;
let target = { x: 0, y: 0 };
let isFinished = false;

const randomNumber = (max) => Math.floor(Math.random() * max);

const getDistance = (point, targetPoint) => {
  const diffX = point.x - targetPoint.x;
  const diffY = point.y - targetPoint.y;
  return Math.sqrt(diffX * diffX + diffY * diffY);
};

const getDistanceHint = (distance) => {
  if (distance < 20) return "Обожжешься!";
  if (distance < 40) return "Очень горячо!";
  if (distance < 60) return "Горячо!";
  if (distance < 90) return "Тепло!";
  if (distance < 170) return "Холодно!";
  if (distance < 320) return "Очень холодно!";
  return "Замерзнешь!";
};

const updateStats = () => {
  attemptsLabel.textContent = `${attempts} / ${maxAttempts}`;
};

const removeMarkers = () => {
  board.querySelectorAll(".click-marker").forEach((marker) => marker.remove());
};

const addMarker = (x, y) => {
  const marker = document.createElement("span");
  marker.className = "click-marker";
  marker.style.left = `${x}px`;
  marker.style.top = `${y}px`;
  board.append(marker);
};

const finishGame = (type) => {
  isFinished = true;
  result.classList.remove("hidden");

  if (type === "win") {
    resultIcon.textContent = "💎";
    resultTitle.textContent = "Кристалл найден!";
    resultText.textContent = `Вы победили за ${attempts} кликов. Отличная навигация по подсказкам.`;
    statusLabel.textContent = "Победа";
  } else {
    resultIcon.textContent = "🧭";
    resultTitle.textContent = "Попытки закончились";
    resultText.textContent = "Кристалл остался на карте. Запустите новую попытку и попробуйте другой маршрут.";
    statusLabel.textContent = "Проигрыш";
  }
};

const startGame = () => {
  attempts = 0;
  isFinished = false;
  result.classList.add("hidden");
  removeMarkers();
  updateStats();
  statusLabel.textContent = "Нажмите на карту";

  const rect = board.getBoundingClientRect();
  target = {
    x: randomNumber(Math.max(1, Math.floor(rect.width))),
    y: randomNumber(Math.max(1, Math.floor(rect.height))),
  };
};

const handleBoardClick = (event) => {
  if (isFinished) return;

  const rect = board.getBoundingClientRect();
  const point = {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };

  attempts += 1;
  updateStats();
  addMarker(point.x, point.y);

  const distance = getDistance(point, target);

  if (distance < 16) {
    finishGame("win");
    return;
  }

  if (attempts >= maxAttempts) {
    finishGame("fail");
    return;
  }

  const left = maxAttempts - attempts;
  statusLabel.textContent = `${getDistanceHint(distance)} Осталось ${left}`;
};

board.addEventListener("click", handleBoardClick);
restartButton.addEventListener("click", startGame);
restartOverlayButton.addEventListener("click", startGame);
window.addEventListener("resize", startGame);

startGame();
