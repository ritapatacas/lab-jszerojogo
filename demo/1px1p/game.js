/// <reference path="../../lib/jszerojogo.d.ts" />
// Chase for 2 players.
// Blue (arrows) collects coins. Red (W A S D) is the enemy:
// every time it catches blue, red gets a point.
// The first to 10 wins: 10 coins for blue, or 10 points for red.

Game.createGame(window.DEMO_GAME_SIZE || {});
let scale=Math.max(0.65,Math.min(1.75,Math.min(Game.width,Game.height)/700));
Game.createBackground("stars");

/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let speed = 4 * scale;
let goal = 10;           // coins (blue) or points (red) needed to win

let player;              // blue, arrows: collects coins
let enemy;               // red, W A S D: a person plays the enemy
let playerPoints = 0;    // blue's points: one for each coin
let enemyPoints = 0;     // red's points: one each time it catches blue
let playerLabel;         // the numbers at the top, in each player's colour
let enemyLabel;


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
  player = Draw.image(["../lib/img/sprites/pacman/1.png","../lib/img/sprites/pacman/2.png","../lib/img/sprites/pacman/3.png"], { x: 60 * scale, y: Game.height / 2, width: 40 * scale });
  player.move = function (xSpeed, ySpeed) {
    player.x = player.x + xSpeed;
    player.y = player.y + ySpeed;
    player.animate(100);
    stayOnScreen(player);
  };

  enemy = Draw.image(["../lib/img/sprites/ghosts/blinky.png","../lib/img/sprites/ghosts/pinky.png","../lib/img/sprites/ghosts/inky.png","../lib/img/sprites/ghosts/clyde.png"], { x: Game.width - 92 * scale, y: Game.height / 2, width: 36 * scale });
  enemy.move = function (xSpeed, ySpeed) {
    enemy.x = enemy.x + xSpeed;
    enemy.y = enemy.y + ySpeed;
    enemy.animate(180);
    stayOnScreen(enemy);
  };

  loop(5, function () {
    Draw.image("../lib/img/sprites/other/apple.png", { position: "random", width: 18 * scale, height: 18 * scale, name: "coin" });
  });

  playerPoints = 0;
  enemyPoints = 0;
  playerLabel = Draw.text("0", { x: 12, y: 10, color: "blue", bold: true });
  enemyLabel = Draw.text("0", { x: Game.width - 12, y: 10, color: "red", bold: true, align: "right" });

  hideMessage();
};

// Blue touches a coin: +1 coin.
let catchCoin = function () {
  if (player.isTouching("coin")) {
    let coin = player.getTouching("coin");
    playerPoints = playerPoints + 1;
    coin.getNewPosition();
  }
};

// Red catches blue: red gets a point and both go back to where they started.
// Blue blinks for 1 second, to show it was caught.
let catchPlayer = function () {
  if (!player.isBlinking()) {
    if (player.isTouching(enemy)) {
      enemyPoints = enemyPoints + 1;
      player.setPosition(60, Game.height / 2);
      enemy.setPosition(Game.width - 92, Game.height / 2);
      player.blink(1000);
    }
  }
};

// The numbers at the top: blue on the left, red on the right.
let showPoints = function () {
  playerLabel.text = "" + playerPoints;
  enemyLabel.text = "" + enemyPoints;
};

// The first to reach the goal wins.
let checkWinner = function () {
  if (Game.isRunning()) {
    if (playerPoints >= goal) {
      Game.stopGame();
      showMessage("AZUL GANHA!\nCarrega em Enter");
    }
    if (enemyPoints >= goal) {
      Game.stopGame();
      showMessage("VERMELHO GANHA!\nCarrega em Enter");
    }
  }
};

let run = function () {
  catchCoin();
  catchPlayer();
  showPoints();
  checkWinner();
};

let restart = function () {
  Game.clear();
  Game.startGame(start);
};


/*  -------------------------  CALL FUNCTIONS  --------------------------  */

// Blue: arrows.
Keyboard.onHold({
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }
});

// Red: W A S D.
Keyboard.onHold({
  w: function () { enemy.move(0, -speed); },
  s: function () { enemy.move(0, speed); },
  a: function () { enemy.move(-speed, 0); },
  d: function () { enemy.move(speed, 0); }
});

Keyboard.onDown({ enter: restart });
Keyboard.onUp({ up:function(){player.stopAnimation();}, down:function(){player.stopAnimation();}, left:function(){player.stopAnimation();}, right:function(){player.stopAnimation();}, w:function(){enemy.stopAnimation();}, a:function(){enemy.stopAnimation();}, s:function(){enemy.stopAnimation();}, d:function(){enemy.stopAnimation();} });

Game.startGame(start);
Game.onUpdate(run);
