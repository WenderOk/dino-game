const gameRect = document.querySelector('.game-rect');
const hero = document.querySelector('.hero');
const scoreElement = document.querySelector('.score');

let score = 0;
let isGameOver = false;
const scorePerSecond = 10; // очков в секунду

// Настройки прыжка
const topPeak = 100;
const bottomFloor = 255;
let currentTop = bottomFloor;
let velocity = 0;
let isJumping = false;
const jumpImpulse = -550;
const gravity = 1200;

// Настройки препятствий
const gameSpeed = 265;
let obstacles = [];
let lastTime = performance.now();

const obstacleTypes = [
  { className: 'cactus', width: 25, height: 50 },
  { className: 'rock', width: 40, height: 30 },
  { className: 'tall-cactus', width: 30, height: 70 }
];

function getRandomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

let spawnTimer = 0;
let nextSpawnTime = getRandomFloat(0.5, 1.5);

function spawnObstacle() {
  const randomIndex = Math.floor(Math.random() * obstacleTypes.length);
  const type = obstacleTypes[randomIndex];

  const el = document.createElement('div');
  el.classList.add('obstacle', type.className);

  const startX = 1115;
  el.style.left = `${startX}px`;
  gameRect.appendChild(el);

  obstacles.push({
    element: el,
    x: startX,
    width: type.width,
    height: type.height
  });
}

function gameLoop(currentTime) {
  if (isGameOver) return;

  const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
  lastTime = currentTime;

  score += deltaTime * scorePerSecond;
  scoreElement.textContent = Math.floor(score);

  if (isJumping) {
    currentTop += velocity * deltaTime;
    velocity += gravity * deltaTime;

    if (currentTop <= topPeak) {
      currentTop = topPeak;
      if (velocity < 0) velocity = 0;
    }

    if (currentTop >= bottomFloor) {
      currentTop = bottomFloor;
      velocity = 0;
      isJumping = false;
    }

    hero.style.top = `${currentTop}px`;
  }

  spawnTimer += deltaTime;
  if (spawnTimer >= nextSpawnTime) {
    spawnObstacle();
    spawnTimer = 0;
    nextSpawnTime = getRandomFloat(1.0, 1.5);
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    if (checkCollision(obs)) {
      endGame();
      return;
    }
    obs.x -= gameSpeed * deltaTime;
    obs.element.style.left = `${obs.x}px`;

    if (obs.x + obs.width < 0) {
      obs.element.remove();
      obstacles.splice(i, 1);
    }
  }

  requestAnimationFrame(gameLoop);
}

function endGame() {
  isGameOver = true;
  gameRect.classList.add('game-over');
}

function restartGame() {
  isGameOver = false;
  score = 0;
  scoreElement.textContent = '0';

  currentTop = bottomFloor;
  velocity = 0;
  isJumping = false;
  hero.style.top = `${currentTop}px`;

  // удалить все препятствия
  obstacles.forEach(o => o.element.remove());
  obstacles = [];

  spawnTimer = 0;
  nextSpawnTime = getRandomFloat(0.2, 1.0);
  lastTime = performance.now();

  gameRect.classList.remove('game-over');
  requestAnimationFrame(gameLoop);
}


document.addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || event.repeat) return;

  if (isGameOver) {
    event.preventDefault();
    restartGame();
    return;
  }

  if (!isJumping) {
    event.preventDefault();
    isJumping = true;
    velocity = jumpImpulse;
  }
});

document.addEventListener('keyup', (event) => {
  if (event.code === 'Space' && velocity < 0) {
    velocity *= 0.4;
  }
});


const GAME_HEIGHT = 360;
const OBSTACLE_BOTTOM_OFFSET = 50;
const HERO_LEFT = 60;
const HERO_WIDTH = 35;
const HERO_HEIGHT = 60;


function checkCollision(obstacle) {
  const heroRect = {
    left: HERO_LEFT,
    right: HERO_LEFT + HERO_WIDTH,
    top: currentTop,
    bottom: currentTop + HERO_HEIGHT
  };

  const obsBottom = GAME_HEIGHT - OBSTACLE_BOTTOM_OFFSET; // 310
  const obsTop = obsBottom - obstacle.height;
  const obsLeft = obstacle.x;
  const obsRight = obstacle.x + obstacle.width;

  return (
    heroRect.left < obsRight &&
    heroRect.right > obsLeft &&
    heroRect.top < obsBottom &&
    heroRect.bottom > obsTop
  );
}


requestAnimationFrame(gameLoop);
