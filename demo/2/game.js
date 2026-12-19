/// <reference path="../../../lib/jszerojogo.d.ts" />
// End of session 2: the enemy bounces, the player stays on the screen, game over, Enter restarts,
// and the enemy speeds up with each coin.
// What's new in this session (marked with ~~ blocks in the code):
//
//   Enemy               a red square that moves by itself (speedX, speedY)
//   bounceEnemy()       the enemy bounces on the four walls (the speed changes sign)
//   stayOnScreen()      called in player.move: the player can't leave the screen (the position goes back to the wall)
//   Faster enemy        in catchCoin(): each coin makes the enemy 10% faster
//   touchEnemy()        touching the enemy: the game stops and shows GAME OVER
//   restart()           clears everything and starts again with start()
//   Enter               Keyboard.onDown({ enter: restart })

Game.createGame(window.DEMO_GAME_SIZE || {});
let scale=Math.max(0.65,Math.min(1.75,Math.min(Game.width,Game.height)/700));

/*  ------------------------  DECLARE VARIABLES  ------------------------  */

let speed = 4 * scale;
let player;
let enemy;
let coin;


/*  ------------------------  DECLARE FUNCTIONS  ------------------------  */

let start = function () {
  player = Draw.image(["../lib/img/sprites/pacman/1.png","../lib/img/sprites/pacman/2.png","../lib/img/sprites/pacman/3.png"], { position: "center", width: 40 * scale });
  player.move = function (xSpeed, ySpeed) {
    player.x = player.x + xSpeed;
    player.y = player.y + ySpeed;
    player.animate(100);
    stayOnScreen();   // ~> new: after every step
  };

  coin = Draw.image("../lib/img/sprites/other/apple.png", { width: 18 * scale, height: 18 * scale, name: "coin" });
  coin.getNewPosition();


  //    ~~ AN ENEMY THAT MOVES BY ITSELF ~~
  enemy = Draw.image(["../lib/img/sprites/ghosts/blinky.png","../lib/img/sprites/ghosts/pinky.png","../lib/img/sprites/ghosts/inky.png","../lib/img/sprites/ghosts/clyde.png"], { x: Game.width - 80 * scale, y: 50 * scale, width: 36 * scale, speedX: 3 * scale, speedY: 2 * scale });
  enemy.animate(250);   // ~> red enemy with a speed
  //    ~~    ~~    ~~    ~~    ~~    ~~


  Game.score.set(0);


  //    ~~ GAME OVER: HIDE THE MESSAGE WHEN STARTING AGAIN ~~
  hideMessage();          // ~> hides the GAME OVER
  //    ~~    ~~    ~~    ~~    ~~    ~~
};


//    ~~ THE ENEMY BOUNCES ON THE WALLS ~~
let bounceEnemy = function () {
  if (enemy.x < 0) {                                   // ~> left wall
    enemy.speedX = -enemy.speedX;
  }
  if (enemy.x > Game.width - enemy.width) {            // ~> right wall
    enemy.speedX = -enemy.speedX;
  }
  if (enemy.y < 0) {                                   // ~> top wall
    enemy.speedY = -enemy.speedY;
  }
  if (enemy.y > Game.height - enemy.height) {          // ~> bottom wall
    enemy.speedY = -enemy.speedY;
  }
};
//    ~~    ~~    ~~    ~~    ~~    ~~


//    ~~ THE PLAYER STAYS ON THE SCREEN ~~
let stayOnScreen = function () {
  if (player.x < 0) {                                  // ~> went past the left wall: back on the wall
    player.x = 0;
  }
  if (player.x > Game.width - player.width) {          // ~> right wall
    player.x = Game.width - player.width;
  }
  if (player.y < 0) {                                  // ~> top wall
    player.y = 0;
  }
  if (player.y > Game.height - player.height) {        // ~> bottom wall
    player.y = Game.height - player.height;
  }
};
//    ~~    ~~    ~~    ~~    ~~    ~~


let catchCoin = function () {
  if (player.isTouching(coin)) {
    Game.score.add(1);
    coin.getNewPosition();

    //    ~~ THE ENEMY GETS FASTER WITH EACH COIN ~~
    enemy.speedX = enemy.speedX * 1.1;   // ~> 10% faster
    enemy.speedY = enemy.speedY * 1.1;   // ~> 10% faster
    //    ~~    ~~    ~~    ~~    ~~    ~~
  }
};


//    ~~ GAME OVER WHEN TOUCHING THE ENEMY ~~
let touchEnemy = function () {
  if (player.isTouching(enemy)) {        // ~> touched the enemy
    Game.stopGame();                     // ~> stops the game
    showMessage("GAME OVER\nCarrega em Enter");          // ~> shows the message
  }
};
//    ~~    ~~    ~~    ~~    ~~    ~~


let run = function () {
  bounceEnemy();   // ~> new
  catchCoin();
  touchEnemy();    // ~> new
};


//    ~~ START AGAIN ~~
let restart = function () {   // ~> clears everything and starts again
  Game.clear();               // ~> removes everything on the screen
  Game.startGame(start);      // ~> runs start() and turns the game on again
};
//    ~~    ~~    ~~    ~~    ~~    ~~


/*  -------------------------  CALL FUNCTIONS  --------------------------  */

Keyboard.onHold({
  up: function () { player.move(0, -speed); },
  down: function () { player.move(0, speed); },
  left: function () { player.move(-speed, 0); },
  right: function () { player.move(speed, 0); }
});


//    ~~ START AGAIN WITH ENTER ~~
Keyboard.onDown({ enter: restart });   // ~> Enter calls restart()
Keyboard.onUp({ up:function(){player.stopAnimation();}, down:function(){player.stopAnimation();}, left:function(){player.stopAnimation();}, right:function(){player.stopAnimation();} });
//    ~~    ~~    ~~    ~~    ~~    ~~


Game.startGame(start);
Game.onUpdate(run);
