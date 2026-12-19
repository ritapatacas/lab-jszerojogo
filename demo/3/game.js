/// <reference path="../../../lib/jszerojogo.d.ts" />
// End of session 3: the complete game.
// What's new in this session (marked with ~~ blocks in the code):
//
//   Player picture      Draw.image instead of the square, mirrored with flipX to face left and right
//   Several coins       loop creates 5 coins named "coin", caught with isTouching("coin")
//   Lives               3 lives; touchEnemy() takes one and the player blinks for 1 second

Game.createGame(window.DEMO_GAME_SIZE || {});
Game.createBackground("sky");
let scale=Math.max(0.65,Math.min(1.75,Math.min(Game.width,Game.height)/700));
let elapsedSeconds=0;


/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let speed = 4 * scale;
let player;
let enemy;


/*  ------------------------  DECLARE FUNCTIONS  ------------------------  */

let start = function () {
  //    ~~ A PICTURE FOR THE PLAYER ~~
  player = Draw.image(["../lib/img/sprites/pacman/1.png","../lib/img/sprites/pacman/2.png","../lib/img/sprites/pacman/3.png"], { position: "center", width: 40 * scale });   // ~> a picture instead of the square
  //    ~~    ~~    ~~    ~~    ~~    ~~

  player.move = function (xSpeed, ySpeed) {
    player.x = player.x + xSpeed;
    player.y = player.y + ySpeed;
    player.animate(100);
    stayOnScreen();
  };


  enemy = Draw.image(["../lib/img/sprites/ghosts/blinky.png","../lib/img/sprites/ghosts/pinky.png","../lib/img/sprites/ghosts/inky.png","../lib/img/sprites/ghosts/clyde.png"], { x: Game.width - 80 * scale, y: 50 * scale, width: 34 * scale, speedX: 3 * scale, speedY: 2 * scale });
  enemy.animate(250);   // ~> a picture instead of the square


  //    ~~ SEVERAL COINS ~~
  loop(5, function () {                                                              // ~> repeats 5 times
    Draw.image("../lib/img/sprites/other/apple.png", { position: "random", width: 16 * scale, height: 16 * scale, name: "coin" });   // ~> each coin is an apple named "coin"
  });
  //    ~~    ~~    ~~    ~~    ~~    ~~


  Game.score.set(0);


  //    ~~ 3 LIVES ~~
  Game.lives.set(3);   // ~> starts with 3 lives
  elapsedSeconds = 0;
  window.demoTimerText = "00:00";
  window.demoAppleCount = 0;
  window.demoStrawberryCount = 0;
  //    ~~    ~~    ~~    ~~    ~~    ~~


  hideMessage();
};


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


let bounceEnemy = function () {
  if (enemy.x < 0) {
    enemy.speedX = -enemy.speedX;
  }
  if (enemy.x > Game.width - enemy.width) {
    enemy.speedX = -enemy.speedX;
  }
  if (enemy.y < 0) {
    enemy.speedY = -enemy.speedY;
  }
  if (enemy.y > Game.height - enemy.height) {
    enemy.speedY = -enemy.speedY;
  }
};


//    ~~ CATCH ONE OF THE COINS ~~
let catchCoin = function () {
  if (player.isTouching("coin")) {                    // ~> touched any coin
    let coin = player.getTouching("coin");            // ~> the coin it is touching
    Game.score.add(1);
    window.demoAppleCount = (window.demoAppleCount || 0) + 1;
    coin.getNewPosition();
    enemy.speedX = enemy.speedX * 1.1;
    enemy.speedY = enemy.speedY * 1.1;
  }
};
//    ~~    ~~    ~~    ~~    ~~    ~~


//    ~~ LOSE A LIFE AND BLINK ~~
let touchEnemy = function () {
  if (!player.isBlinking()) {                         // ~> only loses a life when not blinking
    if (player.isTouching(enemy)) {
      Game.lives.set(Game.lives.get() - 1);           // ~> loses a life
      player.blink(1000);                             // ~> blinks for 1 second

      if (Game.lives.get() === 0) {                   // ~> no lives left: game over
        Game.stopGame();
        showMessage("GAME OVER\nCarrega em Enter");
      }
    }
  }
};
//    ~~    ~~    ~~    ~~    ~~    ~~


let run = function (deltaTime) {
  elapsedSeconds = elapsedSeconds + deltaTime;
  window.demoTimerText = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0") + ":" + String(Math.floor(elapsedSeconds % 60)).padStart(2, "0");
  bounceEnemy();
  catchCoin();
  touchEnemy();
};


let restart = function () {
  Game.clear();
  Game.startGame(start);
};


/*  -------------------------  CALL FUNCTIONS  --------------------------  */

//    ~~ MOVE AND TURN THE PICTURE ~~
Keyboard.onHold({
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.flipX = true; player.move(-speed, 0); },     // ~> the picture faces left
  right: function () { player.flipX = false; player.move(speed, 0); }     // ~> the picture faces right
});
//    ~~    ~~    ~~    ~~    ~~    ~~


Keyboard.onDown({ enter: restart });
Keyboard.onUp({ up:function(){player.stopAnimation();}, down:function(){player.stopAnimation();}, left:function(){player.stopAnimation();}, right:function(){player.stopAnimation();} });

Game.startGame(start);
Game.onUpdate(run);
