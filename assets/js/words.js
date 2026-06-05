const words = ["капуста", "яблоко", "арбуз", "ананас", "петрушка", "мандарин", "абрикос", "виноград"];
const letters = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя".split("");

const maskElem = document.getElementById("word-mask");
const livesElem = document.getElementById("word-lives");
const progressElem = document.getElementById("word-progress");
const messageElem = document.getElementById("word-message");
const keyboardElem = document.getElementById("keyboard");
const restartButton = document.getElementById("word-restart");
const mascotElem = document.getElementById("word-mascot");

let word = "";
let guessed = [];
let usedLetters = new Set();
let lives = 6;
let isFinished = false;

const getRandomWord = () => words[Math.floor(Math.random() * words.length)];

const getUniqueLetterCount = (value) => new Set(value.split("")).size;

const getProgress = () => {
  const opened = new Set(word.split("").filter((letter) => guessed.includes(letter))).size;
  return Math.round((opened / getUniqueLetterCount(word)) * 100);
};

const renderMask = () => {
  maskElem.innerHTML = "";
  word.split("").forEach((letter) => {
    const slot = document.createElement("span");
    slot.className = "letter-slot";
    slot.textContent = guessed.includes(letter) ? letter : "";
    maskElem.append(slot);
  });
};

const renderKeyboard = () => {
  keyboardElem.innerHTML = "";

  letters.forEach((letter) => {
    const key = document.createElement("button");
    key.className = "key";
    key.type = "button";
    key.textContent = letter;
    key.dataset.letter = letter;
    key.addEventListener("click", () => chooseLetter(letter));
    keyboardElem.append(key);
  });
};

const updateStats = () => {
  livesElem.textContent = lives;
  progressElem.textContent = `${getProgress()}%`;
};

const updateKeyState = (letter, isCorrect) => {
  const key = keyboardElem.querySelector(`[data-letter="${letter}"]`);
  if (!key) return;

  key.disabled = true;
  key.classList.add(isCorrect ? "key--correct" : "key--wrong");
};

const finishGame = (type) => {
  isFinished = true;
  keyboardElem.querySelectorAll("button").forEach((key) => {
    key.disabled = true;
  });

  if (type === "win") {
    mascotElem.textContent = "🏆";
    messageElem.textContent = `Победа! Слово: ${word}.`;
  } else {
    mascotElem.textContent = "🔎";
    messageElem.textContent = `Попытки закончились. Загаданное слово: ${word}.`;
  }
};

function chooseLetter(rawLetter) {
  const letter = rawLetter.toLowerCase();
  if (isFinished || !letters.includes(letter) || usedLetters.has(letter)) return;

  usedLetters.add(letter);

  if (word.includes(letter)) {
    guessed.push(letter);
    updateKeyState(letter, true);
    messageElem.textContent = "Есть такая буква!";
  } else {
    lives -= 1;
    updateKeyState(letter, false);
    messageElem.textContent = "Такой буквы нет. Попробуйте другую.";
  }

  renderMask();
  updateStats();

  const isWin = word.split("").every((letterItem) => guessed.includes(letterItem));
  if (isWin) {
    finishGame("win");
    return;
  }

  if (lives <= 0) {
    finishGame("fail");
  }
}

const startGame = () => {
  word = getRandomWord();
  guessed = [];
  usedLetters = new Set();
  lives = 6;
  isFinished = false;
  mascotElem.textContent = "✨";
  messageElem.textContent = "Выберите первую букву.";
  renderKeyboard();
  renderMask();
  updateStats();
};

restartButton.addEventListener("click", startGame);

window.addEventListener("keydown", (event) => {
  const letter = event.key.toLowerCase();
  chooseLetter(letter);
});

startGame();
