const gameRect = document.querySelector('.game-rect');
const hero = document.querySelector('.hero');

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
  { className: 'cactus', width: 25 },
  { className: 'rock', width: 40 },
  { className: 'tall-cactus', width: 30 }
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
    width: type.width
  });
}

function gameLoop(currentTime) {
  const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
  lastTime = currentTime;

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
    nextSpawnTime = getRandomFloat(1.8, 4.0); 
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.x -= gameSpeed * deltaTime;
    obs.element.style.left = `${obs.x}px`;

    if (obs.x + obs.width < 0) {
      obs.element.remove();
      obstacles.splice(i, 1);
    }
  }

  requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && !event.repeat && !isJumping) {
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

requestAnimationFrame(gameLoop);
