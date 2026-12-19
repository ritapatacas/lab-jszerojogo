/// <reference path="../../../lib/jszerojogo.d.ts" />
// End of session 1: the player moves with the arrows and collects coins.
// What's new in this session (marked with ~~ blocks in the code):
//
//   Speed variable      speed: how many pixels the player moves each time
//   player.move         the player's own move function: changes x and y
//   Arrow keys          Keyboard.onHold calls player.move in each direction
//   Coin                a yellow circle in a random place (getNewPosition)
//   Points              Game.score starts at 0
//   catchCoin()         touching the coin: +1 point and the coin jumps somewhere else
//   run()               only calls the game's rules, one function each

Game.createGame(window.DEMO_GAME_SIZE || {});
let scale=Math.max(0.65,Math.min(1.75,Math.min(Game.width,Game.height)/700));

/*  ------------------------  DECLARE VARIABLES  ------------------------  */

//    ~~ SPEED VARIABLE ~~
let speed = 4 * scale;   // ~> pixels the player moves each time
//    ~~    ~~    ~~    ~~    ~~    ~~


let player;
let enemy;
let coin;


/*  ------------------------  DECLARE FUNCTIONS  ------------------------  */

let start = function () {
  player = Draw.square({ position: "center", size: 40 * scale, color: "blue" });


  //    ~~ THE PLAYER'S MOVE FUNCTION ~~
  player.move = function (xSpeed, ySpeed) {     // ~> xSpeed sideways, ySpeed down
    player.x = player.x + xSpeed;               // ~> moves xSpeed pixels sideways
    player.y = player.y + ySpeed;               // ~> moves ySpeed pixels down
  };
  //    ~~    ~~    ~~    ~~    ~~    ~~


  enemy = Draw.square({ x: Game.width - 64 * scale, y: 36 * scale, size: 32 * scale, color: "red", speedX: 2 * scale, speedY: 1.5 * scale, bounce: true });

  //    ~~ COIN ~~
  coin = Draw.circle({ radius: 10 * scale, color: "yellow" });         // ~> yellow coin
  coin.getNewPosition();                                       // ~> coin in a random place
  //    ~~    ~~    ~~    ~~    ~~    ~~


  //    ~~ POINTS ~~
  Game.score.set(0);   // ~> points start at 0
  //    ~~    ~~    ~~    ~~    ~~    ~~
};


//    ~~ CATCH THE COIN ~~
let catchCoin = function () {
  if (player.isTouching(coin)) {     // ~> touched the coin
    Game.score.add(1);              // ~> +1 point
    coin.getNewPosition();          // ~> the coin jumps somewhere else
  }
};
//    ~~    ~~    ~~    ~~    ~~    ~~


let touchEnemy = function () {
  if (player.isTouching(enemy)) {
    Game.stopGame();
    showMessage("GAME OVER\nCarrega em Enter");
  }
};

let run = function () {
  catchCoin();   // ~> run() only calls the game's rules, one function each
  touchEnemy();
};

let restart = function () {
  Game.clear();
  Game.startGame(start);
};


/*  -------------------------  CALL FUNCTIONS  --------------------------  */

//    ~~ MOVE WITH THE ARROWS ~~
Keyboard.onHold({
  up: function () { player.move(0, -speed); },       // ~> up arrow
  down: function () { player.move(0, speed); },      // ~> down arrow
  left: function () { player.move(-speed, 0); },     // ~> left arrow
  right: function () { player.move(speed, 0); }      // ~> right arrow
});
//    ~~    ~~    ~~    ~~    ~~    ~~


Keyboard.onDown({ enter: restart });

Game.startGame(start);
Game.onUpdate(run);
