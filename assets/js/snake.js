const canvas = document.getElementById("snake-canvas");
const ctx = canvas.getContext("2d");
const scoreElem = document.getElementById("snake-score");
const bestElem = document.getElementById("snake-best");
const statusElem = document.getElementById("snake-status");
const startButton = document.getElementById("snake-start");
const restartButton = document.getElementById("snake-restart");
const restartOverlayButton = document.getElementById("snake-restart-overlay");
const overlay = document.getElementById("snake-overlay");
const overlayTitle = document.getElementById("snake-overlay-title");
const overlayText = document.getElementById("snake-overlay-text");

const blockSize = 20;
const cols = canvas.width / blockSize;
const rows = canvas.height / blockSize;
const tickMs = 115;

let snake = [];
let apple = { col: 10, row: 10 };
let direction = "right";
let nextDirection = "right";
let score = 0;
let bestScore = Number(localStorage.getItem("miniGamesSnakeBest") || 0);
let timerId = null;
let isRunning = false;
let isFinished = false;

const directions = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowUp: "up",
  KeyW: "up",
  ArrowRight: "right",
  KeyD: "right",
  ArrowDown: "down",
  KeyS: "down",
};

const randomNumber = (max) => Math.floor(Math.random() * max);

const equal = (a, b) => a.col === b.col && a.row === b.row;

const drawCell = (col, row, color, radius = 6) => {
  const x = col * blockSize;
  const y = row * blockSize;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, blockSize - 4, blockSize - 4, radius);
  ctx.fill();
};

const drawBoard = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0c1324";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 1;

  for (let col = 0; col <= cols; col += 1) {
    ctx.beginPath();
    ctx.moveTo(col * blockSize, 0);
    ctx.lineTo(col * blockSize, canvas.height);
    ctx.stroke();
  }

  for (let row = 0; row <= rows; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, row * blockSize);
    ctx.lineTo(canvas.width, row * blockSize);
    ctx.stroke();
  }
};

const drawGame = () => {
  drawBoard();
  drawCell(apple.col, apple.row, "#ff5c7c", 50);

  snake.forEach((segment, index) => {
    drawCell(segment.col, segment.row, index === 0 ? "#20d6a8" : "#7c5cff", index === 0 ? 9 : 6);
  });
};

const updateScore = () => {
  scoreElem.textContent = score;
  bestElem.textContent = bestScore;
};

const placeApple = () => {
  let nextApple;

  do {
    nextApple = {
      col: randomNumber(cols - 2) + 1,
      row: randomNumber(rows - 2) + 1,
    };
  } while (snake.some((segment) => equal(segment, nextApple)));

  apple = nextApple;
};

const setDirection = (newDirection) => {
  const isOpposite =
    (direction === "up" && newDirection === "down") ||
    (direction === "down" && newDirection === "up") ||
    (direction === "left" && newDirection === "right") ||
    (direction === "right" && newDirection === "left");

  if (!isOpposite) {
    nextDirection = newDirection;
  }
};

const getNextHead = () => {
  const head = snake[0];
  if (nextDirection === "right") return { col: head.col + 1, row: head.row };
  if (nextDirection === "left") return { col: head.col - 1, row: head.row };
  if (nextDirection === "down") return { col: head.col, row: head.row + 1 };
  return { col: head.col, row: head.row - 1 };
};

const hasCollision = (head) => {
  const wallCollision = head.col < 0 || head.col >= cols || head.row < 0 || head.row >= rows;
  const selfCollision = snake.some((segment) => equal(segment, head));
  return wallCollision || selfCollision;
};

const finishGame = () => {
  clearInterval(timerId);
  timerId = null;
  isRunning = false;
  isFinished = true;
  statusElem.textContent = "Проигрыш";
  overlayTitle.textContent = "Игра окончена";
  overlayText.textContent = `Ваш счет: ${score}. Нажмите кнопку, чтобы начать новую партию.`;
  overlay.classList.remove("hidden");

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("miniGamesSnakeBest", String(bestScore));
    updateScore();
  }
};

const tick = () => {
  direction = nextDirection;
  const newHead = getNextHead();

  if (hasCollision(newHead)) {
    finishGame();
    drawGame();
    return;
  }

  snake.unshift(newHead);

  if (equal(newHead, apple)) {
    score += 1;
    placeApple();
    updateScore();
  } else {
    snake.pop();
  }

  drawGame();
};

const resetGame = () => {
  clearInterval(timerId);
  timerId = null;
  snake = [
    { col: 7, row: 10 },
    { col: 6, row: 10 },
    { col: 5, row: 10 },
    { col: 4, row: 10 },
  ];
  direction = "right";
  nextDirection = "right";
  score = 0;
  isRunning = false;
  isFinished = false;
  statusElem.textContent = "Готово";
  overlay.classList.add("hidden");
  placeApple();
  updateScore();
  drawGame();
};

const startGame = () => {
  if (isRunning) return;

  if (isFinished) {
    resetGame();
  }

  overlay.classList.add("hidden");
  statusElem.textContent = "Игра идет";
  isRunning = true;
  timerId = setInterval(tick, tickMs);
};

window.addEventListener("keydown", (event) => {
  const newDirection = directions[event.code];
  if (!newDirection) return;

  event.preventDefault();
  setDirection(newDirection);
  startGame();
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", resetGame);
restartOverlayButton.addEventListener("click", resetGame);

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("click", () => {
    setDirection(button.dataset.dir);
    startGame();
  });
});

resetGame();
