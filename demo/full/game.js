/// <reference path="../../lib/jszerojogo.d.ts" />
// The session 3 game with extras on top.
// You don't have to do them all: pick the ones you like.
// Each extra is marked "EXTRA n" in the code. They don't depend on each other:
// add them to your game one at a time, in any order.
//
//   EXTRA 1  Automatic bounce    the enemy bounces on the walls by itself (bounce: true)
//   EXTRA 2  Several coins       5 coins with the same name, caught with isTouching("coin")
//   EXTRA 3  Lives               3 lives, and the player blinks for 1 second after each hit
//   EXTRA 4  Random direction    the enemy starts going a different way each game (luck())
//   EXTRA 5  Safe coins          no coin starts right next to the player (while + Game.isObjectNear)
//   EXTRA 6  Supercoin           a bigger strawberry worth 5 points, that shows up for 3 seconds (show(3000))
//   EXTRA 7  Background          stars behind the game (Game.createBackground)
//   EXTRA 8  Mobile controls     on-screen buttons, in index.html
//   EXTRA 9  Disappearing coins  coins disappear; collect all 5 to win
//   EXTRA 10 Speed boost         hold space or the boost button to move faster
//   EXTRA 11 Time limit          survive for 30 seconds to win

Game.createGame(window.DEMO_GAME_SIZE || {});

let assetRoot = "../lib/img/sprites/";

// EXTRA 7: a background. Try "sky", a colour like "#223344" or a picture "fundo.png".
Game.createBackground("stars");

/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let scale = Math.max(0.65, Math.min(1.75, Math.min(Game.width, Game.height) / 700));
let speed = 4 * scale;
let player;
let enemy;
let supercoin;   // EXTRA 6
let elapsedSeconds = 0;
let applesCaught = 0;
let strawberriesCaught = 0;
let nextMinuteBonusAt = 60;
let nextEnemyBoostAt = 30;
let ghostEffectTimer = null;
let mobilePlayerScale = window.location.pathname.indexOf("/mobile/") >= 0 ? 1.25 : 1;


/*  ------------------------  DECLARE FUNCTIONS  ------------------------  */

let start = function () {
  // Animate Pac-Man through the three mouth frames while moving.
  player = Draw.image([
    assetRoot + "pacman/1.png",
    assetRoot + "pacman/2.png",
    assetRoot + "pacman/3.png"
  ], { position: "center", width: 32 * scale * mobilePlayerScale });

  player.move = function (xSpeed, ySpeed) {
    player.x = player.x + xSpeed;
    player.y = player.y + ySpeed;
    player.animate(100);
    stayOnScreen();
  };

  // EXTRA 1: bounce: true = the enemy bounces on the walls by itself (no bounceEnemy() needed).
  enemy = Draw.image(assetRoot + "ghosts/blinky.png", { x: Game.width - 80 * scale, y: 50 * scale, width: 32 * scale, speedX: 3 * scale, speedY: 2 * scale, bounce: true });
  ghostEffectTimer = null;

  // EXTRA 4: the enemy starts in a random direction.
  // luck() is true or false at random, like flipping a coin.
  if (luck()) {
    enemy.speedX = -enemy.speedX;    // go left instead of right
  }
  if (luck()) {
    enemy.speedY = -enemy.speedY;    // go up instead of down
  }

  // Keep five coins available throughout the endless game.
  // EXTRA 5: avoid placing a coin close to the player. Limit tries for tiny screens.
  loop(5, function () {
    let coin = Draw.image(assetRoot + "other/apple.png", { position: "random", width: 16 * scale, height: 16 * scale, name: "coin" });
    let tries = 0;
    while (Game.isObjectNear(coin, player, 80 * scale) && tries < 20) {
      coin.getNewPosition();
      tries = tries + 1;
    }
  });

  // EXTRA 6: a supercoin, a bigger strawberry. It starts hidden.
  supercoin = Draw.image(assetRoot + "other/strawberry.png", { width: 32 * scale, height: 32 * scale });
  supercoin.hide();

  Game.score.set(0);
  Game.lives.set(3);       // EXTRA 3: 3 lives (they show as hearts)
  elapsedSeconds = 0;
  applesCaught = 0;
  strawberriesCaught = 0;
  nextMinuteBonusAt = 60;
  nextEnemyBoostAt = 30;
  window.demoAppleCount = 0;
  window.demoStrawberryCount = 0;
  window.demoTimerText = "00:00";
  hideMessage();
};

// The player stays on the screen (session 2): if it went past a wall, put it back on the wall.
let stayOnScreen = function () {
  if (player.x < 0) {
    player.x = 0;
  }
  if (player.x > Game.width - player.width) {
    player.x = Game.width - player.width;
  }
  if (player.y < 0) {
    player.y = 0;
  }
  if (player.y > Game.height - player.height) {
    player.y = Game.height - player.height;
  }
};

let formatTime = function (seconds) {
  let total = Math.floor(seconds);
  let minutes = Math.floor(total / 60);
  let remainder = total % 60;
  return String(minutes).padStart(2, "0") + ":" + String(remainder).padStart(2, "0");
};

let finishGame = function () {
  Game.stopGame();
  showMessage("GAME OVER!\n" + Game.score.get() + " pontos - " + formatTime(elapsedSeconds));
};

