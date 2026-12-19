/// <reference path="../../lib/jszerojogo.d.ts" />
// Game for 2 players: blue moves with the arrows, white with W A S D.
// The first to 10 coins wins. The red enemy takes away 1 coin.

Game.createGame(window.DEMO_GAME_SIZE || {});
let scale=Math.max(0.65,Math.min(1.75,Math.min(Game.width,Game.height)/700));
Game.createBackground("stars");

/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let speed = 4 * scale;
let goal = 10;           // coins needed to win

let player1;             // blue, arrows
let player2;             // white, W A S D
let points1 = 0;         // each player counts their own coins
let points2 = 0;
let label1;              // the text with each player's coins
let label2;
let enemy;


/*  ------------------------  DECLARE FUNCTIONS  ------------------------  */

// Puts something back inside the screen if it went past a wall.
let stayOnScreen = function (thing) {
  if (thing.x < 0) {
    thing.x = 0;
  }
  if (thing.x > Game.width - thing.width) {
    thing.x = Game.width - thing.width;
  }
  if (thing.y < 0) {
    thing.y = 0;
  }
  if (thing.y > Game.height - thing.height) {
    thing.y = Game.height - thing.height;
  }
};

let start = function () {
  player1 = Draw.image(["../lib/img/sprites/pacman/1.png","../lib/img/sprites/pacman/2.png","../lib/img/sprites/pacman/3.png"], { x: 60 * scale, y: Game.height / 2, width: 40 * scale });
  player1.move = function (xSpeed, ySpeed) {
    player1.x = player1.x + xSpeed;
    player1.y = player1.y + ySpeed;
    player1.animate(100);
    stayOnScreen(player1);
  };

  player2 = Draw.image(["../lib/img/sprites/ghosts/blue_ghost.png","../lib/img/sprites/ghosts/inky.png"], { x: Game.width - 92 * scale, y: Game.height / 2, width: 36 * scale });
  player2.move = function (xSpeed, ySpeed) {
    player2.x = player2.x + xSpeed;
    player2.y = player2.y + ySpeed;
    player2.animate(180);
    stayOnScreen(player2);
  };

  enemy = Draw.image(["../lib/img/sprites/ghosts/blinky.png","../lib/img/sprites/ghosts/pinky.png","../lib/img/sprites/ghosts/inky.png","../lib/img/sprites/ghosts/clyde.png"], { x: Game.width / 2, y: 50 * scale, width: 36 * scale, speedX: 3 * scale, speedY: 2 * scale, bounce: true });
  enemy.animate(250);

  loop(5, function () {
    Draw.image("../lib/img/sprites/other/apple.png", { position: "random", width: 18 * scale, height: 18 * scale, name: "coin" });
  });

  points1 = 0;
  points2 = 0;
  label1 = Draw.text("", { x: 12, y: 10, color: "blue", bold: true });
  label2 = Draw.text("", { x: Game.width - 12, y: 10, color: "white", bold: true, align: "right" });

  hideMessage();
};

// A player touches a coin: +1 for that player.
let catchCoins = function () {
  if (player1.isTouching("coin")) {
    let coin1 = player1.getTouching("coin");
    points1 = points1 + 1;
    coin1.getNewPosition();
  }
  if (player2.isTouching("coin")) {
    let coin2 = player2.getTouching("coin");
    points2 = points2 + 1;
    coin2.getNewPosition();
  }
};

// The enemy touches a player: that player loses 1 coin and blinks for 1 second.
let touchEnemy = function () {
  if (!player1.isBlinking()) {
    if (player1.isTouching(enemy)) {
      if (points1 > 0) {
        points1 = points1 - 1;
      }
      player1.blink(1000);
    }
  }
  if (!player2.isBlinking()) {
    if (player2.isTouching(enemy)) {
      if (points2 > 0) {
        points2 = points2 - 1;
      }
      player2.blink(1000);
    }
  }
};

// The texts at the top: blue on the left, white on the right.
let showPoints = function () {
  label1.text = "Azul: " + points1;
  label2.text = "Branco: " + points2;
};

// The first to reach the goal wins.
let checkWinner = function () {
  if (Game.isRunning()) {
    if (points1 >= goal) {
      Game.stopGame();
      showMessage("AZUL GANHA!\nCarrega em Enter");
    }
    if (points2 >= goal) {
      Game.stopGame();
      showMessage("BRANCO GANHA!\nCarrega em Enter");
    }
  }
};

let run = function () {
  catchCoins();
  touchEnemy();
  showPoints();
  checkWinner();
};

let restart = function () {
  Game.clear();
  Game.startGame(start);
};


/*  -------------------------  CALL FUNCTIONS  --------------------------  */

// Player 1 (blue): arrows.
Keyboard.onHold({
  up: function () { player1.move(0, -speed); },
  down: function () { player1.move(0, speed); },
  left: function () { player1.move(-speed, 0); },
  right: function () { player1.move(speed, 0); }
});

// Player 2 (white): W A S D.
Keyboard.onHold({
  w: function () { player2.move(0, -speed); },
  s: function () { player2.move(0, speed); },
  a: function () { player2.move(-speed, 0); },
  d: function () { player2.move(speed, 0); }
});

Keyboard.onDown({ enter: restart });
Keyboard.onUp({ up:function(){player1.stopAnimation();}, down:function(){player1.stopAnimation();}, left:function(){player1.stopAnimation();}, right:function(){player1.stopAnimation();}, w:function(){player2.stopAnimation();}, a:function(){player2.stopAnimation();}, s:function(){player2.stopAnimation();}, d:function(){player2.stopAnimation();} });

Game.startGame(start);
Game.onUpdate(run);
