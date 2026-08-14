// Coin Catcher — a tiny educational game.
// Not connected to the real Bitcoin network. Coins are just the theme.

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const startOverlay = document.getElementById("start-overlay");
const startBtn = document.getElementById("start-btn");
const gameOverOverlay = document.getElementById("game-over-overlay");
const finalScoreEl = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");
const statusEl = document.getElementById("status");

const BASKET_WIDTH = 70;
const BASKET_HEIGHT = 18;
const BASKET_SPEED = 6;
const ITEM_SIZE = 28;
const SPAWN_INTERVAL_MS = 800;
const MIN_SPAWN_INTERVAL_MS = 300;
const BOMB_CHANCE = 0.2;
const MAX_SPEED_MULTIPLIER = 2;
const HIT_FLASH_MS = 300;

let basket, items, score, lives, running, keys, lastSpawn, animationId;
let hitFlashUntil = 0;
let targetX = null;

function resetState() {
  basket = { x: canvas.width / 2 - BASKET_WIDTH / 2, y: canvas.height - BASKET_HEIGHT - 10 };
  items = [];
  score = 0;
  lives = 3;
  running = false;
  keys = {};
  lastSpawn = 0;
  updateHud();
}

function updateHud() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  canvas.setAttribute(
    "aria-label",
    `Coin Catcher. Score ${score}, lives ${lives}.`
  );
}

function announce(message) {
  statusEl.textContent = message;
}

// Difficulty grows smoothly with score: fall speed scales up and the spawn
// interval shrinks, both capped so the game stays playable.
function getDifficulty() {
  return Math.min(1 + score / 250, MAX_SPEED_MULTIPLIER);
}

function getSpawnInterval() {
  return Math.max(MIN_SPAWN_INTERVAL_MS, SPAWN_INTERVAL_MS - score * 3);
}

function spawnItem() {
  const isBomb = Math.random() < BOMB_CHANCE;
  items.push({
    x: Math.random() * (canvas.width - ITEM_SIZE),
    y: -ITEM_SIZE,
    size: ITEM_SIZE,
    speed: (2 + Math.random() * 1.5) * getDifficulty(),
    type: isBomb ? "bomb" : "coin",
  });
}

// isColliding is loaded from collision.js, which is also loadable by Node
// for automated tests (see tests/collision.test.js).

function update(timestamp) {
  if (!running) return;

  if (timestamp - lastSpawn > getSpawnInterval()) {
    spawnItem();
    lastSpawn = timestamp;
  }

  if (keys.ArrowLeft) basket.x -= BASKET_SPEED;
  if (keys.ArrowRight) basket.x += BASKET_SPEED;

  if (targetX !== null) {
    const center = basket.x + BASKET_WIDTH / 2;
    const dx = targetX - center;
    if (Math.abs(dx) > 4) {
      basket.x += Math.sign(dx) * Math.min(BASKET_SPEED, Math.abs(dx));
    }
  }

  basket.x = Math.max(0, Math.min(canvas.width - BASKET_WIDTH, basket.x));

  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    item.y += item.speed;

    if (isColliding(basket, item, BASKET_WIDTH, BASKET_HEIGHT)) {
      items.splice(i, 1);
      if (item.type === "coin") {
        score += 10;
        announce(`Coin caught! Score: ${score}.`);
      } else {
        lives -= 1;
        hitFlashUntil = timestamp + HIT_FLASH_MS;
        announce(`Bomb hit! ${lives} ${lives === 1 ? "life" : "lives"} left.`);
      }
      updateHud();
      if (lives <= 0) {
        endGame();
        return;
      }
      continue;
    }

    if (item.y > canvas.height) {
      items.splice(i, 1);
    }
  }

  draw();
  animationId = requestAnimationFrame(update);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = performance.now() < hitFlashUntil ? "#e74c3c" : "#f7931a";
  ctx.fillRect(basket.x, basket.y, BASKET_WIDTH, BASKET_HEIGHT);

  ctx.font = `${ITEM_SIZE}px serif`;
  for (const item of items) {
    ctx.fillText(item.type === "coin" ? "🪙" : "💣", item.x, item.y + item.size);
  }
}

function endGame() {
  running = false;
  cancelAnimationFrame(animationId);
  finalScoreEl.textContent = score;
  window.setTimeout(() => announce(`Game over! Final score: ${score}.`), 0);
  gameOverOverlay.hidden = false;
}

function startGame() {
  resetState();
  running = true;
  startOverlay.hidden = true;
  gameOverOverlay.hidden = true;
  lastSpawn = performance.now();
  animationId = requestAnimationFrame(update);
}

function pointerToCanvasX(e) {
  return (e.offsetX / canvas.clientWidth) * canvas.width;
}

canvas.addEventListener("pointerdown", (e) => {
  targetX = pointerToCanvasX(e);
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (targetX !== null) targetX = pointerToCanvasX(e);
});
canvas.addEventListener("pointerup", () => {
  targetX = null;
});
canvas.addEventListener("pointercancel", () => {
  targetX = null;
});

window.addEventListener("keydown", (e) => {
  keys[e.key] = true;
});
window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

resetState();
draw();