// Respawn a caught coin somewhere else, away from the player.
let respawnCoin = function (coin) {
  let oldX = coin.x;
  let oldY = coin.y;
  coin.hide();
  coin.getNewPosition();
  let tries = 0;
  while ((coin.x === oldX && coin.y === oldY || Game.isObjectNear(coin, player, 80 * scale)) && tries < 40) {
    coin.getNewPosition();
    tries = tries + 1;
  }
  coin.show();
};

// Catch a coin for one point, then respawn it. The five coins remain available forever.
let catchCoin = function () {
  if (player.isTouching("coin")) {
    let coin = player.getTouching("coin");
    Game.score.add(1);
    applesCaught = applesCaught + 1;
    window.demoAppleCount = applesCaught;
    respawnCoin(coin);

    // The enemy gets a little faster with every coin (10% more), as in session 2.
    enemy.speedX = enemy.speedX * 1.1;
    enemy.speedY = enemy.speedY * 1.1;


    // EXTRA 6: sometimes (luck()) the supercoin shows up for 3 seconds.
    if (luck()) {
      supercoin.getNewPosition();
      supercoin.show(3000);
    }
  }
};

let showSupercoinEffect = function () {
  if (ghostEffectTimer !== null) Game.delay.cancel(ghostEffectTimer);
  enemy.setImage(assetRoot + "ghosts/blue_ghost.png");
  ghostEffectTimer = Game.delay.add(1200, function () {
    if (enemy && !enemy.removed) enemy.setImage(assetRoot + "ghosts/blinky.png");
    ghostEffectTimer = null;
  });
};

// EXTRA 6: the supercoin is worth 5 points, but only while it is showing.
let catchSupercoin = function () {
  if (supercoin.visible) {
    if (player.isTouching(supercoin)) {
      Game.score.add(5);
      strawberriesCaught = strawberriesCaught + 1;
      window.demoStrawberryCount = strawberriesCaught;
      supercoin.hide();
      showSupercoinEffect();
    }
  }
};

// EXTRA 3: touch the enemy: lose a life, then blink for 1 second.
// While it blinks, the enemy can't take another life.
let touchEnemy = function () {
  if (!player.isBlinking()) {
    if (player.isTouching(enemy)) {
      Game.lives.set(Game.lives.get() - 1);
      player.blink(1000);

      if (Game.lives.get() === 0) {
        finishGame();
      }
    }
  }
};

// Runs 60 times per second: each rule of the game is one function.
let run = function (deltaTime) {
  elapsedSeconds = elapsedSeconds + deltaTime;
  window.demoTimerText = formatTime(elapsedSeconds);
  if (elapsedSeconds >= nextMinuteBonusAt) {
    Game.score.add(5);
    nextMinuteBonusAt = nextMinuteBonusAt + 60;
  }
  if (elapsedSeconds >= nextEnemyBoostAt) {
    enemy.speedX = enemy.speedX * 1.05;
    enemy.speedY = enemy.speedY * 1.05;
    nextEnemyBoostAt = nextEnemyBoostAt + 30;
  }
  catchCoin();
  if (!Game.isRunning()) return;
  catchSupercoin();   // EXTRA 6
  if (!Game.isRunning()) return;
  touchEnemy();
};

let restart = function () {
  Game.clear();
  Game.startGame(start);
};


/*  -------------------------  CALL FUNCTIONS  --------------------------  */

Keyboard.onHold({
  up: function () { player.move(0, -currentSpeed()); },
  down: function () { player.move(0, currentSpeed()); },
  left: function () { player.flipX = true; player.move(-currentSpeed(), 0); },
  right: function () { player.flipX = false; player.move(currentSpeed(), 0); }
});

// EXTRA 10: hold space for a faster run.
let currentSpeed = function () {
  return Keyboard.isPressed("space") || touchBoost ? speed * 1.8 : speed;
};

Keyboard.onDown({ enter: restart });
Keyboard.onUp({
  up: function () { player.stopAnimation(); },
  down: function () { player.stopAnimation(); },
  left: function () { player.stopAnimation(); },
  right: function () { player.stopAnimation(); }
});

// EXTRA 8: pointer events work with fingers, a mouse, and a stylus.
let touchBoost = false;
document.querySelectorAll("[data-direction]").forEach(function (button) {
  let direction = button.dataset.direction;
  let move = {
    up: function () { player.move(0, -currentSpeed()); },
    down: function () { player.move(0, currentSpeed()); },
    left: function () { player.flipX = true; player.move(-currentSpeed(), 0); },
    right: function () { player.flipX = false; player.move(currentSpeed(), 0); }
  }[direction];
  button.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    button.classList.add("is-pressed");
    button.moveInterval = setInterval(function () {
      if (Game.isRunning()) {
        move();
      } else {
        clearInterval(button.moveInterval);
      }
    }, 16);
  });
  let release = function () {
    button.classList.remove("is-pressed");
    clearInterval(button.moveInterval);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
});

let boostButton = document.getElementById("boost");
if (boostButton) {
  boostButton.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    boostButton.setPointerCapture(event.pointerId);
    touchBoost = true;
    boostButton.classList.add("is-pressed");
    boostButton.setAttribute("aria-pressed", "true");
  });
  let stopBoost = function () {
    touchBoost = false;
    boostButton.classList.remove("is-pressed");
    boostButton.setAttribute("aria-pressed", "false");
  };
  boostButton.addEventListener("pointerup", stopBoost);
  boostButton.addEventListener("pointercancel", stopBoost);
}
let restartButton = document.getElementById("restart");
if (restartButton) restartButton.addEventListener("click", restart);

Game.startGame(start);
Game.onUpdate(run);
